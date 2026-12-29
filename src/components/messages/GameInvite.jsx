import React from 'react';
import { motion } from 'framer-motion';
import { Gamepad2, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function GameInvite({ gameType, onAccept, onDecline, isIncoming, status }) {
    const gameNames = {
        tictactoe: 'Tic Tac Toe',
        connect4: 'Connect 4'
    };

    const gameIcons = {
        tictactoe: '⭕',
        connect4: '🔴'
    };

    if (status === 'accepted') {
        return (
            <div className="bg-green-500/20 border border-green-500/30 rounded-xl p-3 flex items-center gap-3">
                <div className="text-2xl">{gameIcons[gameType]}</div>
                <div className="flex-1">
                    <p className="text-sm font-medium text-white">{gameNames[gameType]}</p>
                    <p className="text-xs text-green-400">Game started!</p>
                </div>
                <Check className="w-5 h-5 text-green-400" />
            </div>
        );
    }

    if (status === 'declined') {
        return (
            <div className="bg-zinc-800 rounded-xl p-3 flex items-center gap-3 opacity-50">
                <div className="text-2xl">{gameIcons[gameType]}</div>
                <div className="flex-1">
                    <p className="text-sm font-medium text-white">{gameNames[gameType]}</p>
                    <p className="text-xs text-zinc-500">Declined</p>
                </div>
                <X className="w-5 h-5 text-zinc-500" />
            </div>
        );
    }

    return (
        <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-violet-500/20 border border-violet-500/30 rounded-xl p-4"
        >
            <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-violet-500 flex items-center justify-center text-xl">
                    {gameIcons[gameType]}
                </div>
                <div className="flex-1">
                    <p className="text-sm font-medium text-white">
                        {isIncoming ? 'Game Invitation' : 'Waiting for response...'}
                    </p>
                    <p className="text-xs text-zinc-400">{gameNames[gameType]}</p>
                </div>
            </div>
            
            {isIncoming && (
                <div className="flex gap-2">
                    <Button
                        onClick={onAccept}
                        size="sm"
                        className="flex-1 bg-green-500 hover:bg-green-600"
                    >
                        <Check className="w-4 h-4 mr-1" />
                        Accept
                    </Button>
                    <Button
                        onClick={onDecline}
                        size="sm"
                        variant="outline"
                        className="border-zinc-700 hover:bg-zinc-800"
                    >
                        <X className="w-4 h-4 mr-1" />
                        Decline
                    </Button>
                </div>
            )}
        </motion.div>
    );
}