import React, { useState, useEffect } from 'react';
import { localClient } from '@/api/localClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, TrendingUp, Clock, Gamepad2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';

import StoriesBar from '../components/stories/StoriesBar';
import VideoCard from '../components/feed/VideoCard';
import ImageCard from '../components/feed/ImageCard';
import CategoryPills from '../components/common/CategoryPills';
import RepostDialog from '../components/modals/RepostDialog';

export default function Home() {
    const [user, setUser] = useState(null);
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [feedType, setFeedType] = useState('forYou');
    const [likedPosts, setLikedPosts] = useState([]);
    const [favoritedPosts, setFavoritedPosts] = useState([]);
    const [repostDialogOpen, setRepostDialogOpen] = useState(false);
    const [selectedPostForRepost, setSelectedPostForRepost] = useState(null);
    const queryClient = useQueryClient();

    useEffect(() => {
        const loadUser = async () => {
            try {
                const userData = await localClient.auth.me();
                setUser(userData);
            } catch (e) {}
        };
        loadUser();
    }, []);

    const { data: stories = [] } = useQuery({
        queryKey: ['stories'],
        queryFn: async () => {
            const now = new Date().toISOString();
            const allStories = await localClient.entities.Post.filter({ type: 'story' }, '-created_date', 50);
            return allStories.filter(s => !s.expires_at || new Date(s.expires_at) > new Date());
        }
    });

    const { data: posts = [], isLoading } = useQuery({
        queryKey: ['posts', selectedCategory, feedType],
        queryFn: async () => {
            let query = { type: { $ne: 'story' } };
            if (selectedCategory !== 'all') {
                query.category = selectedCategory;
            }
            return localClient.entities.Post.filter(query, feedType === 'trending' ? '-views' : '-created_date', 30);
        }
    });

    const { data: userLikes = [] } = useQuery({
        queryKey: ['userLikes', user?.email],
        queryFn: async () => {
            if (!user?.email) return [];
            return localClient.entities.Like.filter({ user_email: user.email });
        },
        enabled: Boolean(user?.email)
    });

    const { data: userFavorites = [] } = useQuery({
        queryKey: ['userFavorites', user?.email],
        queryFn: async () => {
            if (!user?.email) return [];
            return localClient.entities.Favorite.filter({ user_email: user.email });
        },
        enabled: Boolean(user?.email)
    });

    useEffect(() => {
        setLikedPosts(userLikes.map(l => l.post_id));
    }, [userLikes]);

    useEffect(() => {
        setFavoritedPosts(userFavorites.map(f => f.post_id));
    }, [userFavorites]);

    const handleLike = async (post) => {
        if (!user) return;
        
        const isLiked = likedPosts.includes(post.id);
        
        if (isLiked) {
            const like = userLikes.find(l => l.post_id === post.id);
            if (like) {
                await localClient.entities.Like.delete(like.id);
                setLikedPosts(prev => prev.filter(id => id !== post.id));
                await localClient.entities.Post.update(post.id, { likes: Math.max(0, (post.likes || 0) - 1) });
            }
        } else {
            await localClient.entities.Like.create({ post_id: post.id, user_email: user.email });
            setLikedPosts(prev => [...prev, post.id]);
            await localClient.entities.Post.update(post.id, { likes: (post.likes || 0) + 1 });
        }
    };

    const handleFavorite = async (post) => {
        if (!user) return;
        
        const isFavorited = favoritedPosts.includes(post.id);
        
        if (isFavorited) {
            const favorite = userFavorites.find(f => f.post_id === post.id);
            if (favorite) {
                await localClient.entities.Favorite.delete(favorite.id);
                setFavoritedPosts(prev => prev.filter(id => id !== post.id));
            }
        } else {
            await localClient.entities.Favorite.create({ post_id: post.id, user_email: user.email });
            setFavoritedPosts(prev => [...prev, post.id]);
        }
        queryClient.invalidateQueries(['userFavorites']);
    };

    const handleRepost = async (caption) => {
        if (!user || !selectedPostForRepost) return;
        await localClient.entities.Repost.create({
            post_id: selectedPostForRepost.id,
            user_email: user.email,
            caption: caption || ''
        });
        queryClient.invalidateQueries(['posts']);
    };

    const openRepostDialog = (post) => {
        setSelectedPostForRepost(post);
        setRepostDialogOpen(true);
    };

    const videosPosts = posts.filter(p => p.type === 'video');
    const imagePosts = posts.filter(p => p.type === 'image');

    return (
        <div className="min-h-screen bg-[var(--bg-main)]">
            {/* Header */}
            <header className="sticky top-0 z-40 bg-[rgb(var(--bg-rgb)/0.85)] backdrop-blur-xl border-b border-stone-200">
                <div className="max-w-7xl mx-auto px-4 py-4">
                    <div className="flex items-center justify-between mb-4">
                        <h1 className="text-2xl font-bold text-[rgb(var(--accent-dark-rgb))]">
                            Vibe
                        </h1>
                        <div className="flex gap-2">
                            <Link to={createPageUrl('Games')}>
                                <motion.button
                                    className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-stone-500 hover:text-stone-800 transition-all"
                                    whileTap={{ scale: 0.95 }}
                                >
                                    <Gamepad2 className="w-4 h-4" />
                                    Games
                                </motion.button>
                            </Link>
                            <motion.button
                                onClick={() => setFeedType('forYou')}
                                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                                    feedType === 'forYou' 
                                        ? 'bg-[rgb(var(--accent-rgb)/0.2)] text-[rgb(var(--accent-rgb))]' 
                                        : 'text-stone-500 hover:text-stone-800'
                                }`}
                                whileTap={{ scale: 0.95 }}
                            >
                                <Sparkles className="w-4 h-4" />
                                For You
                            </motion.button>
                            <motion.button
                                onClick={() => setFeedType('trending')}
                                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                                    feedType === 'trending' 
                                        ? 'bg-[rgb(var(--accent-rgb)/0.2)] text-[rgb(var(--accent-rgb))]' 
                                        : 'text-stone-500 hover:text-stone-800'
                                }`}
                                whileTap={{ scale: 0.95 }}
                            >
                                <TrendingUp className="w-4 h-4" />
                                Trending
                            </motion.button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Stories */}
            {stories.length > 0 && (
                <section className="border-b border-stone-200">
                    <StoriesBar stories={stories} currentUser={user} />
                </section>
            )}

            {/* Categories */}
            <CategoryPills selected={selectedCategory} onSelect={setSelectedCategory} />

            {/* Content Feed */}
            <div className="max-w-7xl mx-auto px-4 py-6">
                {isLoading ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {[...Array(8)].map((_, i) => (
                            <div key={i} className="aspect-[9/16] rounded-2xl shimmer" />
                        ))}
                    </div>
                ) : (
                    <>
                        {/* Featured Videos Section */}
                        {videosPosts.length > 0 && (
                            <section className="mb-8">
                                <h2 className="text-lg font-semibold text-stone-800 mb-4 flex items-center gap-2">
                                    <span className="w-1 h-5 bg-[rgb(var(--accent-rgb))] rounded-full" />
                                    Videos
                                </h2>
                                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                                    <AnimatePresence>
                                        {videosPosts.map((post) => (
                                            <VideoCard
                                                key={post.id}
                                                post={post}
                                                onLike={handleLike}
                                                isLiked={likedPosts.includes(post.id)}
                                                onFavorite={handleFavorite}
                                                isFavorited={favoritedPosts.includes(post.id)}
                                                onRepost={openRepostDialog}
                                            />
                                        ))}
                                    </AnimatePresence>
                                </div>
                            </section>
                        )}

                        {/* Pinterest-style Image Grid */}
                        {imagePosts.length > 0 && (
                            <section>
                                <h2 className="text-lg font-semibold text-stone-800 mb-4 flex items-center gap-2">
                                    <span className="w-1 h-5 bg-[rgb(var(--accent-rgb))] rounded-full" />
                                    Pins
                                </h2>
                                <div className="columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-4">
                                    {imagePosts.map((post, index) => (
                                        <ImageCard
                                            key={post.id}
                                            post={post}
                                            index={index}
                                            onLike={handleLike}
                                            isLiked={likedPosts.includes(post.id)}
                                            onFavorite={handleFavorite}
                                            isFavorited={favoritedPosts.includes(post.id)}
                                            onRepost={openRepostDialog}
                                        />
                                    ))}
                                </div>
                            </section>
                        )}

                        {posts.length === 0 && (
                            <div className="flex flex-col items-center justify-center py-20 text-center">
                                <div className="w-20 h-20 rounded-full bg-stone-100 flex items-center justify-center mb-4">
                                    <Sparkles className="w-8 h-8 text-stone-400" />
                                </div>
                                <h3 className="text-lg font-medium text-stone-800 mb-2">No content yet</h3>
                                <p className="text-stone-500 max-w-sm">
                                    Be the first to share something amazing!
                                </p>
                            </div>
                        )}
                    </>
                    )}
                    </div>

                    <RepostDialog
                    open={repostDialogOpen}
                    onClose={() => {
                    setRepostDialogOpen(false);
                    setSelectedPostForRepost(null);
                    }}
                    post={selectedPostForRepost}
                    onRepost={handleRepost}
                    />
                    </div>
                    );
                    }