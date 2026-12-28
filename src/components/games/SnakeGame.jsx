import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

const GRID_SIZE = 15;
const CELL_SIZE = 24;
const INITIAL_SNAKE = [{ x: 7, y: 7 }];
const INITIAL_DIRECTION = { x: 1, y: 0 };
const SPEED = 150;

export default function SnakeGame() {
    const [snake, setSnake] = useState(INITIAL_SNAKE);
    const [food, setFood] = useState({ x: 10, y: 10 });
    const [direction, setDirection] = useState(INITIAL_DIRECTION);
    const [gameOver, setGameOver] = useState(false);
    const [score, setScore] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);

    const generateFood = useCallback(() => {
        const newFood = {
            x: Math.floor(Math.random() * GRID_SIZE),
            y: Math.floor(Math.random() * GRID_SIZE)
        };
        return newFood;
    }, []);

    const resetGame = () => {
        setSnake(INITIAL_SNAKE);
        setDirection(INITIAL_DIRECTION);
        setFood(generateFood());
        setGameOver(false);
        setScore(0);
        setIsPlaying(true);
    };

    const changeDirection = useCallback((newDir) => {
        setDirection(prev => {
            if (prev.x + newDir.x === 0 && prev.y + newDir.y === 0) return prev;
            return newDir;
        });
    }, []);

    useEffect(() => {
        const handleKeyPress = (e) => {
            switch (e.key) {
                case 'ArrowUp': changeDirection({ x: 0, y: -1 }); break;
                case 'ArrowDown': changeDirection({ x: 0, y: 1 }); break;
                case 'ArrowLeft': changeDirection({ x: -1, y: 0 }); break;
                case 'ArrowRight': changeDirection({ x: 1, y: 0 }); break;
            }
        };
        window.addEventListener('keydown', handleKeyPress);
        return () => window.removeEventListener('keydown', handleKeyPress);
    }, [changeDirection]);

    useEffect(() => {
        if (!isPlaying || gameOver) return;

        const interval = setInterval(() => {
            setSnake(prev => {
                const head = prev[0];
                const newHead = {
                    x: head.x + direction.x,
                    y: head.y + direction.y
                };

                if (
                    newHead.x < 0 || newHead.x >= GRID_SIZE ||
                    newHead.y < 0 || newHead.y >= GRID_SIZE ||
                    prev.some(segment => segment.x === newHead.x && segment.y === newHead.y)
                ) {
                    setGameOver(true);
                    setIsPlaying(false);
                    return prev;
                }

                const newSnake = [newHead, ...prev];

                if (newHead.x === food.x && newHead.y === food.y) {
                    setScore(s => s + 10);
                    setFood(generateFood());
                } else {
                    newSnake.pop();
                }

                return newSnake;
            });
        }, SPEED);

        return () => clearInterval(interval);
    }, [direction, food, gameOver, isPlaying, generateFood]);

    return (
        <div className="bg-white rounded-2xl p-8 border border-stone-200">
            <div className="max-w-2xl mx-auto">
                <div className="text-center mb-6">
                    <h2 className="text-2xl font-bold text-stone-800 mb-2">Snake</h2>
                    <p className="text-stone-500">Score: {score}</p>
                    {gameOver && (
                        <p className="text-red-600 font-semibold mt-2">Game Over!</p>
                    )}
                </div>

                <div 
                    className="bg-stone-100 rounded-xl mx-auto mb-6 border-2 border-stone-300"
                    style={{ 
                        width: GRID_SIZE * CELL_SIZE,
                        height: GRID_SIZE * CELL_SIZE,
                        position: 'relative'
                    }}
                >
                    {snake.map((segment, i) => (
                        <div
                            key={i}
                            className={`absolute ${i === 0 ? 'bg-green-400' : 'bg-green-500'} rounded`}
                            style={{
                                width: CELL_SIZE - 2,
                                height: CELL_SIZE - 2,
                                left: segment.x * CELL_SIZE,
                                top: segment.y * CELL_SIZE,
                            }}
                        />
                    ))}
                    <div
                        className="absolute bg-red-600 rounded-full"
                        style={{
                            width: CELL_SIZE - 4,
                            height: CELL_SIZE - 4,
                            left: food.x * CELL_SIZE + 2,
                            top: food.y * CELL_SIZE + 2,
                        }}
                    />
                </div>

                {!isPlaying && (
                    <div className="grid grid-cols-3 gap-2 mb-4">
                        <div />
                        <Button
                            onClick={() => changeDirection({ x: 0, y: -1 })}
                            variant="outline"
                            className="border-stone-300 hover:bg-stone-100"
                        >
                            <ArrowUp className="w-5 h-5" />
                        </Button>
                        <div />
                        <Button
                            onClick={() => changeDirection({ x: -1, y: 0 })}
                            variant="outline"
                            className="border-stone-300 hover:bg-stone-100"
                        >
                            <ArrowLeft className="w-5 h-5" />
                        </Button>
                        <Button
                            onClick={() => changeDirection({ x: 0, y: 1 })}
                            variant="outline"
                            className="border-stone-300 hover:bg-stone-100"
                        >
                            <ArrowDown className="w-5 h-5" />
                        </Button>
                        <Button
                            onClick={() => changeDirection({ x: 1, y: 0 })}
                            variant="outline"
                            className="border-stone-300 hover:bg-stone-100"
                        >
                            <ArrowRight className="w-5 h-5" />
                        </Button>
                    </div>
                )}

                <Button
                    onClick={resetGame}
                    className="w-full bg-[rgb(var(--accent-rgb))] hover:bg-[rgb(var(--accent-dark-rgb))]"
                >
                    <RotateCcw className="w-4 h-4 mr-2" />
                    {isPlaying ? 'Restart' : 'Start Game'}
                </Button>

                <p className="text-center text-xs text-stone-500 mt-4">
                    Use arrow keys to control the snake
                </p>
            </div>
        </div>
    );
}