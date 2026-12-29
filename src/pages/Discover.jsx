import React, { useState } from 'react';
import { localClient } from '@/api/localClient';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, TrendingUp, Hash, Users } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';

import VideoCard from '../components/feed/VideoCard';
import ImageCard from '../components/feed/ImageCard';

export default function Discover() {
    const [searchQuery, setSearchQuery] = useState('');
    const [activeTab, setActiveTab] = useState('trending');

    const { data: trendingPosts = [] } = useQuery({
        queryKey: ['trending'],
        queryFn: () => localClient.entities.Post.filter({ type: { $ne: 'story' } }, '-views', 20)
    });

    const { data: searchResults = [], isLoading: searching } = useQuery({
        queryKey: ['search', searchQuery],
        queryFn: () => {
            if (!searchQuery || searchQuery.length < 3) return [];
            return localClient.entities.Post.filter({ 
                type: { $ne: 'story' },
                $or: [
                    { title: { $regex: searchQuery, $options: 'i' } },
                    { description: { $regex: searchQuery, $options: 'i' } }
                ]
            }, '-views', 30);
        },
        enabled: Boolean(searchQuery && searchQuery.length > 2)
    });

    const { data: creators = [] } = useQuery({
        queryKey: ['creators'],
        queryFn: async () => {
            const posts = await localClient.entities.Post.list('-views', 100);
            const creatorMap = {};
            posts.forEach(post => {
                const email = post.created_by;
                if (!creatorMap[email]) {
                    creatorMap[email] = {
                        email,
                        name: post.author_name || email?.split('@')[0],
                        avatar: post.author_avatar,
                        posts: 0,
                        totalViews: 0
                    };
                }
                creatorMap[email].posts++;
                creatorMap[email].totalViews += post.views || 0;
            });
            return Object.values(creatorMap).sort((a, b) => b.totalViews - a.totalViews).slice(0, 10);
        }
    });

    const trendingTags = ['lifestyle', 'tech', 'travel', 'food', 'fashion', 'music', 'gaming'];

    const displayPosts = searchQuery.length > 2 ? searchResults : trendingPosts;

    return (
        <div className="min-h-screen bg-[#0A0A0B]">
            {/* Search Header */}
            <header className="sticky top-0 z-40 bg-[#0A0A0B]/80 backdrop-blur-xl border-b border-white/5 p-4">
                <div className="max-w-4xl mx-auto">
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
                        <Input
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search videos, images, creators..."
                            className="w-full pl-12 pr-12 py-6 bg-zinc-900/50 border-zinc-800 rounded-2xl text-white placeholder:text-zinc-500 focus:border-violet-500/50 focus:ring-violet-500/20"
                        />
                        {searchQuery && (
                            <button
                                onClick={() => setSearchQuery('')}
                                className="absolute right-4 top-1/2 -translate-y-1/2 p-1 hover:bg-zinc-800 rounded-full"
                            >
                                <X className="w-4 h-4 text-zinc-500" />
                            </button>
                        )}
                    </div>
                </div>
            </header>

            <div className="max-w-7xl mx-auto px-4 py-6">
                {/* Trending Tags */}
                <section className="mb-8">
                    <div className="flex items-center gap-2 mb-4">
                        <Hash className="w-5 h-5 text-violet-400" />
                        <h2 className="text-lg font-semibold text-white">Trending Tags</h2>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {trendingTags.map((tag) => (
                            <motion.button
                                key={tag}
                                onClick={() => setSearchQuery(tag)}
                                className="px-4 py-2 rounded-full bg-zinc-800/50 text-zinc-300 hover:bg-violet-500/20 hover:text-violet-400 text-sm font-medium transition-all"
                                whileTap={{ scale: 0.95 }}
                            >
                                #{tag}
                            </motion.button>
                        ))}
                    </div>
                </section>

                {/* Top Creators */}
                <section className="mb-8">
                    <div className="flex items-center gap-2 mb-4">
                        <Users className="w-5 h-5 text-fuchsia-400" />
                        <h2 className="text-lg font-semibold text-white">Top Creators</h2>
                    </div>
                    <div className="overflow-x-auto scrollbar-none pb-2">
                        <div className="flex gap-4">
                            {creators.map((creator, index) => (
                                <motion.div
                                    key={creator.email}
                                    className="flex-shrink-0 w-32 p-4 bg-zinc-900/50 rounded-2xl border border-zinc-800/50 hover:border-violet-500/30 transition-all cursor-pointer"
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                    whileHover={{ y: -4 }}
                                >
                                    <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-xl font-bold">
                                        {creator.name?.[0]?.toUpperCase()}
                                    </div>
                                    <p className="text-sm font-medium text-white text-center truncate">
                                        {creator.name}
                                    </p>
                                    <p className="text-xs text-zinc-500 text-center mt-1">
                                        {creator.posts} posts
                                    </p>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Results / Trending */}
                <section>
                    <div className="flex items-center gap-2 mb-4">
                        <TrendingUp className="w-5 h-5 text-violet-400" />
                        <h2 className="text-lg font-semibold text-white">
                            {searchQuery.length > 2 ? 'Search Results' : 'Trending Now'}
                        </h2>
                    </div>

                    {searching ? (
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            {[...Array(8)].map((_, i) => (
                                <div key={i} className="aspect-[9/16] rounded-2xl shimmer" />
                            ))}
                        </div>
                    ) : (
                        <div className="columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-4">
                            <AnimatePresence>
                                {displayPosts.map((post, index) => (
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

                    {displayPosts.length === 0 && !searching && (
                        <div className="flex flex-col items-center justify-center py-20 text-center">
                            <Search className="w-12 h-12 text-zinc-700 mb-4" />
                            <h3 className="text-lg font-medium text-white mb-2">No results found</h3>
                            <p className="text-zinc-500">Try searching for something else</p>
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
}