import React, { useState, useEffect, useRef } from 'react';
import { localClient } from '@/api/localClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    ArrowLeft, Heart, MessageCircle, Share2, Bookmark, 
    MoreHorizontal, Play, Pause, Volume2, VolumeX,
    Send, X, ChevronUp
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import OrganizeReminder from '../components/modals/OrganizeReminder';

export default function Watch() {
    const navigate = useNavigate();
    const urlParams = new URLSearchParams(window.location.search);
    const postId = urlParams.get('id');
    const queryClient = useQueryClient();

    const [user, setUser] = useState(null);
    const [isPlaying, setIsPlaying] = useState(true);
    const [isMuted, setIsMuted] = useState(false);
    const [showComments, setShowComments] = useState(false);
    const [commentText, setCommentText] = useState('');
    const [isLiked, setIsLiked] = useState(false);
    const [isSaved, setIsSaved] = useState(false);
    const [showReminder, setShowReminder] = useState(false);
    const [allPosts, setAllPosts] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    
    const videoRef = useRef(null);
    const containerRef = useRef(null);

    useEffect(() => {
        const loadUser = async () => {
            try {
                const userData = await localClient.auth.me();
                setUser(userData);
                
                // Track video watch and check limit
                const today = new Date().toISOString().split('T')[0];
                const lastWatch = userData.last_watch_date?.split('T')?.[0];
                const watchedToday = lastWatch === today ? (userData.videos_watched_today || 0) : 0;
                const newCount = watchedToday + 1;
                
                await localClient.auth.updateMe({
                    videos_watched_today: newCount,
                    last_watch_date: new Date().toISOString()
                });
                
                // Check if limit reached
                const limit = userData.video_watch_limit || 10;
                if (newCount >= limit) {
                    // Reset counter and show reminder
                    await localClient.auth.updateMe({ videos_watched_today: 0 });
                    setShowReminder(true);
                }
            } catch (e) {}
        };
        loadUser();
    }, []);

    // Fetch all posts for scrolling
    const { data: posts = [], isLoading: postsLoading } = useQuery({
        queryKey: ['all-posts-watch'],
        queryFn: async () => {
            return localClient.entities.Post.filter({ type: { $ne: 'story' } }, '-created_date', 50);
        }
    });

    useEffect(() => {
        if (posts.length > 0) {
            setAllPosts(posts);
            const idx = posts.findIndex(p => p.id === postId);
            if (idx !== -1) setCurrentIndex(idx);
        }
    }, [posts, postId]);

    const currentPost = allPosts[currentIndex];

    useEffect(() => {
        if (currentPost) {
            // Increment views
            localClient.entities.Post.update(currentPost.id, { 
                views: (currentPost.views || 0) + 1 
            });
        }
    }, [currentPost]);

    const { data: comments = [] } = useQuery({
        queryKey: ['comments', currentPost?.id],
        queryFn: () => localClient.entities.Comment.filter({ post_id: currentPost.id }, '-created_date', 50),
        enabled: !!currentPost?.id
    });

    const { data: userLike } = useQuery({
        queryKey: ['userLike', currentPost?.id, user?.email],
        queryFn: async () => {
            if (!user?.email) return null;
            const likes = await localClient.entities.Like.filter({ 
                post_id: currentPost.id, 
                user_email: user.email 
            });
            return likes[0] || null;
        },
        enabled: !!currentPost?.id && !!user?.email
    });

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

    useEffect(() => {
        setIsLiked(!!userLike);
    }, [userLike]);

    // Handle scroll navigation
    useEffect(() => {
        const handleWheel = (e) => {
            if (showComments) return;
            e.preventDefault();
            
            if (e.deltaY > 0 && currentIndex < allPosts.length - 1) {
                // Scroll down - next post
                setCurrentIndex(currentIndex + 1);
                const nextPost = allPosts[currentIndex + 1];
                window.history.replaceState(null, '', `?id=${nextPost.id}`);
            } else if (e.deltaY < 0 && currentIndex > 0) {
                // Scroll up - previous post
                setCurrentIndex(currentIndex - 1);
                const prevPost = allPosts[currentIndex - 1];
                window.history.replaceState(null, '', `?id=${prevPost.id}`);
            }
        };

        const container = containerRef.current;
        if (container) {
            container.addEventListener('wheel', handleWheel, { passive: false });
            return () => container.removeEventListener('wheel', handleWheel);
        }
    }, [currentIndex, allPosts, showComments]);

    const likeMutation = useMutation({
        mutationFn: async () => {
            if (!user || !currentPost) return;
            if (isLiked && userLike) {
                await localClient.entities.Like.delete(userLike.id);
                await localClient.entities.Post.update(currentPost.id, { 
                    likes: Math.max(0, (currentPost?.likes || 0) - 1) 
                });
            } else {
                await localClient.entities.Like.create({ post_id: currentPost.id, user_email: user.email });
                await localClient.entities.Post.update(currentPost.id, { 
                    likes: (currentPost?.likes || 0) + 1 
                });
            }
        },
        onSuccess: () => {
            setIsLiked(!isLiked);
            queryClient.invalidateQueries(['all-posts-watch']);
            queryClient.invalidateQueries(['userLike', currentPost?.id, user?.email]);
        }
    });

    const commentMutation = useMutation({
        mutationFn: async () => {
            if (!commentText.trim() || !user || !currentPost) return;
            await localClient.entities.Comment.create({
                post_id: currentPost.id,
                content: commentText,
                author_name: user.full_name || user.email?.split('@')[0],
                author_avatar: user.avatar
            });
        },
        onSuccess: () => {
            setCommentText('');
            queryClient.invalidateQueries(['comments', currentPost?.id]);
        }
    });

    const formatNumber = (num) => {
        if (!num) return '0';
        if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
        if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
        return num.toString();
    };

    const togglePlayPause = () => {
        if (videoRef.current) {
            if (isPlaying) {
                videoRef.current.pause();
            } else {
                videoRef.current.play();
            }
            setIsPlaying(!isPlaying);
        }
    };

    if (postsLoading || !currentPost) {
        return (
            <div className="min-h-screen bg-black flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-[rgb(var(--accent-rgb))] border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div ref={containerRef} className="fixed inset-0 bg-black z-50">
            {/* Media Container */}
            <div className="absolute inset-0 flex items-center justify-center">
                {currentPost.type === 'video' && /^(data:video\/|.*\.(mp4|webm|mov)(\?|$))/i.test(currentPost.media_url || '') ? (
                    <video
                        key={currentPost.id}
                        ref={videoRef}
                        src={currentPost.media_url}
                        className="w-full h-full object-contain"
                        autoPlay
                        loop
                        muted={isMuted}
                        playsInline
                        controls={false}
                        preload="auto"
                        onClick={togglePlayPause}
                        onError={(e) => console.error('Video error:', e)}
                    />
                ) : (
                    <img
                        key={currentPost.id}
                        src={currentPost.thumbnail_url || currentPost.media_url || ''}
                        alt={currentPost.title || 'Content'}
                        className="w-full h-full object-contain"
                    />
                )}
            </div>

            {/* Gradient Overlays */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-black/60 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 h-48 bg-gradient-to-t from-black/80 to-transparent" />
            </div>

            {/* Top Bar */}
            <div className="absolute top-0 left-0 right-0 p-4 flex items-center justify-between z-10">
                <button
                    onClick={() => navigate(-1)}
                    className="p-2 bg-black/30 backdrop-blur-sm rounded-full hover:bg-black/50 transition-colors"
                >
                    <ArrowLeft className="w-5 h-5 text-white" />
                </button>
                
                <button className="p-2 bg-black/30 backdrop-blur-sm rounded-full hover:bg-black/50 transition-colors">
                    <MoreHorizontal className="w-5 h-5 text-white" />
                </button>
            </div>

            {/* Play/Pause Overlay */}
            {currentPost.type === 'video' && (
                <button
                    onClick={togglePlayPause}
                    className="absolute inset-0 flex items-center justify-center z-5"
                >
                    <AnimatePresence>
                        {!isPlaying && (
                            <motion.div
                                initial={{ scale: 0, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0, opacity: 0 }}
                                className="w-20 h-20 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center"
                            >
                                <Play className="w-8 h-8 text-white fill-white ml-1" />
                            </motion.div>
                        )}
                    </AnimatePresence>
                </button>
            )}

            {/* Right Actions */}
            <div className="absolute right-4 bottom-32 flex flex-col gap-6 z-10">
                <motion.button
                    onClick={() => likeMutation.mutate()}
                    className="flex flex-col items-center gap-1"
                    whileTap={{ scale: 0.9 }}
                >
                    <div className={`p-3 rounded-full backdrop-blur-sm transition-colors ${
                        isLiked ? 'bg-red-500' : 'bg-black/30 hover:bg-black/50'
                    }`}>
                        <Heart className={`w-6 h-6 text-white ${isLiked ? 'fill-current' : ''}`} />
                    </div>
                    <span className="text-xs text-white font-medium">{formatNumber(currentPost.likes)}</span>
                </motion.button>

                <motion.button
                    onClick={() => setShowComments(true)}
                    className="flex flex-col items-center gap-1"
                    whileTap={{ scale: 0.9 }}
                >
                    <div className="p-3 rounded-full bg-black/30 backdrop-blur-sm hover:bg-black/50 transition-colors">
                        <MessageCircle className="w-6 h-6 text-white" />
                    </div>
                    <span className="text-xs text-white font-medium">{comments.length}</span>
                </motion.button>

                <motion.button
                    onClick={() => setIsSaved(!isSaved)}
                    className="flex flex-col items-center gap-1"
                    whileTap={{ scale: 0.9 }}
                >
                    <div className={`p-3 rounded-full backdrop-blur-sm transition-colors ${
                        isSaved ? 'bg-[rgb(var(--accent-rgb))]' : 'bg-black/30 hover:bg-black/50'
                    }`}>
                        <Bookmark className={`w-6 h-6 text-white ${isSaved ? 'fill-current' : ''}`} />
                    </div>
                </motion.button>

                <motion.button
                    className="flex flex-col items-center gap-1"
                    whileTap={{ scale: 0.9 }}
                >
                    <div className="p-3 rounded-full bg-black/30 backdrop-blur-sm hover:bg-black/50 transition-colors">
                        <Share2 className="w-6 h-6 text-white" />
                    </div>
                </motion.button>

                {currentPost.type === 'video' && (
                    <motion.button
                        onClick={() => setIsMuted(!isMuted)}
                        className="flex flex-col items-center gap-1"
                        whileTap={{ scale: 0.9 }}
                    >
                        <div className="p-3 rounded-full bg-black/30 backdrop-blur-sm hover:bg-black/50 transition-colors">
                            {isMuted ? (
                                <VolumeX className="w-6 h-6 text-white" />
                            ) : (
                                <Volume2 className="w-6 h-6 text-white" />
                            )}
                        </div>
                    </motion.button>
                )}
            </div>

            {/* Bottom Info */}
            <div className="absolute bottom-0 left-0 right-20 p-4 z-10">
                <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[rgb(var(--accent-rgb))] to-[rgb(var(--accent-rgb))] flex items-center justify-center text-sm font-bold text-white">
                        {currentPost.author_name?.[0]?.toUpperCase() || currentPost.created_by?.[0]?.toUpperCase() || 'A'}
                    </div>
                    <div>
                        <p className="font-semibold text-white">
                            {currentPost.author_name || currentPost.created_by?.split('@')?.[0] || 'Anonymous'}
                        </p>
                        <p className="text-xs text-zinc-400">
                            {formatNumber(currentPost.views || 0)} views
                        </p>
                    </div>
                </div>
                <h2 className="text-white font-medium mb-1">{currentPost.title || 'Untitled'}</h2>
                {currentPost.description && (
                    <p className="text-sm text-zinc-300 line-clamp-2">{currentPost.description}</p>
                )}
            </div>

            {/* Comments Sheet */}
            <AnimatePresence>
                {showComments && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-black/50 z-20"
                            onClick={() => setShowComments(false)}
                        />
                        <motion.div
                            initial={{ y: '100%' }}
                            animate={{ y: 0 }}
                            exit={{ y: '100%' }}
                            transition={{ type: 'spring', damping: 25 }}
                            className="absolute bottom-0 left-0 right-0 bg-zinc-900 rounded-t-3xl z-30 max-h-[70vh] flex flex-col"
                        >
                            <div className="p-4 border-b border-zinc-800 flex items-center justify-between">
                                <h3 className="font-semibold text-white">Comments ({comments.length})</h3>
                                <button onClick={() => setShowComments(false)}>
                                    <X className="w-5 h-5 text-zinc-400" />
                                </button>
                            </div>

                            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                                {comments.length === 0 ? (
                                    <p className="text-center text-zinc-500 py-8">No comments yet. Be the first!</p>
                                ) : (
                                    comments.map((comment) => {
                                        if (!comment || !comment.content) return null;
                                        return (
                                            <div key={comment.id} className="flex gap-3">
                                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[rgb(var(--accent-rgb))] to-[rgb(var(--accent-rgb))] flex items-center justify-center text-xs font-bold flex-shrink-0 text-white">
                                                    {comment.author_name?.[0]?.toUpperCase() || 'A'}
                                                </div>
                                                <div>
                                                    <p className="text-sm">
                                                        <span className="font-medium text-white">{comment.author_name || 'Anonymous'}</span>
                                                        <span className="text-zinc-300 ml-2">{comment.content}</span>
                                                    </p>
                                                    <p className="text-xs text-zinc-500 mt-1">
                                                        {comment.created_date ? format(new Date(comment.created_date), 'MMM d') : ''}
                                                    </p>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </div>

                            <div className="p-4 border-t border-zinc-800 flex gap-3">
                                <Input
                                    value={commentText}
                                    onChange={(e) => setCommentText(e.target.value)}
                                    placeholder="Add a comment..."
                                    className="flex-1 bg-zinc-800 border-0 rounded-full text-white"
                                    onKeyDown={(e) => e.key === 'Enter' && commentMutation.mutate()}
                                />
                                <Button
                                    onClick={() => commentMutation.mutate()}
                                    disabled={!commentText.trim() || commentMutation.isLoading}
                                    size="icon"
                                    className="rounded-full bg-[rgb(var(--accent-rgb))] hover:bg-[rgb(var(--accent-dark-rgb))]"
                                >
                                    <Send className="w-4 h-4" />
                                </Button>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            {/* Organization Reminder */}
            <OrganizeReminder 
                show={showReminder} 
                onClose={() => setShowReminder(false)} 
                task={urgentTask}
            />
        </div>
    );
}