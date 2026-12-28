import React from 'react';
import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';

export default function StoriesBar({ stories, currentUser }) {
    // Group stories by author
    const storyGroups = stories.reduce((acc, story) => {
        const key = story.created_by;
        if (!acc[key]) {
            acc[key] = {
                author: story.author_name || story.created_by?.split('@')[0],
                avatar: story.author_avatar,
                stories: []
            };
        }
        acc[key].stories.push(story);
        return acc;
    }, {});

    const groupsArray = Object.entries(storyGroups);

    return (
        <div className="py-4 px-4 overflow-x-auto scrollbar-none">
            <div className="flex gap-4">
                {/* Add Story */}
                <Link to={createPageUrl('Create') + '?type=story'}>
                    <motion.div 
                        className="flex flex-col items-center gap-2 cursor-pointer"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                    >
                        <div className="relative">
                            <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-stone-100 flex items-center justify-center border-2 border-dashed border-stone-300">
                                <Plus className="w-6 h-6 text-stone-500" />
                            </div>
                        </div>
                        <span className="text-xs text-stone-500 font-medium">Add</span>
                    </motion.div>
                </Link>

                {/* Story Groups */}
                {groupsArray.map(([email, group], index) => (
                    <Link 
                        key={email} 
                        to={createPageUrl('Stories') + `?author=${encodeURIComponent(email)}`}
                    >
                        <motion.div 
                            className="flex flex-col items-center gap-2 cursor-pointer"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.05 }}
                        >
                            <div className="relative">
                                <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-gradient-to-br from-[rgb(var(--accent-rgb))] via-[rgb(var(--accent-rgb))] to-[rgb(var(--accent-rgb))] p-[2px]">
                                    <div className="w-full h-full rounded-2xl overflow-hidden bg-white p-[2px]">
                                        {group.stories?.[0]?.thumbnail_url || group.stories?.[0]?.media_url ? (
                                            <img 
                                                src={group.stories[0].thumbnail_url || group.stories[0].media_url}
                                                alt={group.author || 'Story'}
                                                className="w-full h-full object-cover rounded-xl"
                                            />
                                        ) : (
                                            <div className="w-full h-full rounded-xl bg-gradient-to-br from-[rgb(var(--accent-dark-rgb))] to-[rgb(var(--accent-dark-rgb))] flex items-center justify-center text-lg font-bold text-white">
                                                {group.author?.[0]?.toUpperCase() || 'A'}
                                            </div>
                                        )}
                                    </div>
                                </div>
                                {group.stories.length > 1 && (
                                    <div className="absolute -bottom-1 -right-1 bg-[rgb(var(--accent-rgb))] text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center">
                                        {group.stories.length}
                                    </div>
                                )}
                            </div>
                            <span className="text-xs text-stone-700 font-medium truncate w-16 md:w-20 text-center">
                                {group.author}
                            </span>
                        </motion.div>
                    </Link>
                ))}
            </div>
        </div>
    );
}