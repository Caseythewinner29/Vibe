import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function TicTacToe({ aiDifficulty = null }) {
    const [board, setBoard] = useState(Array(9).fill(null));
    const [isXTurn, setIsXTurn] = useState(true);
    const [winner, setWinner] = useState(null);
    const [isAIThinking, setIsAIThinking] = useState(false);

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

    const minimax = (board, depth, isMaximizing) => {
        const winner = checkWinner(board);
        if (winner === 'O') return 10 - depth;
        if (winner === 'X') return depth - 10;
        if (board.every(cell => cell !== null)) return 0;

        if (isMaximizing) {
            let bestScore = -Infinity;
            for (let i = 0; i < 9; i++) {
                if (board[i] === null) {
                    board[i] = 'O';
                    const score = minimax(board, depth + 1, false);
                    board[i] = null;
                    bestScore = Math.max(score, bestScore);
                }
            }
            return bestScore;
        } else {
            let bestScore = Infinity;
            for (let i = 0; i < 9; i++) {
                if (board[i] === null) {
                    board[i] = 'X';
                    const score = minimax(board, depth + 1, true);
                    board[i] = null;
                    bestScore = Math.min(score, bestScore);
                }
            }
            return bestScore;
        }
    };

    const getAIMove = (currentBoard, difficulty) => {
        const emptySpots = currentBoard.map((cell, i) => cell === null ? i : null).filter(i => i !== null);
        
        if (difficulty === 'easy') {
            return emptySpots[Math.floor(Math.random() * emptySpots.length)];
        }
        
        if (difficulty === 'medium') {
            if (Math.random() > 0.5) {
                return emptySpots[Math.floor(Math.random() * emptySpots.length)];
            }
        }
        
        let bestScore = -Infinity;
        let bestMove = emptySpots[0];
        
        for (let i of emptySpots) {
            currentBoard[i] = 'O';
            const score = minimax(currentBoard, 0, false);
            currentBoard[i] = null;
            if (score > bestScore) {
                bestScore = score;
                bestMove = i;
            }
        }
        
        return bestMove;
    };

    const handleClick = (index) => {
        if (board[index] || winner || isAIThinking) return;
        if (aiDifficulty && !isXTurn) return;
        
        const newBoard = [...board];
        newBoard[index] = isXTurn ? 'X' : 'O';
        setBoard(newBoard);
        
        const gameWinner = checkWinner(newBoard);
        if (gameWinner) {
            setWinner(gameWinner);
        } else {
            setIsXTurn(!isXTurn);
        }
    };

    useEffect(() => {
        if (aiDifficulty && !isXTurn && !winner) {
            setIsAIThinking(true);
            setTimeout(() => {
                const aiMove = getAIMove([...board], aiDifficulty);
                const newBoard = [...board];
                newBoard[aiMove] = 'O';
                setBoard(newBoard);
                
                const gameWinner = checkWinner(newBoard);
                if (gameWinner) {
                    setWinner(gameWinner);
                } else {
                    setIsXTurn(true);
                }
                setIsAIThinking(false);
            }, 500);
        }
    }, [isXTurn, aiDifficulty, board, winner]);

    const reset = () => {
        setBoard(Array(9).fill(null));
        setIsXTurn(true);
        setWinner(null);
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
                        <p className="text-stone-500">
                            {aiDifficulty 
                                ? (isXTurn ? "Your turn" : isAIThinking ? "AI thinking..." : "AI's turn")
                                : `Player ${isXTurn ? 'X' : 'O'}'s turn`
                            }
                        </p>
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
                            whileHover={!cell && !winner ? { scale: 1.05 } : {}}
                            whileTap={!cell && !winner ? { scale: 0.95 } : {}}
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