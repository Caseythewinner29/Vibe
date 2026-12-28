import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Play, Heart, MessageCircle, Share2, Bookmark, Eye, Volume2, VolumeX, Repeat2, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';

export default function VideoCard({ post, onLike, isLiked, onSave, onRepost, onFavorite, isFavorited }) {
    const [isHovered, setIsHovered] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isMuted, setIsMuted] = useState(true);
    const videoRef = useRef(null);

    useEffect(() => {
        if (videoRef.current) {
            if (isHovered) {
                videoRef.current.play().catch(() => {});
                setIsPlaying(true);
            } else {
                videoRef.current.pause();
                videoRef.current.currentTime = 0;
                setIsPlaying(false);
            }
        }
    }, [isHovered]);

    const formatNumber = (num) => {
        if (!num) return '0';
        if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
        if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
        return num.toString();
    };

    const formatDuration = (seconds) => {
        if (!seconds) return '';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <motion.div
            className="group relative rounded-2xl overflow-hidden bg-white cursor-pointer"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -4 }}
            transition={{ duration: 0.3 }}
        >
            <Link to={createPageUrl('Watch') + `?id=${post.id}`}>
                <div className="aspect-[9/16] relative overflow-hidden">
                    {/* Thumbnail */}
                    <img
                        src={post.thumbnail_url || post.media_url || ''}
                        alt={post.title || 'Video'}
                        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
                            isPlaying ? 'opacity-0' : 'opacity-100'
                        }`}
                    />
                    
                    {/* Video Preview */}
                    {post.type === 'video' && /^(data:video\/|.*\.(mp4|webm|mov)(\?|$))/i.test(post.media_url || '') && (
                        <video
                            ref={videoRef}
                            src={post.media_url}
                            muted={isMuted}
                            loop
                            playsInline
                            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
                                isPlaying ? 'opacity-100' : 'opacity-0'
                            }`}
                        />
                    )}

                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                    {/* Duration Badge */}
                    {post.duration && (
                        <div className="absolute top-3 right-3 px-2 py-1 bg-black/60 backdrop-blur-sm rounded-lg text-xs font-medium">
                            {formatDuration(post.duration)}
                        </div>
                    )}

                    {/* Play Icon */}
                    {!isPlaying && (
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 transform group-hover:scale-100 scale-75">
                                <Play className="w-6 h-6 text-white fill-white ml-1" />
                            </div>
                        </div>
                    )}

                    {/* Mute Toggle */}
                    {isPlaying && (
                        <button
                            onClick={(e) => {
                                e.preventDefault();
                                setIsMuted(!isMuted);
                            }}
                            className="absolute top-3 left-3 p-2 bg-black/60 backdrop-blur-sm rounded-full"
                        >
                            {isMuted ? (
                                <VolumeX className="w-4 h-4 text-white" />
                            ) : (
                                <Volume2 className="w-4 h-4 text-white" />
                            )}
                        </button>
                    )}

                    {/* Bottom Info */}
                    <div className="absolute bottom-0 left-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <h3 className="text-white font-semibold text-sm line-clamp-2 mb-2">
                            {post.title}
                        </h3>
                        <div className="flex items-center gap-3">
                            <div className="flex items-center gap-1.5">
                                <Eye className="w-3.5 h-3.5 text-stone-500" />
                                <span className="text-xs text-stone-500">{formatNumber(post.views)}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <Heart className="w-3.5 h-3.5 text-stone-500" />
                                <span className="text-xs text-stone-500">{formatNumber(post.likes)}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </Link>

            {/* Quick Actions */}
            <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={(e) => {
                        e.preventDefault();
                        onLike?.(post);
                    }}
                    className={`p-2 rounded-full backdrop-blur-sm transition-colors ${
                        isLiked ? 'bg-red-600 text-white' : 'bg-black/60 text-white hover:bg-black/80'
                    }`}
                >
                    <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
                </motion.button>
                <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={(e) => {
                        e.preventDefault();
                        onFavorite?.(post);
                    }}
                    className={`p-2 rounded-full backdrop-blur-sm transition-colors ${
                        isFavorited ? 'bg-amber-500 text-white' : 'bg-black/60 text-white hover:bg-black/80'
                    }`}
                >
                    <Star className={`w-4 h-4 ${isFavorited ? 'fill-current' : ''}`} />
                </motion.button>
                <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={(e) => {
                        e.preventDefault();
                        onRepost?.(post);
                    }}
                    className="p-2 rounded-full bg-black/60 backdrop-blur-sm text-white hover:bg-black/80 transition-colors"
                >
                    <Repeat2 className="w-4 h-4" />
                </motion.button>
                <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={(e) => {
                        e.preventDefault();
                        onSave?.(post);
                    }}
                    className="p-2 rounded-full bg-black/60 backdrop-blur-sm text-white hover:bg-black/80 transition-colors"
                >
                    <Bookmark className="w-4 h-4" />
                </motion.button>
            </div>

            {/* Author Info */}
            <div className="p-3 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[rgb(var(--accent-rgb))] to-[rgb(var(--accent-rgb))] flex items-center justify-center text-xs font-bold text-white">
                {post.author_name?.[0]?.toUpperCase() || post.created_by?.[0]?.toUpperCase() || 'A'}
            </div>
                <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-stone-800 truncate">
                        {post.author_name || post.created_by?.split('@')?.[0] || 'Anonymous'}
                    </p>
                    <p className="text-xs text-stone-500 truncate">{post.category || 'other'}</p>
                </div>
            </div>
        </motion.div>
    );
}