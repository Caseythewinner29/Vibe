import React from 'react';
import { motion } from 'framer-motion';

const categories = [
    { id: 'all', label: 'All', emoji: '✨' },
    { id: 'lifestyle', label: 'Lifestyle', emoji: '🌿' },
    { id: 'tech', label: 'Tech', emoji: '💻' },
    { id: 'travel', label: 'Travel', emoji: '✈️' },
    { id: 'food', label: 'Food', emoji: '🍜' },
    { id: 'fashion', label: 'Fashion', emoji: '👗' },
    { id: 'music', label: 'Music', emoji: '🎵' },
    { id: 'art', label: 'Art', emoji: '🎨' },
    { id: 'sports', label: 'Sports', emoji: '⚽' },
    { id: 'gaming', label: 'Gaming', emoji: '🎮' },
    { id: 'education', label: 'Education', emoji: '📚' },
    { id: 'comedy', label: 'Comedy', emoji: '😂' },
];

export default function CategoryPills({ selected, onSelect }) {
    return (
        <div className="overflow-x-auto scrollbar-none py-2">
            <div className="flex gap-2 px-4">
                {categories.map((category) => (
                    <motion.button
                        key={category.id}
                        onClick={() => onSelect(category.id)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-full whitespace-nowrap text-sm font-medium transition-all duration-300 ${
                            selected === category.id
                                ? 'bg-[rgb(var(--accent-rgb))] text-white shadow-lg'
                                : 'bg-stone-100 text-stone-500 hover:bg-stone-100 hover:text-stone-800'
                        }`}
                        whileTap={{ scale: 0.95 }}
                    >
                        <span>{category.emoji}</span>
                        <span>{category.label}</span>
                    </motion.button>
                ))}
            </div>
        </div>
    );
}