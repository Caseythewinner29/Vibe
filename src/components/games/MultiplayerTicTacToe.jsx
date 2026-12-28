import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { localClient } from '@/api/localClient';

export default function MultiplayerTicTacToe({ sessionId, onGameEnd }) {
    const [board, setBoard] = useState(Array(9).fill(null));
    const [isXTurn, setIsXTurn] = useState(true);
    const [winner, setWinner] = useState(null);
    const [gameSession, setGameSession] = useState(null);
    const [myTurn, setMyTurn] = useState(true);

    useEffect(() => {
        if (!sessionId) return;

        const loadSession = async () => {
            const sessions = await localClient.entities.GameSession.filter({ id: sessionId });
            if (sessions[0]) {
                setGameSession(sessions[0]);
                if (sessions[0].game_state?.board) {
                    setBoard(sessions[0].game_state.board);
                    setIsXTurn(sessions[0].game_state.isXTurn ?? true);
                }
            }
        };

        loadSession();
        const interval = setInterval(loadSession, 2000);
        return () => clearInterval(interval);
    }, [sessionId]);

    useEffect(() => {
        if (gameSession) {
            localClient.auth.me().then(u => {
                setMyTurn(
                    (isXTurn && u.email === gameSession.player1_email) ||
                    (!isXTurn && u.email === gameSession.player2_email)
                );
            });
        }
    }, [isXTurn, gameSession]);

    const checkWinner = (squares) => {
        const lines = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8],
            [0, 3, 6], [1, 4, 7], [2, 5, 8],
            [0, 4, 8], [2, 4, 6]
        ];
        
        for (let line of lines) {
            const [a, b, c] = line;
            if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
                return squares[a];
            }
        }
        return null;
    };

    const handleClick = async (index) => {
        if (board[index] || winner || !myTurn) return;
        
        const newBoard = [...board];
        newBoard[index] = isXTurn ? 'X' : 'O';
        setBoard(newBoard);
        
        const gameWinner = checkWinner(newBoard);
        if (gameWinner) {
            setWinner(gameWinner);
            await localClient.entities.GameSession.update(sessionId, {
                status: 'finished',
                winner_email: gameWinner === 'X' ? gameSession.player1_email : gameSession.player2_email,
                game_state: { board: newBoard, isXTurn }
            });
            onGameEnd?.();
        } else {
            setIsXTurn(!isXTurn);
            await localClient.entities.GameSession.update(sessionId, {
                game_state: { board: newBoard, isXTurn: !isXTurn },
                current_turn: !isXTurn ? gameSession.player1_email : gameSession.player2_email
            });
        }
    };

    const reset = async () => {
        setBoard(Array(9).fill(null));
        setIsXTurn(true);
        setWinner(null);
        await localClient.entities.GameSession.update(sessionId, {
            status: 'in_progress',
            game_state: { board: Array(9).fill(null), isXTurn: true },
            winner_email: null
        });
    };

    const isBoardFull = board.every(cell => cell !== null);

    return (
        <div className="bg-white rounded-2xl p-8 border border-stone-200">
            <div className="max-w-md mx-auto">
                <div className="text-center mb-8">
                    <h2 className="text-2xl font-bold text-stone-800 mb-2">Tic Tac Toe</h2>
                    {winner ? (
                        <p className="text-xl text-green-400">Player {winner} wins! 🎉</p>
                    ) : isBoardFull ? (
                        <p className="text-xl text-amber-600">It's a draw!</p>
                    ) : (
                        <p className="text-stone-500">{myTurn ? "Your turn" : "Opponent's turn"} ({isXTurn ? 'X' : 'O'})</p>
                    )}
                </div>

                <div className="grid grid-cols-3 gap-3 mb-6">
                    {board.map((cell, i) => (
                        <motion.button
                            key={i}
                            onClick={() => handleClick(i)}
                            className={`aspect-square rounded-xl text-4xl font-bold transition-all ${
                                cell 
                                    ? 'bg-stone-100' 
                                    : 'bg-stone-100 hover:bg-stone-100'
                            } ${
                                cell === 'X' ? 'text-blue-400' : cell === 'O' ? 'text-[rgb(var(--accent-rgb))]' : 'text-transparent'
                            }`}
                            whileHover={!cell && !winner && myTurn ? { scale: 1.05 } : {}}
                            whileTap={!cell && !winner && myTurn ? { scale: 0.95 } : {}}
                        >
                            {cell}
                        </motion.button>
                    ))}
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