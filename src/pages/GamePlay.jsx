import React, { useState, useEffect } from 'react';
import { localClient } from '@/api/localClient';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { createPageUrl } from '../utils';
import MultiplayerTicTacToe from '../components/games/MultiplayerTicTacToe';
import Connect4 from '../components/games/Connect4';

export default function GamePlay() {
    const navigate = useNavigate();
    const urlParams = new URLSearchParams(window.location.search);
    const sessionId = urlParams.get('session');

    const { data: session } = useQuery({
        queryKey: ['game-session', sessionId],
        queryFn: async () => {
            const sessions = await localClient.entities.GameSession.filter({ id: sessionId });
            return sessions[0];
        },
        enabled: !!sessionId,
        refetchInterval: 2000
    });

    if (!session) {
        return (
            <div className="min-h-screen bg-[var(--bg-main)] flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-[rgb(var(--accent-rgb))] border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[var(--bg-main)] py-6 px-4">
            <div className="max-w-4xl mx-auto">
                <button
                    onClick={() => navigate(-1)}
                    className="mb-6 flex items-center gap-2 text-stone-500 hover:text-stone-800 transition-colors"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back
                </button>

                {session.game_type === 'tictactoe' && (
                    <MultiplayerTicTacToe
                        sessionId={sessionId}
                        onGameEnd={() => {
                            setTimeout(() => navigate(-1), 2000);
                        }}
                    />
                )}

                {session.game_type === 'connect4' && (
                    <Connect4
                        sessionId={sessionId}
                        isMultiplayer={true}
                        onGameEnd={() => {
                            setTimeout(() => navigate(-1), 2000);
                        }}
                    />
                )}
            </div>
        </div>
    );
}