import React, { useState, useEffect } from 'react';
import { localClient } from '@/api/localClient';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Lock, Share2, MoreVertical } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import ImageCard from '../components/feed/ImageCard';
import VideoCard from '../components/feed/VideoCard';

export default function BoardDetail() {
    const navigate = useNavigate();
    const urlParams = new URLSearchParams(window.location.search);
    const boardId = urlParams.get('id');

    const [user, setUser] = useState(null);

    useEffect(() => {
        const loadUser = async () => {
            try {
                const userData = await localClient.auth.me();
                setUser(userData);
            } catch (e) {}
        };
        loadUser();
    }, []);

    const { data: board } = useQuery({
        queryKey: ['board', boardId],
        queryFn: async () => {
            const boards = await localClient.entities.Board.filter({ id: boardId });
            return boards[0];
        },
        enabled: Boolean(boardId)
    });

    const { data: posts = [] } = useQuery({
        queryKey: ['boardPosts', board?.post_ids],
        queryFn: async () => {
            if (!board?.post_ids?.length) return [];
            const allPosts = await localClient.entities.Post.list('-created_date', 200);
            return allPosts.filter(p => board.post_ids.includes(p.id));
        },
        enabled: Boolean(board?.post_ids?.length)
    });

    if (!board) {
        return (
            <div className="min-h-screen bg-[#0A0A0B] flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0A0A0B]">
            {/* Header */}
            <header className="sticky top-0 z-40 bg-[#0A0A0B]/80 backdrop-blur-xl border-b border-white/5">
                <div className="max-w-7xl mx-auto px-4 py-4">
                    <div className="flex items-center justify-between">
                        <button
                            onClick={() => navigate(-1)}
                            className="p-2 hover:bg-zinc-800 rounded-xl"
                        >
                            <ArrowLeft className="w-5 h-5 text-zinc-400" />
                        </button>
                        
                        <div className="flex items-center gap-2">
                            <button className="p-2 hover:bg-zinc-800 rounded-xl">
                                <Share2 className="w-5 h-5 text-zinc-400" />
                            </button>
                            <button className="p-2 hover:bg-zinc-800 rounded-xl">
                                <MoreVertical className="w-5 h-5 text-zinc-400" />
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Board Info */}
            <div className="max-w-7xl mx-auto px-4 py-8 text-center">
                <div className="flex items-center justify-center gap-2 mb-2">
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">{board.name}</h1>
                    {board.is_private && <Lock className="w-5 h-5 text-zinc-500" />}
                </div>
                {board.description && (
                    <p className="text-zinc-400 max-w-md mx-auto">{board.description}</p>
                )}
                <p className="text-sm text-zinc-500 mt-4">{posts.length} pins</p>
            </div>

            {/* Pins Grid */}
            <div className="max-w-7xl mx-auto px-4 pb-20">
                {posts.length === 0 ? (
                    <div className="text-center py-20">
                        <p className="text-zinc-500">No pins saved to this board yet</p>
                    </div>
                ) : (
                    <div className="columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-4">
                        <AnimatePresence>
                            {posts.map((post, index) => (
                                post.type === 'video' ? (
                                    <div key={post.id} className="break-inside-avoid mb-4">
                                        <VideoCard post={post} />
                                    </div>
                                ) : (
                                    <ImageCard key={post.id} post={post} index={index} />
                                )
                            ))}
                        </AnimatePresence>
                    </div>
                )}
            </div>
        </div>
    );
}