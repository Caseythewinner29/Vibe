import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { localClient } from '@/api/localClient';

const ROWS = 6;
const COLS = 7;

export default function Connect4({ sessionId, isMultiplayer, onGameEnd, aiDifficulty = null }) {
    const [board, setBoard] = useState(Array(ROWS).fill().map(() => Array(COLS).fill(0)));
    const [currentPlayer, setCurrentPlayer] = useState(1);
    const [winner, setWinner] = useState(null);
    const [gameSession, setGameSession] = useState(null);
    const [myTurn, setMyTurn] = useState(true);
    const [isAIThinking, setIsAIThinking] = useState(false);

    useEffect(() => {
        if (!isMultiplayer || !sessionId) return;

        const loadSession = async () => {
            const sessions = await localClient.entities.GameSession.filter({ id: sessionId });
            if (sessions[0]) {
                setGameSession(sessions[0]);
                if (sessions[0].game_state?.board) {
                    setBoard(sessions[0].game_state.board);
                    setCurrentPlayer(sessions[0].game_state.currentPlayer || 1);
                }
            }
        };

        loadSession();
        const interval = setInterval(loadSession, 2000);
        return () => clearInterval(interval);
    }, [sessionId, isMultiplayer]);

    useEffect(() => {
        if (gameSession) {
            const user = localClient.auth.me();
            user.then(u => {
                setMyTurn(
                    (currentPlayer === 1 && u.email === gameSession.player1_email) ||
                    (currentPlayer === 2 && u.email === gameSession.player2_email)
                );
            });
        }
    }, [currentPlayer, gameSession]);

    const checkWinner = (newBoard, row, col, player) => {
        const directions = [[0,1], [1,0], [1,1], [1,-1]];
        
        for (let [dx, dy] of directions) {
            let count = 1;
            for (let i = 1; i < 4; i++) {
                const newRow = row + dx * i;
                const newCol = col + dy * i;
                if (newRow >= 0 && newRow < ROWS && newCol >= 0 && newCol < COLS && newBoard[newRow][newCol] === player) {
                    count++;
                } else break;
            }
            for (let i = 1; i < 4; i++) {
                const newRow = row - dx * i;
                const newCol = col - dy * i;
                if (newRow >= 0 && newRow < ROWS && newCol >= 0 && newCol < COLS && newBoard[newRow][newCol] === player) {
                    count++;
                } else break;
            }
            if (count >= 4) return true;
        }
        return false;
    };

    const evaluateBoard = (board, player) => {
        let score = 0;
        const opponent = player === 1 ? 2 : 1;
        
        for (let row = 0; row < ROWS; row++) {
            for (let col = 0; col < COLS; col++) {
                if (board[row][col] === player) {
                    score += 1;
                    if (col >= 3 && board[row][col-1] === player && board[row][col-2] === player) score += 10;
                    if (row >= 3 && board[row-1][col] === player && board[row-2][col] === player) score += 10;
                }
            }
        }
        return score;
    };

    const getAIMove = (currentBoard, difficulty) => {
        const validCols = [];
        for (let col = 0; col < COLS; col++) {
            if (currentBoard[0][col] === 0) validCols.push(col);
        }
        
        if (difficulty === 'easy') {
            return validCols[Math.floor(Math.random() * validCols.length)];
        }
        
        if (difficulty === 'medium' && Math.random() > 0.6) {
            return validCols[Math.floor(Math.random() * validCols.length)];
        }
        
        let bestScore = -Infinity;
        let bestCol = validCols[0];
        
        for (let col of validCols) {
            for (let row = ROWS - 1; row >= 0; row--) {
                if (currentBoard[row][col] === 0) {
                    const testBoard = currentBoard.map(r => [...r]);
                    testBoard[row][col] = 2;
                    const score = evaluateBoard(testBoard, 2);
                    if (score > bestScore) {
                        bestScore = score;
                        bestCol = col;
                    }
                    break;
                }
            }
        }
        
        return bestCol;
    };

    const dropPiece = async (col) => {
        if (winner || (isMultiplayer && !myTurn) || isAIThinking) return;
        if (aiDifficulty && currentPlayer === 2) return;

        for (let row = ROWS - 1; row >= 0; row--) {
            if (board[row][col] === 0) {
                const newBoard = board.map(r => [...r]);
                newBoard[row][col] = currentPlayer;
                setBoard(newBoard);

                if (checkWinner(newBoard, row, col, currentPlayer)) {
                    setWinner(currentPlayer);
                    if (isMultiplayer && sessionId) {
                        await localClient.entities.GameSession.update(sessionId, {
                            status: 'finished',
                            winner_email: currentPlayer === 1 ? gameSession.player1_email : gameSession.player2_email,
                            game_state: { board: newBoard, currentPlayer }
                        });
                        onGameEnd?.();
                    }
                } else {
                    const nextPlayer = currentPlayer === 1 ? 2 : 1;
                    setCurrentPlayer(nextPlayer);
                    
                    if (isMultiplayer && sessionId) {
                        await localClient.entities.GameSession.update(sessionId, {
                            game_state: { board: newBoard, currentPlayer: nextPlayer },
                            current_turn: nextPlayer === 1 ? gameSession.player1_email : gameSession.player2_email
                        });
                    }
                }
                break;
            }
        }
    };

    useEffect(() => {
        if (aiDifficulty && currentPlayer === 2 && !winner) {
            setIsAIThinking(true);
            setTimeout(async () => {
                const aiCol = getAIMove(board.map(r => [...r]), aiDifficulty);
                await dropPieceForAI(aiCol);
                setIsAIThinking(false);
            }, 700);
        }
    }, [currentPlayer, aiDifficulty, board, winner]);

    const dropPieceForAI = async (col) => {
        for (let row = ROWS - 1; row >= 0; row--) {
            if (board[row][col] === 0) {
                const newBoard = board.map(r => [...r]);
                newBoard[row][col] = 2;
                setBoard(newBoard);

                if (checkWinner(newBoard, row, col, 2)) {
                    setWinner(2);
                } else {
                    setCurrentPlayer(1);
                }
                break;
            }
        }
    };

    const reset = async () => {
        const emptyBoard = Array(ROWS).fill().map(() => Array(COLS).fill(0));
        setBoard(emptyBoard);
        setCurrentPlayer(1);
        setWinner(null);
        
        if (isMultiplayer && sessionId) {
            await localClient.entities.GameSession.update(sessionId, {
                status: 'in_progress',
                game_state: { board: emptyBoard, currentPlayer: 1 },
                winner_email: null
            });
        }
    };

    return (
        <div className="bg-white rounded-2xl p-8 border border-stone-200">
            <div className="max-w-md mx-auto">
                <div className="text-center mb-4">
                    <h2 className="text-2xl font-bold text-stone-800 mb-2">Connect 4</h2>
                    {winner ? (
                        <p className="text-xl text-green-400">Player {winner} wins! 🎉</p>
                    ) : (
                        <p className="text-stone-500">
                            {aiDifficulty 
                                ? (currentPlayer === 1 ? "Your turn" : isAIThinking ? "AI thinking..." : "AI's turn")
                                : isMultiplayer 
                                    ? (myTurn ? "Your turn" : "Opponent's turn") 
                                    : `Player ${currentPlayer}'s turn`
                            }
                        </p>
                    )}
                </div>

                <div className="bg-blue-600 rounded-2xl p-4 mb-4">
                    <div className="grid grid-cols-7 gap-2">
                        {board.map((row, rowIdx) => (
                            row.map((cell, colIdx) => (
                                <motion.button
                                    key={`${rowIdx}-${colIdx}`}
                                    onClick={() => dropPiece(colIdx)}
                                    disabled={winner || (isMultiplayer && !myTurn)}
                                    className="aspect-square rounded-full bg-white/20 hover:bg-white/30 transition-colors relative overflow-hidden"
                                    whileHover={!winner && (!isMultiplayer || myTurn) ? { scale: 1.1 } : {}}
                                >
                                    {cell !== 0 && (
                                        <motion.div
                                            initial={{ scale: 0 }}
                                            animate={{ scale: 1 }}
                                            className={`absolute inset-1 rounded-full ${
                                                cell === 1 ? 'bg-red-600' : 'bg-amber-400'
                                            }`}
                                        />
                                    )}
                                </motion.button>
                            ))
                        ))}
                    </div>
                </div>

                <Button
                    onClick={reset}
                    className="w-full bg-[rgb(var(--accent-rgb))] hover:bg-[rgb(var(--accent-dark-rgb))]"
                >
                    <RotateCcw className="w-4 h-4 mr-2" />
                    New Game
                </Button>
            </div>
        </div>
    );
}