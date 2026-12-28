import React, { useState, useEffect, useRef } from 'react';
import { localClient } from '@/api/localClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Send, ArrowLeft, Image as ImageIcon, Phone, Video, Gamepad2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '../utils';
import CallDialog from '../components/modals/CallDialog';
import GameInvite from '../components/messages/GameInvite';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export default function Messages() {
    const [user, setUser] = useState(null);
    const [messageText, setMessageText] = useState('');
    const [selectedImage, setSelectedImage] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [showCall, setShowCall] = useState(false);
    const [activeCallId, setActiveCallId] = useState(null);
    const [showGameMenu, setShowGameMenu] = useState(false);
    const messagesEndRef = useRef(null);
    const fileInputRef = useRef(null);
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const urlParams = new URLSearchParams(window.location.search);
    const friendEmail = urlParams.get('friend');

    useEffect(() => {
        const loadUser = async () => {
            try {
                const userData = await localClient.auth.me();
                setUser(userData);
            } catch (e) {
                localClient.auth.redirectToLogin(window.location.href);
            }
        };
        loadUser();
    }, []);

    const { data: messages = [] } = useQuery({
        queryKey: ['messages', user?.email, friendEmail],
        queryFn: async () => {
            const sent = await localClient.entities.Message.filter({ 
                from_email: user.email, 
                to_email: friendEmail 
            });
            const received = await localClient.entities.Message.filter({ 
                from_email: friendEmail, 
                to_email: user.email 
            });
            return [...sent, ...received].sort((a, b) => 
                new Date(a.created_date) - new Date(b.created_date)
            );
        },
        enabled: Boolean(user?.email) && Boolean(friendEmail),
        refetchInterval: 3000
    });

    const { data: friendData } = useQuery({
        queryKey: ['friend-data', friendEmail],
        queryFn: async () => {
            const users = await localClient.entities.User.filter({ email: friendEmail });
            return users[0];
        },
        enabled: Boolean(friendEmail)
    });

    const { data: gameSessions = [] } = useQuery({
        queryKey: ['game-sessions', user?.email, friendEmail],
        queryFn: async () => {
            if (!user?.email) return [];
            const sessions = await localClient.entities.GameSession.list('-created_date', 50);
            return sessions.filter(s => 
                (s.player1_email === user.email && s.player2_email === friendEmail) ||
                (s.player2_email === user.email && s.player1_email === friendEmail)
            );
        },
        enabled: Boolean(user?.email) && Boolean(friendEmail),
        refetchInterval: 3000
    });

    const sendMessageMutation = useMutation({
        mutationFn: ({ content, image_url }) => {
            localClient.entities.Message.create({
                from_email: user.email,
                to_email: friendEmail,
                content,
                image_url
            });
            // Create notification
            localClient.entities.Notification.create({
                user_email: friendEmail,
                type: 'message',
                title: `New message from ${user.username || user.full_name || user.email}`,
                content: content || 'Sent you a photo',
                from_user_email: user.email,
                action_url: `/Messages?friend=${user.email}`
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries(['messages']);
            setMessageText('');
            setSelectedImage(null);
        }
    });

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search);
        const incomingCallId = urlParams.get('call');
        if (incomingCallId) {
            setActiveCallId(incomingCallId);
            setShowCall(true);
        }
    }, []);

    const handleImageSelect = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(true);
        try {
            const { file_url } = await localClient.integrations.Core.UploadFile({ file });
            setSelectedImage(file_url);
        } catch (error) {
            console.error('Upload failed', error);
        } finally {
            setUploading(false);
        }
    };

    const handleSend = () => {
        if (messageText.trim() || selectedImage) {
            sendMessageMutation.mutate({
                content: messageText || '📷 Photo',
                image_url: selectedImage
            });
        }
    };

    const sendGameInvite = async (gameType) => {
        const session = await localClient.entities.GameSession.create({
            game_type: gameType,
            player1_email: user.email,
            player2_email: friendEmail,
            status: 'waiting',
            game_state: {}
        });

        await localClient.entities.Notification.create({
            user_email: friendEmail,
            type: 'game_invite',
            title: 'Game Invitation',
            content: `${user.username || user.full_name || user.email} invited you to play ${gameType === 'tictactoe' ? 'Tic Tac Toe' : 'Connect 4'}`,
            from_user_email: user.email,
            action_url: `/Messages?friend=${user.email}`
        });

        queryClient.invalidateQueries(['game-sessions']);
        setShowGameMenu(false);
    };

    const acceptGameInvite = async (sessionId) => {
        await localClient.entities.GameSession.update(sessionId, { status: 'in_progress' });
        queryClient.invalidateQueries(['game-sessions']);
        navigate(createPageUrl('GamePlay') + `?session=${sessionId}`);
    };

    const declineGameInvite = async (sessionId) => {
        await localClient.entities.GameSession.update(sessionId, { status: 'declined' });
        queryClient.invalidateQueries(['game-sessions']);
    };

    const formatTime = (dateString) => {
        const date = new Date(dateString);
        // Convert to Eastern Time (UTC-5)
        const estDate = new Date(date.getTime() - (5 * 60 * 60 * 1000));
        const hours = estDate.getUTCHours();
        const minutes = estDate.getUTCMinutes().toString().padStart(2, '0');
        const ampm = hours >= 12 ? 'PM' : 'AM';
        const hour12 = hours % 12 || 12;
        return `${hour12}:${minutes} ${ampm}`;
    };

    if (!friendEmail) {
        return (
            <div className="min-h-screen bg-[var(--bg-main)] flex items-center justify-center">
                <div className="text-center">
                    <p className="text-stone-500 mb-4">No conversation selected</p>
                    <Button onClick={() => navigate(createPageUrl('Friends'))}>
                        Go to Friends
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-screen bg-[var(--bg-main)]">
            {/* Header */}
            <div className="bg-white backdrop-blur-xl border-b border-stone-200 p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => navigate(createPageUrl('Friends'))}
                        className="p-2 hover:bg-stone-100 rounded-lg"
                    >
                        <ArrowLeft className="w-5 h-5 text-stone-800" />
                    </button>
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[rgb(var(--accent-rgb))] to-[rgb(var(--accent-rgb))] flex items-center justify-center text-sm font-bold text-white">
                        {friendData?.username?.[0]?.toUpperCase() || friendData?.full_name?.[0] || friendEmail?.[0]?.toUpperCase() || 'U'}
                    </div>
                    <div>
                        <p className="text-stone-800 font-medium">{friendData?.username || friendData?.full_name || friendEmail}</p>
                        <p className="text-xs text-stone-500">@{friendData?.username || friendEmail?.split('@')[0]}</p>
                    </div>
                </div>
                <div className="flex gap-2">
                    <Button
                        size="icon"
                        variant="ghost"
                        onClick={async () => {
                            const call = await localClient.entities.Call.create({
                                caller_email: user.email,
                                receiver_email: friendEmail,
                                status: 'ringing'
                            });
                            setActiveCallId(call.id);
                            setShowCall(true);
                            
                            await localClient.entities.Notification.create({
                                user_email: friendEmail,
                                type: 'call',
                                title: 'Incoming Call',
                                content: `${user.username || user.full_name || user.email} is calling you`,
                                from_user_email: user.email,
                                action_url: `/Messages?friend=${user.email}&call=${call.id}`
                            });
                        }}
                        className="hover:bg-stone-100"
                    >
                        <Video className="w-5 h-5 text-stone-500" />
                    </Button>
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((message) => {
                    const isMe = message.from_email === user?.email;
                    return (
                        <motion.div
                            key={message.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                        >
                            <div className={`max-w-[70%] rounded-2xl overflow-hidden ${
                                isMe 
                                    ? 'bg-[rgb(var(--accent-rgb))]' 
                                    : 'bg-stone-100'
                            }`}>
                                {message.image_url && (
                                    <img 
                                        src={message.image_url} 
                                        alt="Shared" 
                                        className="w-full max-w-xs rounded-t-2xl"
                                    />
                                )}
                                <div className="px-4 py-2">
                                    <p className={`text-sm ${isMe ? 'text-white' : 'text-stone-800'}`}>{message.content}</p>
                                    <p className={`text-[10px] mt-1 ${
                                        isMe ? 'text-white/75' : 'text-stone-500'
                                    }`}>
                                        {formatTime(message.created_date)}
                                    </p>
                                </div>
                            </div>
                        </motion.div>
                    );
                })}

                {/* Game Invites */}
                {gameSessions.map((session) => {
                    const isIncoming = session.player2_email === user?.email;
                    const canPlay = session.status === 'in_progress';
                    
                    return (
                        <div key={session.id} className={`flex ${isIncoming ? 'justify-start' : 'justify-end'}`}>
                            <div className="max-w-[70%]">
                                {canPlay ? (
                                    <button
                                        onClick={() => navigate(createPageUrl('GamePlay') + `?session=${session.id}`)}
                                        className="w-full"
                                    >
                                        <GameInvite
                                            gameType={session.game_type}
                                            status="accepted"
                                        />
                                    </button>
                                ) : (
                                    <GameInvite
                                        gameType={session.game_type}
                                        isIncoming={isIncoming}
                                        status={session.status === 'waiting' ? 'pending' : session.status}
                                        onAccept={() => acceptGameInvite(session.id)}
                                        onDecline={() => declineGameInvite(session.id)}
                                    />
                                )}
                            </div>
                        </div>
                    );
                })}
                
                <div ref={messagesEndRef} />
            </div>

            {/* Image Preview */}
            {selectedImage && (
                <div className="px-4 pb-2">
                    <div className="relative inline-block">
                        <img src={selectedImage} alt="Preview" className="h-20 rounded-lg" />
                        <button
                            onClick={() => setSelectedImage(null)}
                            className="absolute -top-2 -right-2 w-6 h-6 bg-red-600 rounded-full text-white text-xs"
                        >
                            ×
                        </button>
                    </div>
                </div>
            )}

            {/* Input */}
            <div className="bg-white backdrop-blur-xl border-t border-stone-200 p-4">
                <div className="flex gap-3">
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleImageSelect}
                        className="hidden"
                    />
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button
                                size="icon"
                                variant="ghost"
                                className="hover:bg-stone-100"
                            >
                                <Gamepad2 className="w-5 h-5 text-stone-500" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="bg-stone-100 border-stone-300">
                            <DropdownMenuItem
                                onClick={() => sendGameInvite('tictactoe')}
                                className="text-stone-800 hover:bg-stone-200"
                            >
                                ⭕ Tic Tac Toe
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                onClick={() => sendGameInvite('connect4')}
                                className="text-stone-800 hover:bg-stone-200"
                            >
                                🔴 Connect 4
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                    <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploading}
                        className="hover:bg-stone-100"
                    >
                        <ImageIcon className="w-5 h-5 text-stone-500" />
                    </Button>
                    <Input
                        value={messageText}
                        onChange={(e) => setMessageText(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                        placeholder="Type a message..."
                        className="bg-stone-100 border-stone-300 text-stone-800"
                    />
                    <Button
                        onClick={handleSend}
                        disabled={(!messageText.trim() && !selectedImage) || sendMessageMutation.isLoading}
                        className="bg-[rgb(var(--accent-rgb))] hover:bg-[rgb(var(--accent-dark-rgb))]"
                    >
                        <Send className="w-4 h-4" />
                    </Button>
                </div>
            </div>

            <CallDialog
                open={showCall}
                onClose={() => {
                    setShowCall(false);
                    setActiveCallId(null);
                }}
                friendName={friendData?.username || friendData?.full_name || friendEmail}
                friendEmail={friendEmail}
                userEmail={user?.email}
                callId={activeCallId}
            />
        </div>
    );
}