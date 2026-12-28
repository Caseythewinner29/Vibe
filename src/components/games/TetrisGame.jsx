import React, { useState, useEffect, useCallback } from 'react';
import { RotateCcw, ArrowLeft, ArrowRight, ArrowDown, RotateCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

const ROWS = 20;
const COLS = 10;

const SHAPES = [
    [[1,1,1,1]], // I
    [[1,1],[1,1]], // O
    [[0,1,0],[1,1,1]], // T
    [[1,0,0],[1,1,1]], // L
    [[0,0,1],[1,1,1]], // J
    [[0,1,1],[1,1,0]], // S
    [[1,1,0],[0,1,1]], // Z
];

const COLORS = ['#00f0f0', '#f0f000', '#a000f0', '#f0a000', '#0000f0', '#00f000', '#f00000'];

export default function TetrisGame() {
    const [board, setBoard] = useState(Array(ROWS).fill().map(() => Array(COLS).fill(0)));
    const [currentPiece, setCurrentPiece] = useState(null);
    const [position, setPosition] = useState({ x: 3, y: 0 });
    const [score, setScore] = useState(0);
    const [gameOver, setGameOver] = useState(false);
    const [gameStarted, setGameStarted] = useState(false);

    const createPiece = useCallback(() => {
        const index = Math.floor(Math.random() * SHAPES.length);
        return { shape: SHAPES[index], color: index + 1 };
    }, []);

    const checkCollision = useCallback((piece, pos, currentBoard) => {
        for (let y = 0; y < piece.shape.length; y++) {
            for (let x = 0; x < piece.shape[y].length; x++) {
                if (piece.shape[y][x]) {
                    const newX = pos.x + x;
                    const newY = pos.y + y;
                    if (newX < 0 || newX >= COLS || newY >= ROWS || (newY >= 0 && currentBoard[newY][newX])) {
                        return true;
                    }
                }
            }
        }
        return false;
    }, []);

    const mergePiece = useCallback(() => {
        const newBoard = board.map(row => [...row]);
        currentPiece.shape.forEach((row, y) => {
            row.forEach((cell, x) => {
                if (cell) {
                    const boardY = position.y + y;
                    const boardX = position.x + x;
                    if (boardY >= 0) {
                        newBoard[boardY][boardX] = currentPiece.color;
                    }
                }
            });
        });

        // Clear lines
        let linesCleared = 0;
        for (let y = ROWS - 1; y >= 0; y--) {
            if (newBoard[y].every(cell => cell !== 0)) {
                newBoard.splice(y, 1);
                newBoard.unshift(Array(COLS).fill(0));
                linesCleared++;
                y++;
            }
        }

        setScore(s => s + linesCleared * 100);
        setBoard(newBoard);

        const newPiece = createPiece();
        const newPos = { x: 3, y: 0 };
        if (checkCollision(newPiece, newPos, newBoard)) {
            setGameOver(true);
            setGameStarted(false);
        } else {
            setCurrentPiece(newPiece);
            setPosition(newPos);
        }
    }, [board, currentPiece, position, createPiece, checkCollision]);

    const moveDown = useCallback(() => {
        if (!currentPiece || gameOver) return;
        const newPos = { ...position, y: position.y + 1 };
        if (checkCollision(currentPiece, newPos, board)) {
            mergePiece();
        } else {
            setPosition(newPos);
        }
    }, [currentPiece, position, board, checkCollision, mergePiece, gameOver]);

    const moveHorizontal = (dir) => {
        if (!currentPiece || gameOver) return;
        const newPos = { ...position, x: position.x + dir };
        if (!checkCollision(currentPiece, newPos, board)) {
            setPosition(newPos);
        }
    };

    const rotate = () => {
        if (!currentPiece || gameOver) return;
        const rotated = currentPiece.shape[0].map((_, i) =>
            currentPiece.shape.map(row => row[i]).reverse()
        );
        const rotatedPiece = { ...currentPiece, shape: rotated };
        if (!checkCollision(rotatedPiece, position, board)) {
            setCurrentPiece(rotatedPiece);
        }
    };

    const startGame = () => {
        setBoard(Array(ROWS).fill().map(() => Array(COLS).fill(0)));
        setCurrentPiece(createPiece());
        setPosition({ x: 3, y: 0 });
        setScore(0);
        setGameOver(false);
        setGameStarted(true);
    };

    useEffect(() => {
        if (!gameStarted) return;
        const interval = setInterval(moveDown, 500);
        return () => clearInterval(interval);
    }, [gameStarted, moveDown]);

    const displayBoard = board.map((row, y) => 
        row.map((cell, x) => {
            let color = cell;
            if (currentPiece) {
                currentPiece.shape.forEach((pRow, pY) => {
                    pRow.forEach((pCell, pX) => {
                        if (pCell && position.y + pY === y && position.x + pX === x) {
                            color = currentPiece.color;
                        }
                    });
                });
            }
            return color;
        })
    );

    return (
        <div className="bg-white rounded-2xl p-8 border border-stone-200">
            <div className="max-w-md mx-auto">
                <div className="text-center mb-4">
                    <h2 className="text-2xl font-bold text-stone-800 mb-2">Tetris</h2>
                    <p className="text-stone-500">Score: {score}</p>
                </div>

                <div className="bg-stone-900 rounded-xl p-2 mb-4 mx-auto" style={{ width: 'fit-content' }}>
                    {displayBoard.map((row, y) => (
                        <div key={y} className="flex">
                            {row.map((cell, x) => (
                                <div
                                    key={x}
                                    className="w-6 h-6 border border-stone-200"
                                    style={{ backgroundColor: cell ? COLORS[cell - 1] : '#1a1a1a' }}
                                />
                            ))}
                        </div>
                    ))}
                </div>

                {!gameStarted && (
                    <Button onClick={startGame} className="w-full mb-4 bg-[rgb(var(--accent-rgb))] hover:bg-[rgb(var(--accent-dark-rgb))]">
                        {gameOver ? 'Play Again' : 'Start Game'}
                    </Button>
                )}

                {gameStarted && (
                    <div className="grid grid-cols-3 gap-2 mb-4">
                        <div />
                        <Button onClick={() => moveDown()} variant="outline" className="border-stone-300">
                            <ArrowDown className="w-5 h-5" />
                        </Button>
                        <div />
                        <Button onClick={() => moveHorizontal(-1)} variant="outline" className="border-stone-300">
                            <ArrowLeft className="w-5 h-5" />
                        </Button>
                        <Button onClick={rotate} variant="outline" className="border-stone-300">
                            <RotateCw className="w-5 h-5" />
                        </Button>
                        <Button onClick={() => moveHorizontal(1)} variant="outline" className="border-stone-300">
                            <ArrowRight className="w-5 h-5" />
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
}