import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function SpaceShooter() {
    const [gameState, setGameState] = useState('menu');
    const [score, setScore] = useState(0);
    const [health, setHealth] = useState(100);
    const [shipPosition, setShipPosition] = useState(50);
    const [bullets, setBullets] = useState([]);
    const [enemies, setEnemies] = useState([]);
    const keysPressed = useRef({});

    useEffect(() => {
        if (gameState !== 'playing') return;

        const handleKeyDown = (e) => {
            keysPressed.current[e.key] = true;
            if (e.key === ' ' || e.key === 'Spacebar') {
                e.preventDefault();
                setBullets(prev => [...prev, { id: Date.now(), x: shipPosition, y: 90 }]);
            }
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
    }, [gameState, shipPosition]);

    useEffect(() => {
        if (gameState !== 'playing') return;

        const gameLoop = setInterval(() => {
            // Move ship
            if (keysPressed.current['ArrowLeft'] || keysPressed.current['a']) {
                setShipPosition(prev => Math.max(10, prev - 2));
            }
            if (keysPressed.current['ArrowRight'] || keysPressed.current['d']) {
                setShipPosition(prev => Math.min(90, prev + 2));
            }

            // Spawn enemies
            if (Math.random() < 0.03) {
                setEnemies(prev => [...prev, {
                    id: Date.now(),
                    x: Math.random() * 80 + 10,
                    y: -5
                }]);
            }

            // Move bullets
            setBullets(prev => prev
                .map(b => ({ ...b, y: b.y - 3 }))
                .filter(b => b.y > 0)
            );

            // Move enemies
            setEnemies(prev => prev
                .map(e => ({ ...e, y: e.y + 1.5 }))
                .filter(e => e.y < 100)
            );

            // Check bullet-enemy collisions
            setBullets(prevBullets => {
                let newBullets = [...prevBullets];
                setEnemies(prevEnemies => {
                    let newEnemies = [...prevEnemies];
                    
                    prevBullets.forEach(bullet => {
                        const hitIndex = newEnemies.findIndex(enemy =>
                            Math.abs(enemy.x - bullet.x) < 5 && Math.abs(enemy.y - bullet.y) < 5
                        );
                        if (hitIndex !== -1) {
                            newEnemies.splice(hitIndex, 1);
                            newBullets = newBullets.filter(b => b.id !== bullet.id);
                            setScore(prev => prev + 10);
                        }
                    });
                    
                    return newEnemies;
                });
                return newBullets;
            });

            // Check ship-enemy collisions
            setEnemies(prev => {
                const collision = prev.find(e => 
                    e.y > 85 && Math.abs(e.x - shipPosition) < 7
                );
                if (collision) {
                    setHealth(h => {
                        const newHealth = h - 20;
                        if (newHealth <= 0) setGameState('finished');
                        return Math.max(0, newHealth);
                    });
                    return prev.filter(e => e.id !== collision.id);
                }
                return prev;
            });
        }, 30);

        return () => clearInterval(gameLoop);
    }, [gameState, shipPosition]);

    const startGame = () => {
        setGameState('playing');
        setScore(0);
        setHealth(100);
        setShipPosition(50);
        setBullets([]);
        setEnemies([]);
    };

    return (
        <div className="bg-white rounded-2xl p-8 border border-stone-200">
            <div className="max-w-md mx-auto">
                <h2 className="text-2xl font-bold text-stone-800 mb-4 text-center">Space Shooter 🚀</h2>

                {gameState === 'menu' && (
                    <div className="text-center">
                        <p className="text-stone-500 mb-4">Arrow Keys to move</p>
                        <p className="text-stone-500 mb-6">Space to shoot</p>
                        <Button onClick={startGame} className="bg-[rgb(var(--accent-rgb))] hover:bg-[rgb(var(--accent-dark-rgb))]">
                            Start Mission
                        </Button>
                    </div>
                )}

                {gameState === 'finished' && (
                    <motion.div 
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="text-center"
                    >
                        <p className="text-2xl font-bold text-stone-800 mb-2">Mission Failed</p>
                        <p className="text-stone-500 mb-6">Final Score: {score}</p>
                        <Button onClick={startGame} className="bg-[rgb(var(--accent-rgb))] hover:bg-[rgb(var(--accent-dark-rgb))]">
                            <RotateCcw className="w-4 h-4 mr-2" />
                            Try Again
                        </Button>
                    </motion.div>
                )}

                {gameState === 'playing' && (
                    <div>
                        <div className="mb-4 flex justify-between text-sm">
                            <span className="text-stone-500">Score: {score}</span>
                            <div className="flex items-center gap-2">
                                <span className="text-stone-500">Health:</span>
                                <div className="w-32 h-3 bg-stone-200 rounded-full overflow-hidden">
                                    <div 
                                        className="h-full bg-gradient-to-r from-red-600 to-green-500 transition-all"
                                        style={{ width: `${health}%` }}
                                    />
                                </div>
                            </div>
                        </div>
                        <div className="relative w-full h-96 bg-gradient-to-b from-[rgb(var(--accent-dark-rgb))] to-black rounded-xl overflow-hidden">
                            {/* Stars background */}
                            {[...Array(30)].map((_, i) => (
                                <div
                                    key={i}
                                    className="absolute w-1 h-1 bg-white rounded-full animate-pulse"
                                    style={{
                                        left: `${Math.random() * 100}%`,
                                        top: `${Math.random() * 100}%`,
                                        animationDelay: `${Math.random() * 2}s`
                                    }}
                                />
                            ))}

                            {/* Player ship */}
                            <div 
                                className="absolute bottom-5 w-10 h-10 transition-all duration-100"
                                style={{ left: `${shipPosition}%`, transform: 'translateX(-50%)' }}
                            >
                                <div className="w-0 h-0 border-l-[20px] border-r-[20px] border-b-[40px] border-transparent border-b-cyan-400" />
                                <Zap className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-4 text-amber-600" />
                            </div>

                            {/* Bullets */}
                            {bullets.map(bullet => (
                                <div
                                    key={bullet.id}
                                    className="absolute w-1 h-3 bg-amber-400 rounded-full"
                                    style={{ 
                                        left: `${bullet.x}%`, 
                                        top: `${bullet.y}%`,
                                        transform: 'translateX(-50%)'
                                    }}
                                />
                            ))}

                            {/* Enemies */}
                            {enemies.map(enemy => (
                                <div
                                    key={enemy.id}
                                    className="absolute w-8 h-8 bg-red-600 rounded"
                                    style={{ 
                                        left: `${enemy.x}%`, 
                                        top: `${enemy.y}%`,
                                        transform: 'translateX(-50%)',
                                        clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)'
                                    }}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}