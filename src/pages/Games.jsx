import React, { useState, useEffect } from 'react';
import { localClient } from '@/api/localClient';
import { motion } from 'framer-motion';
import { Gamepad2, Trophy, Clock, Users, Briefcase, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '../utils';
import TicTacToe from '../components/games/TicTacToe';
import MemoryGame from '../components/games/MemoryGame';
import SnakeGame from '../components/games/SnakeGame';
import FlappyBird from '../components/games/FlappyBird';
import TetrisGame from '../components/games/TetrisGame';
import PongGame from '../components/games/PongGame';
import Connect4 from '../components/games/Connect4';
import Racing from '../components/games/Racing';
import SpaceShooter from '../components/games/SpaceShooter';
import LocalMultiplayer from '../components/games/LocalMultiplayer';
import OrganizeReminder from '../components/modals/OrganizeReminder';
import { useQuery } from '@tanstack/react-query';

export default function Games() {
    const [selectedGame, setSelectedGame] = useState(null);
    const [user, setUser] = useState(null);
    const [showReminder, setShowReminder] = useState(false);
    const [aiDifficulty, setAiDifficulty] = useState(null);
    const [showDifficultyMenu, setShowDifficultyMenu] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const loadUser = async () => {
            try {
                const userData = await localClient.auth.me();
                setUser(userData);
            } catch (e) {}
        };
        loadUser();
    }, []);

    const { data: urgentTask } = useQuery({
        queryKey: ['urgent-task', user?.email],
        queryFn: async () => {
            if (!user?.email) return null;
            const tasks = await localClient.entities.Task.filter({ 
                created_by: user.email,
                status: { $ne: 'done' }
            });
            return tasks.sort((a, b) => {
                const priority = { urgent: 4, high: 3, medium: 2, low: 1 };
                return (priority[b.priority] || 0) - (priority[a.priority] || 0);
            })[0] || null;
        },
        enabled: !!user?.email && showReminder
    });

    const handleGameSelect = async (gameId) => {
        if (user) {
            const today = new Date().toISOString().split('T')[0];
            const lastGame = user.last_game_date?.split('T')?.[0];
            const gamesPlayedToday = lastGame === today ? (user.games_played_today || 0) : 0;
            const newCount = gamesPlayedToday + 1;
            
            await localClient.auth.updateMe({
                games_played_today: newCount,
                last_game_date: new Date().toISOString()
            });
            
            const limit = user.games_play_limit || 5;
            if (newCount >= limit) {
                await localClient.auth.updateMe({ games_played_today: 0 });
                setShowReminder(true);
            }
        }

        if (gameId === 'tictactoe' || gameId === 'connect4') {
            setSelectedGame(gameId);
            setShowDifficultyMenu(true);
        } else if (gameId === 'local') {
            setSelectedGame(gameId);
            setAiDifficulty(null);
        } else {
            setSelectedGame(gameId);
            setAiDifficulty(null);
        }
    };

    const startGameWithAI = (difficulty) => {
        setAiDifficulty(difficulty);
        setShowDifficultyMenu(false);
    };

    const games = [
        {
            id: 'local',
            name: 'Local 2-Player',
            description: 'Play together on 1 device',
            icon: '👥',
            component: LocalMultiplayer,
            color: 'bg-[#5B6B73]'
        },
        {
            id: 'racing',
            name: 'Road Racer',
            description: 'Dodge traffic at high speed',
            icon: '🏎️',
            component: Racing,
            color: 'from-red-600 to-orange-500'
        },
        {
            id: 'space',
            name: 'Space Shooter',
            description: 'Defend against aliens',
            icon: '🚀',
            component: SpaceShooter,
            color: 'from-[rgb(var(--accent-rgb))] to-[rgb(var(--accent-rgb))]'
        },
        {
            id: 'tictactoe',
            name: 'Tic Tac Toe',
            description: 'Classic 2-player game',
            icon: '⭕',
            component: TicTacToe,
            color: 'from-[rgb(var(--accent-rgb))] to-[rgb(var(--accent-rgb))]'
        },
        {
            id: 'memory',
            name: 'Memory Match',
            description: 'Test your memory',
            icon: '🧠',
            component: MemoryGame,
            color: 'from-[rgb(var(--accent-rgb))] to-[rgb(var(--accent-rgb))]'
        },
        {
            id: 'snake',
            name: 'Snake',
            description: 'Classic arcade game',
            icon: '🐍',
            component: SnakeGame,
            color: 'from-[rgb(var(--accent-rgb))] to-[rgb(var(--accent-rgb))]'
        },
        {
            id: 'flappy',
            name: 'Flappy Bird',
            description: 'Tap to fly',
            icon: '🐦',
            component: FlappyBird,
            color: 'from-yellow-500 to-orange-500'
        },
        {
            id: 'tetris',
            name: 'Tetris',
            description: 'Stack the blocks',
            icon: '🟦',
            component: TetrisGame,
            color: 'from-[rgb(var(--accent-rgb))] to-[rgb(var(--accent-rgb))]'
        },
        {
            id: 'pong',
            name: 'Pong',
            description: 'Classic ping pong',
            icon: '🏓',
            component: PongGame,
            color: 'from-[rgb(var(--accent-rgb))] to-red-600'
        },
        {
            id: 'connect4',
            name: 'Connect 4',
            description: 'Connect four in a row',
            icon: '🔴',
            component: Connect4,
            color: 'from-[rgb(var(--accent-dark-rgb))] to-[rgb(var(--accent-rgb))]'
        }
    ];

    const GameComponent = selectedGame ? games.find(g => g.id === selectedGame)?.component : null;

    if (selectedGame && GameComponent && !showDifficultyMenu) {
        return (
            <div className="min-h-screen bg-[var(--bg-main)] py-6 px-4">
                <div className="max-w-4xl mx-auto">
                    <button
                        onClick={() => {
                            setSelectedGame(null);
                            setAiDifficulty(null);
                        }}
                        className="mb-6 text-stone-500 hover:text-stone-800 transition-colors"
                    >
                        ← Back to Games
                    </button>
                    <GameComponent aiDifficulty={aiDifficulty} />
                </div>
            </div>
        );
    }

    if (showDifficultyMenu) {
        return (
            <div className="min-h-screen bg-[var(--bg-main)] py-6 px-4">
                <div className="max-w-2xl mx-auto">
                    <button
                        onClick={() => {
                            setShowDifficultyMenu(false);
                            setSelectedGame(null);
                        }}
                        className="mb-6 text-stone-500 hover:text-stone-800 transition-colors"
                    >
                        ← Back to Games
                    </button>
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-white rounded-2xl p-8 border border-stone-200"
                    >
                        <h3 className="text-2xl font-bold text-stone-800 mb-6 text-center">Choose Difficulty</h3>
                        <div className="grid gap-4">
                            <Button
                                onClick={() => startGameWithAI('easy')}
                                className="bg-[rgb(var(--accent-rgb))] hover:bg-[rgb(var(--accent-dark-rgb))] text-white py-6 text-lg"
                            >
                                🟢 Easy - Perfect for beginners
                            </Button>
                            <Button
                                onClick={() => startGameWithAI('medium')}
                                className="bg-amber-500 hover:bg-amber-600 text-white py-6 text-lg"
                            >
                                🟡 Medium - Balanced challenge
                            </Button>
                            <Button
                                onClick={() => startGameWithAI('hard')}
                                className="bg-red-600 hover:bg-red-700 text-white py-6 text-lg"
                            >
                                🔴 Hard - Unbeatable AI
                            </Button>
                        </div>
                    </motion.div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[var(--bg-main)] py-6 px-4">
            <div className="max-w-6xl mx-auto">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-stone-800 mb-2 flex items-center gap-3">
                        <Gamepad2 className="w-8 h-8 text-[rgb(var(--accent-rgb))]" />
                        Games
                    </h1>
                    <p className="text-stone-500">Take a break and play some games</p>
                </div>

                <motion.div
                    onClick={() => navigate(createPageUrl('KCBusiness'))}
                    whileHover={{ y: -4, scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="bg-gradient-to-br from-[rgb(var(--accent-dark-rgb))] to-[rgb(var(--accent-dark-rgb))] rounded-2xl p-8 cursor-pointer border border-[rgb(var(--accent-rgb)/0.2)] mb-6"
                >
                    <div className="flex items-center gap-4">
                        <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center text-4xl backdrop-blur-sm">
                            💼
                        </div>
                        <div className="flex-1">
                            <h3 className="text-2xl font-bold text-white mb-1">KC Business Empire</h3>
                            <p className="text-white/85">Build your business empire from scratch!</p>
                        </div>
                        <Briefcase className="w-8 h-8 text-white/80" />
                    </div>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {games.map((game) => (
                        <motion.button
                            key={game.id}
                            onClick={() => handleGameSelect(game.id)}
                            className="text-left bg-white rounded-2xl p-6 border border-stone-200 hover:border-stone-300 transition-all"
                            whileHover={{ y: -4, scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                        >
                            <div className={`w-16 h-16 rounded-2xl ${game.color} flex items-center justify-center text-4xl mb-4`}>
                                {game.icon}
                            </div>
                            <h3 className="text-xl font-bold text-stone-800 mb-2">{game.name}</h3>
                            <p className="text-stone-500 text-sm">{game.description}</p>
                        </motion.button>
                    ))}
                </div>

                <OrganizeReminder 
                    show={showReminder} 
                    onClose={() => setShowReminder(false)} 
                    task={urgentTask}
                />
            </div>
        </div>
    );
}