import React, { useState, useEffect, useRef } from 'react';
import { RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function PongGame() {
    const [gameStarted, setGameStarted] = useState(false);
    const [player1Y, setPlayer1Y] = useState(200);
    const [player2Y, setPlayer2Y] = useState(200);
    const [ballX, setBallX] = useState(300);
    const [ballY, setBallY] = useState(250);
    const [ballVelX, setBallVelX] = useState(3);
    const [ballVelY, setBallVelY] = useState(3);
    const [score, setScore] = useState({ player1: 0, player2: 0 });
    const canvasRef = useRef(null);

    useEffect(() => {
        const handleKeyPress = (e) => {
            if (e.key === 'w' && player1Y > 0) setPlayer1Y(y => y - 20);
            if (e.key === 's' && player1Y < 400) setPlayer1Y(y => y + 20);
            if (e.key === 'ArrowUp' && player2Y > 0) setPlayer2Y(y => y - 20);
            if (e.key === 'ArrowDown' && player2Y < 400) setPlayer2Y(y => y + 20);
        };
        window.addEventListener('keydown', handleKeyPress);
        return () => window.removeEventListener('keydown', handleKeyPress);
    }, [player1Y, player2Y]);

    useEffect(() => {
        if (!gameStarted) return;

        const interval = setInterval(() => {
            setBallX(x => {
                let newX = x + ballVelX;
                
                // Check paddle collision
                if (newX <= 20 && ballY > player1Y && ballY < player1Y + 100) {
                    setBallVelX(-ballVelX);
                    return 20;
                }
                if (newX >= 580 && ballY > player2Y && ballY < player2Y + 100) {
                    setBallVelX(-ballVelX);
                    return 580;
                }

                // Score
                if (newX < 0) {
                    setScore(s => ({ ...s, player2: s.player2 + 1 }));
                    resetBall();
                    return 300;
                }
                if (newX > 600) {
                    setScore(s => ({ ...s, player1: s.player1 + 1 }));
                    resetBall();
                    return 300;
                }

                return newX;
            });

            setBallY(y => {
                let newY = y + ballVelY;
                if (newY <= 0 || newY >= 500) {
                    setBallVelY(-ballVelY);
                    return y;
                }
                return newY;
            });
        }, 20);

        return () => clearInterval(interval);
    }, [gameStarted, ballVelX, ballVelY, player1Y, player2Y, ballY]);

    const resetBall = () => {
        setBallX(300);
        setBallY(250);
        setBallVelX(3 * (Math.random() > 0.5 ? 1 : -1));
        setBallVelY(3 * (Math.random() > 0.5 ? 1 : -1));
    };

    const startGame = () => {
        setGameStarted(true);
        setScore({ player1: 0, player2: 0 });
        resetBall();
    };

    return (
        <div className="bg-white rounded-2xl p-8 border border-stone-200">
            <div className="max-w-2xl mx-auto">
                <div className="text-center mb-4">
                    <h2 className="text-2xl font-bold text-stone-800 mb-2">Pong</h2>
                    <div className="flex justify-center gap-8 text-stone-500">
                        <span>Player 1: {score.player1}</span>
                        <span>Player 2: {score.player2}</span>
                    </div>
                </div>

                <div className="relative w-full h-[500px] bg-stone-900 rounded-xl overflow-hidden">
                    {/* Center line */}
                    <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-stone-200 opacity-50" />
                    
                    {/* Player 1 paddle */}
                    <div
                        className="absolute w-3 h-24 bg-[rgb(var(--accent-rgb))] rounded"
                        style={{ left: '10px', top: `${player1Y}px` }}
                    />
                    
                    {/* Player 2 paddle */}
                    <div
                        className="absolute w-3 h-24 bg-[rgb(var(--accent-rgb))] rounded"
                        style={{ right: '10px', top: `${player2Y}px` }}
                    />
                    
                    {/* Ball */}
                    <div
                        className="absolute w-4 h-4 bg-white rounded-full"
                        style={{ left: `${ballX}px`, top: `${ballY}px` }}
                    />

                    {!gameStarted && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                            <div className="text-center text-stone-800">
                                <p className="mb-2">W/S - Player 1</p>
                                <p className="mb-4">↑/↓ - Player 2</p>
                            </div>
                        </div>
                    )}
                </div>

                <Button
                    onClick={startGame}
                    className="w-full mt-4 bg-[rgb(var(--accent-rgb))] hover:bg-[rgb(var(--accent-dark-rgb))]"
                >
                    <RotateCcw className="w-4 h-4 mr-2" />
                    {gameStarted ? 'Restart' : 'Start Game'}
                </Button>
            </div>
        </div>
    );
}