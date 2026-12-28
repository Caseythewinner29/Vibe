import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Users, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import TicTacToe from './TicTacToe';
import Connect4 from './Connect4';

export default function LocalMultiplayer() {
    const [selectedGame, setSelectedGame] = useState(null);

    if (selectedGame === 'tictactoe') {
        return (
            <div>
                <Button 
                    onClick={() => setSelectedGame(null)}
                    variant="outline"
                    className="mb-4 border-stone-300 text-stone-800 hover:bg-stone-100"
                >
                    ← Back to Games
                </Button>
                <TicTacToe aiDifficulty={null} />
            </div>
        );
    }

    if (selectedGame === 'connect4') {
        return (
            <div>
                <Button 
                    onClick={() => setSelectedGame(null)}
                    variant="outline"
                    className="mb-4 border-stone-300 text-stone-800 hover:bg-stone-100"
                >
                    ← Back to Games
                </Button>
                <Connect4 isMultiplayer={false} aiDifficulty={null} />
            </div>
        );
    }

    return (
        <div className="bg-white rounded-2xl p-8 border border-stone-200">
            <div className="max-w-2xl mx-auto">
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-[rgb(var(--accent-rgb)/0.2)] rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <Users className="w-8 h-8 text-[rgb(var(--accent-rgb))]" />
                    </div>
                    <h2 className="text-3xl font-bold text-stone-800 mb-2">Local Multiplayer</h2>
                    <p className="text-stone-500">Play together on the same device</p>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setSelectedGame('tictactoe')}
                        className="p-6 bg-stone-100 hover:bg-stone-100 rounded-xl border border-stone-300 text-left transition-all"
                    >
                        <div className="flex items-center gap-3 mb-3">
                            <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                                <span className="text-2xl">⭕</span>
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-stone-800">Tic Tac Toe</h3>
                                <p className="text-sm text-stone-500">Classic 2-player strategy</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-stone-500">
                            <Users className="w-4 h-4" />
                            <span>2 Players</span>
                        </div>
                    </motion.button>

                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setSelectedGame('connect4')}
                        className="p-6 bg-stone-100 hover:bg-stone-100 rounded-xl border border-stone-300 text-left transition-all"
                    >
                        <div className="flex items-center gap-3 mb-3">
                            <div className="w-12 h-12 bg-amber-500/20 rounded-xl flex items-center justify-center">
                                <span className="text-2xl">🔴</span>
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-stone-800">Connect 4</h3>
                                <p className="text-sm text-stone-500">Strategic disc-dropping</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-stone-500">
                            <Users className="w-4 h-4" />
                            <span>2 Players</span>
                        </div>
                    </motion.button>
                </div>

                <div className="mt-8 p-4 bg-[rgb(var(--accent-rgb)/0.1)] border border-[rgb(var(--accent-rgb)/0.3)] rounded-xl">
                    <div className="flex items-start gap-3">
                        <Zap className="w-5 h-5 text-[rgb(var(--accent-rgb))] mt-0.5" />
                        <div>
                            <p className="text-sm text-[rgb(var(--accent-rgb))] font-medium mb-1">Pass & Play</p>
                            <p className="text-xs text-stone-500">Take turns on the same device. Perfect for quick games with friends!</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}