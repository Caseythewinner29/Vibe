import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart, Bookmark, ExternalLink, Repeat2, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';

export default function ImageCard({ post, onLike, isLiked, onSave, onRepost, onFavorite, isFavorited, index }) {
    const [imageLoaded, setImageLoaded] = useState(false);

    const formatNumber = (num) => {
        if (!num) return '0';
        if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
        if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
        return num.toString();
    };

    // Random aspect ratios for masonry effect
    const aspectRatios = ['aspect-[3/4]', 'aspect-square', 'aspect-[4/5]', 'aspect-[3/5]'];
    const aspectRatio = aspectRatios[index % aspectRatios.length];

    return (
        <motion.div
            className="group relative rounded-2xl overflow-hidden bg-white cursor-pointer break-inside-avoid mb-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05, duration: 0.3 }}
            whileHover={{ y: -2 }}
        >
            <Link to={createPageUrl('Watch') + `?id=${post.id}`}>
                <div className={`relative ${aspectRatio} overflow-hidden`}>
                    {/* Shimmer Loading */}
                    {!imageLoaded && (
                        <div className="absolute inset-0 shimmer" />
                    )}
                    
                    {/* Image */}
                    <img
                        src={post.thumbnail_url || post.media_url || ''}
                        alt={post.title || 'Image'}
                        className={`w-full h-full object-cover transition-all duration-500 group-hover:scale-105 ${
                            imageLoaded ? 'opacity-100' : 'opacity-0'
                        }`}
                        onLoad={() => setImageLoaded(true)}
                        onError={() => setImageLoaded(true)}
                    />

                    {/* Hover Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                    {/* Quick Actions */}
                    <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <motion.button
                            whileTap={{ scale: 0.9 }}
                            onClick={(e) => {
                                e.preventDefault();
                                onLike?.(post);
                            }}
                            className={`p-2.5 rounded-full backdrop-blur-md transition-colors ${
                                isLiked ? 'bg-red-600 text-white' : 'bg-black/40 text-white hover:bg-black/60'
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
                            className={`p-2.5 rounded-full backdrop-blur-md transition-colors ${
                                isFavorited ? 'bg-amber-500 text-white' : 'bg-black/40 text-white hover:bg-black/60'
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
                            className="p-2.5 rounded-full bg-black/40 backdrop-blur-md text-white hover:bg-black/60 transition-colors"
                        >
                            <Repeat2 className="w-4 h-4" />
                        </motion.button>
                        <motion.button
                            whileTap={{ scale: 0.9 }}
                            onClick={(e) => {
                                e.preventDefault();
                                onSave?.(post);
                            }}
                            className="p-2.5 rounded-full bg-black/40 backdrop-blur-md text-white hover:bg-black/60 transition-colors"
                        >
                            <Bookmark className="w-4 h-4" />
                        </motion.button>
                    </div>

                    {/* Bottom Info */}
                    <div className="absolute bottom-0 left-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <h3 className="text-stone-800 font-medium text-sm line-clamp-2">
                            {post.title}
                        </h3>
                    </div>
                </div>
            </Link>

            {/* Author Bar */}
            <div className="p-3 flex items-center justify-between">
                <div className="flex items-center gap-2.5 min-w-0">
                    {post.author_avatar ? (
                        <img 
                            src={post.author_avatar} 
                            alt={post.author_name || 'Author'}
                            className="w-7 h-7 rounded-full object-cover"
                        />
                    ) : (
                        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[rgb(var(--accent-rgb))] to-[rgb(var(--accent-rgb))] flex items-center justify-center text-[10px] font-bold text-white">
                            {post.author_name?.[0]?.toUpperCase() || post.created_by?.[0]?.toUpperCase() || 'A'}
                        </div>
                    )}
                    <span className="text-xs text-stone-500 truncate">
                        {post.author_name || post.created_by?.split('@')?.[0] || 'Anonymous'}
                    </span>
                </div>
                <div className="flex items-center gap-1.5">
                    <Heart className="w-3 h-3 text-stone-500" />
                    <span className="text-xs text-stone-500">{formatNumber(post.likes)}</span>
                </div>
            </div>
        </motion.div>
    );
}