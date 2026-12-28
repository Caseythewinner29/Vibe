import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function FlappyBird() {
    const [gameStarted, setGameStarted] = useState(false);
    const [gameOver, setGameOver] = useState(false);
    const [score, setScore] = useState(0);
    const [birdY, setBirdY] = useState(250);
    const [birdVelocity, setBirdVelocity] = useState(0);
    const [pipes, setPipes] = useState([]);
    const gameLoopRef = useRef(null);

    const jump = () => {
        if (!gameStarted) {
            setGameStarted(true);
            setGameOver(false);
            setScore(0);
            setBirdY(250);
            setPipes([{ x: 400, gap: 150, passed: false }]);
        }
        if (!gameOver) {
            setBirdVelocity(-8);
        }
    };

    useEffect(() => {
        if (!gameStarted || gameOver) return;

        gameLoopRef.current = setInterval(() => {
            setBirdVelocity(v => v + 0.5);
            setBirdY(y => {
                const newY = y + birdVelocity;
                if (newY > 480 || newY < 0) {
                    setGameOver(true);
                    return y;
                }
                return newY;
            });

            setPipes(currentPipes => {
                const newPipes = currentPipes.map(pipe => ({
                    ...pipe,
                    x: pipe.x - 3
                })).filter(pipe => pipe.x > -60);

                // Add new pipe
                if (newPipes.length === 0 || newPipes[newPipes.length - 1].x < 200) {
                    newPipes.push({ x: 400, gap: Math.random() * 150 + 100, passed: false });
                }

                // Check collision and scoring
                newPipes.forEach(pipe => {
                    if (pipe.x < 80 && pipe.x > 20) {
                        const pipeTop = 250 - pipe.gap / 2;
                        const pipeBottom = 250 + pipe.gap / 2;
                        if (birdY < pipeTop || birdY > pipeBottom) {
                            setGameOver(true);
                        }
                    }
                    if (pipe.x < 40 && !pipe.passed) {
                        pipe.passed = true;
                        setScore(s => s + 1);
                    }
                });

                return newPipes;
            });
        }, 20);

        return () => clearInterval(gameLoopRef.current);
    }, [gameStarted, gameOver, birdVelocity, birdY]);

    const reset = () => {
        setGameStarted(false);
        setGameOver(false);
        setScore(0);
        setBirdY(250);
        setBirdVelocity(0);
        setPipes([]);
    };

    return (
        <div className="bg-white rounded-2xl p-8 border border-stone-200">
            <div className="max-w-md mx-auto">
                <div className="text-center mb-4">
                    <h2 className="text-2xl font-bold text-stone-800 mb-2">Flappy Bird</h2>
                    <p className="text-stone-500">Score: {score}</p>
                </div>

                <div
                    onClick={jump}
                    className="relative w-full h-[500px] bg-gradient-to-b from-sky-400 to-sky-300 rounded-xl overflow-hidden cursor-pointer"
                >
                    {/* Bird */}
                    <div
                        className="absolute w-10 h-10 bg-amber-400 rounded-full"
                        style={{
                            left: '40px',
                            top: `${birdY}px`,
                            transition: 'top 0.1s linear'
                        }}
                    />

                    {/* Pipes */}
                    {pipes.map((pipe, i) => (
                        <div key={i}>
                            <div
                                className="absolute w-16 bg-green-600"
                                style={{
                                    left: `${pipe.x}px`,
                                    top: 0,
                                    height: `${250 - pipe.gap / 2}px`
                                }}
                            />
                            <div
                                className="absolute w-16 bg-green-600"
                                style={{
                                    left: `${pipe.x}px`,
                                    bottom: 0,
                                    height: `${250 - pipe.gap / 2}px`
                                }}
                            />
                        </div>
                    ))}

                    {!gameStarted && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                            <p className="text-stone-800 text-xl font-bold">Click to Start</p>
                        </div>
                    )}

                    {gameOver && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                            <div className="text-center">
                                <p className="text-stone-800 text-2xl font-bold mb-2">Game Over!</p>
                                <p className="text-stone-800 mb-4">Score: {score}</p>
                            </div>
                        </div>
                    )}
                </div>

                <Button
                    onClick={reset}
                    className="w-full mt-4 bg-[rgb(var(--accent-rgb))] hover:bg-[rgb(var(--accent-dark-rgb))]"
                >
                    <RotateCcw className="w-4 h-4 mr-2" />
                    New Game
                </Button>
            </div>
        </div>
    );
}