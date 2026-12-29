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
                    className="mb-4 border-zinc-700 text-white hover:bg-zinc-800"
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
                    className="mb-4 border-zinc-700 text-white hover:bg-zinc-800"
                >
                    ← Back to Games
                </Button>
                <Connect4 isMultiplayer={false} aiDifficulty={null} />
            </div>
        );
    }

    return (
        <div className="bg-zinc-900/50 rounded-2xl p-8 border border-zinc-800">
            <div className="max-w-2xl mx-auto">
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-violet-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <Users className="w-8 h-8 text-violet-400" />
                    </div>
                    <h2 className="text-3xl font-bold text-white mb-2">Local Multiplayer</h2>
                    <p className="text-zinc-400">Play together on the same device</p>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setSelectedGame('tictactoe')}
                        className="p-6 bg-zinc-800/50 hover:bg-zinc-800 rounded-xl border border-zinc-700 text-left transition-all"
                    >
                        <div className="flex items-center gap-3 mb-3">
                            <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                                <span className="text-2xl">⭕</span>
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-white">Tic Tac Toe</h3>
                                <p className="text-sm text-zinc-500">Classic 2-player strategy</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-zinc-400">
                            <Users className="w-4 h-4" />
                            <span>2 Players</span>
                        </div>
                    </motion.button>

                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setSelectedGame('connect4')}
                        className="p-6 bg-zinc-800/50 hover:bg-zinc-800 rounded-xl border border-zinc-700 text-left transition-all"
                    >
                        <div className="flex items-center gap-3 mb-3">
                            <div className="w-12 h-12 bg-yellow-500/20 rounded-xl flex items-center justify-center">
                                <span className="text-2xl">🔴</span>
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-white">Connect 4</h3>
                                <p className="text-sm text-zinc-500">Strategic disc-dropping</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-zinc-400">
                            <Users className="w-4 h-4" />
                            <span>2 Players</span>
                        </div>
                    </motion.button>
                </div>

                <div className="mt-8 p-4 bg-violet-500/10 border border-violet-500/30 rounded-xl">
                    <div className="flex items-start gap-3">
                        <Zap className="w-5 h-5 text-violet-400 mt-0.5" />
                        <div>
                            <p className="text-sm text-violet-400 font-medium mb-1">Pass & Play</p>
                            <p className="text-xs text-zinc-400">Take turns on the same device. Perfect for quick games with friends!</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}