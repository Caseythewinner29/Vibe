import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function Racing() {
    const canvasRef = useRef(null);
    const [gameState, setGameState] = useState('menu'); // menu, playing, finished
    const [score, setScore] = useState(0);
    const [highScore, setHighScore] = useState(0);
    const [carPosition, setCarPosition] = useState(50);
    const [obstacles, setObstacles] = useState([]);
    const [speed, setSpeed] = useState(5);
    const keysPressed = useRef({});

    useEffect(() => {
        if (gameState !== 'playing') return;

        const handleKeyDown = (e) => {
            keysPressed.current[e.key] = true;
        };

        const handleKeyUp = (e) => {
            keysPressed.current[e.key] = false;
        };

        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
        };
    }, [gameState]);

    useEffect(() => {
        if (gameState !== 'playing') return;

        const gameInterval = setInterval(() => {
            // Move car
            if (keysPressed.current['ArrowLeft'] || keysPressed.current['a']) {
                setCarPosition(prev => Math.max(15, prev - 3));
            }
            if (keysPressed.current['ArrowRight'] || keysPressed.current['d']) {
                setCarPosition(prev => Math.min(85, prev + 3));
            }

            // Spawn obstacles
            if (Math.random() < 0.02) {
                setObstacles(prev => [...prev, {
                    id: Date.now(),
                    x: Math.random() * 70 + 15,
                    y: -10
                }]);
            }

            // Move obstacles
            setObstacles(prev => prev
                .map(obs => ({ ...obs, y: obs.y + speed }))
                .filter(obs => obs.y < 110)
            );

            // Check collision
            setObstacles(prev => {
                const collision = prev.some(obs => 
                    obs.y > 80 && obs.y < 95 && 
                    Math.abs(obs.x - carPosition) < 8
                );
                if (collision) {
                    setGameState('finished');
                    if (score > highScore) setHighScore(score);
                }
                return prev;
            });

            setScore(prev => prev + 1);
            setSpeed(prev => Math.min(prev + 0.001, 10));
        }, 50);

        return () => clearInterval(gameInterval);
    }, [gameState, carPosition, speed, score, highScore]);

    const startGame = () => {
        setGameState('playing');
        setScore(0);
        setSpeed(5);
        setCarPosition(50);
        setObstacles([]);
    };

    return (
        <div className="bg-white rounded-2xl p-8 border border-stone-200">
            <div className="max-w-md mx-auto">
                <h2 className="text-2xl font-bold text-stone-800 mb-4 text-center">Road Racer 🏎️</h2>

                {gameState === 'menu' && (
                    <div className="text-center">
                        <p className="text-stone-500 mb-6">Use Arrow Keys or A/D to move</p>
                        <Button onClick={startGame} className="bg-[rgb(var(--accent-rgb))] hover:bg-[rgb(var(--accent-dark-rgb))]">
                            Start Race
                        </Button>
                    </div>
                )}

                {gameState === 'finished' && (
                    <motion.div 
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="text-center"
                    >
                        <Trophy className="w-16 h-16 text-amber-600 mx-auto mb-4" />
                        <p className="text-2xl font-bold text-stone-800 mb-2">Race Finished!</p>
                        <p className="text-stone-500 mb-2">Score: {score}</p>
                        <p className="text-amber-600 mb-6">High Score: {highScore}</p>
                        <Button onClick={startGame} className="bg-[rgb(var(--accent-rgb))] hover:bg-[rgb(var(--accent-dark-rgb))]">
                            <RotateCcw className="w-4 h-4 mr-2" />
                            Race Again
                        </Button>
                    </motion.div>
                )}

                {gameState === 'playing' && (
                    <div>
                        <div className="mb-4 flex justify-between text-sm">
                            <span className="text-stone-500">Score: {score}</span>
                            <span className="text-stone-500">Speed: {speed.toFixed(1)}</span>
                        </div>
                        <div className="relative w-full h-96 bg-stone-100 rounded-xl overflow-hidden">
                            {/* Road markings */}
                            <div className="absolute inset-0 flex justify-around px-4">
                                <div className="w-1 h-full bg-amber-400/30" style={{ 
                                    backgroundImage: 'repeating-linear-gradient(to bottom, transparent, transparent 20px, #fbbf24 20px, #fbbf24 40px)',
                                    animation: 'scroll 1s linear infinite'
                                }} />
                                <div className="w-1 h-full bg-amber-400/30" style={{ 
                                    backgroundImage: 'repeating-linear-gradient(to bottom, transparent, transparent 20px, #fbbf24 20px, #fbbf24 40px)',
                                    animation: 'scroll 1s linear infinite'
                                }} />
                            </div>

                            {/* Player car */}
                            <div 
                                className="absolute bottom-12 w-8 h-12 bg-gradient-to-b from-blue-500 to-blue-700 rounded-lg transition-all duration-100"
                                style={{ left: `${carPosition}%`, transform: 'translateX(-50%)' }}
                            >
                                <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-4 h-3 bg-cyan-400 rounded-t" />
                            </div>

                            {/* Obstacles */}
                            {obstacles.map(obs => (
                                <div
                                    key={obs.id}
                                    className="absolute w-8 h-12 bg-gradient-to-b from-red-600 to-red-700 rounded-lg"
                                    style={{ 
                                        left: `${obs.x}%`, 
                                        top: `${obs.y}%`,
                                        transform: 'translateX(-50%)'
                                    }}
                                >
                                    <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-4 h-3 bg-orange-400 rounded-t" />
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
            <style>{`
                @keyframes scroll {
                    from { background-position-y: 0; }
                    to { background-position-y: 40px; }
                }
            `}</style>
        </div>
    );
}