import React, { useState, useEffect, useRef } from 'react';
import { localClient } from '@/api/localClient';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, Volume2, VolumeX, Pause, Play } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';

export default function Stories() {
    const navigate = useNavigate();
    const urlParams = new URLSearchParams(window.location.search);
    const authorEmail = urlParams.get('author');

    const [currentIndex, setCurrentIndex] = useState(0);
    const [progress, setProgress] = useState(0);
    const [isPaused, setIsPaused] = useState(false);
    const [isMuted, setIsMuted] = useState(true);
    
    const videoRef = useRef(null);
    const progressInterval = useRef(null);

    const { data: stories = [] } = useQuery({
        queryKey: ['authorStories', authorEmail],
        queryFn: async () => {
            const now = new Date().toISOString();
            const allStories = await localClient.entities.Post.filter({ 
                type: 'story',
                created_by: authorEmail 
            }, '-created_date', 20);
            return allStories.filter(s => !s.expires_at || new Date(s.expires_at) > new Date());
        },
        enabled: !!authorEmail
    });

    const currentStory = stories[currentIndex];
    const storyDuration = currentStory?.type === 'video' ? (currentStory.duration || 15) * 1000 : 5000;

    useEffect(() => {
        if (isPaused || !currentStory) return;

        const startTime = Date.now();
        progressInterval.current = setInterval(() => {
            const elapsed = Date.now() - startTime;
            const newProgress = Math.min((elapsed / storyDuration) * 100, 100);
            setProgress(newProgress);

            if (newProgress >= 100) {
                goToNext();
            }
        }, 50);

        return () => {
            if (progressInterval.current) {
                clearInterval(progressInterval.current);
            }
        };
    }, [currentIndex, isPaused, currentStory]);

    const goToNext = () => {
        if (currentIndex < stories.length - 1) {
            setCurrentIndex(currentIndex + 1);
            setProgress(0);
        } else {
            navigate(-1);
        }
    };

    const goToPrev = () => {
        if (currentIndex > 0) {
            setCurrentIndex(currentIndex - 1);
            setProgress(0);
        }
    };

    const handleTouchStart = (e) => {
        const x = e.touches[0].clientX;
        const width = window.innerWidth;
        if (x < width / 3) {
            goToPrev();
        } else if (x > (width * 2) / 3) {
            goToNext();
        } else {
            setIsPaused(!isPaused);
        }
    };

    if (!currentStory) {
        return (
            <div className="fixed inset-0 bg-black flex items-center justify-center z-50">
                <p className="text-white">No stories available</p>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 bg-black z-50" onTouchStart={handleTouchStart}>
            {/* Progress Bars */}
            <div className="absolute top-4 left-4 right-4 flex gap-1 z-20">
                {stories.map((_, index) => (
                    <div key={index} className="flex-1 h-0.5 bg-white/30 rounded-full overflow-hidden">
                        <motion.div
                            className="h-full bg-white"
                            style={{
                                width: index < currentIndex ? '100%' : index === currentIndex ? `${progress}%` : '0%'
                            }}
                        />
                    </div>
                ))}
            </div>

            {/* Header */}
            <div className="absolute top-8 left-4 right-4 flex items-center justify-between z-20">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[rgb(var(--accent-rgb))] to-[rgb(var(--accent-rgb))] flex items-center justify-center text-sm font-bold text-white">
                        {currentStory.author_name?.[0] || currentStory.created_by?.[0]?.toUpperCase()}
                    </div>
                    <div>
                        <p className="font-semibold text-white text-sm">
                            {currentStory.author_name || currentStory.created_by?.split('@')[0]}
                        </p>
                        <p className="text-xs text-zinc-400">
                            {format(new Date(currentStory.created_date), 'h:mm a')}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setIsPaused(!isPaused)}
                        className="p-2 bg-black/30 backdrop-blur-sm rounded-full"
                    >
                        {isPaused ? (
                            <Play className="w-4 h-4 text-white fill-white" />
                        ) : (
                            <Pause className="w-4 h-4 text-white" />
                        )}
                    </button>
                    <button
                        onClick={() => setIsMuted(!isMuted)}
                        className="p-2 bg-black/30 backdrop-blur-sm rounded-full"
                    >
                        {isMuted ? (
                            <VolumeX className="w-4 h-4 text-white" />
                        ) : (
                            <Volume2 className="w-4 h-4 text-white" />
                        )}
                    </button>
                    <button
                        onClick={() => navigate(-1)}
                        className="p-2 bg-black/30 backdrop-blur-sm rounded-full"
                    >
                        <X className="w-4 h-4 text-white" />
                    </button>
                </div>
            </div>

            {/* Content */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={currentStory.id}
                    initial={{ opacity: 0, scale: 1.1 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="absolute inset-0 flex items-center justify-center"
                >
                    {currentStory.type === 'video' && /^(data:video\/|.*\.(mp4|webm|mov)(\?|$))/i.test(currentStory.media_url || '') ? (
                        <video
                            ref={videoRef}
                            src={currentStory.media_url}
                            className="w-full h-full object-cover"
                            autoPlay
                            muted={isMuted}
                            playsInline
                        />
                    ) : (
                        <img
                            src={currentStory.media_url || ''}
                            alt=""
                            className="w-full h-full object-cover"
                        />
                    )}
                </motion.div>
            </AnimatePresence>

            {/* Navigation Areas */}
            <button
                onClick={goToPrev}
                className="absolute left-0 top-20 bottom-20 w-1/3 z-10"
            />
            <button
                onClick={goToNext}
                className="absolute right-0 top-20 bottom-20 w-1/3 z-10"
            />

            {/* Navigation Arrows (Desktop) */}
            <div className="hidden md:block">
                {currentIndex > 0 && (
                    <button
                        onClick={goToPrev}
                        className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-black/30 backdrop-blur-sm rounded-full hover:bg-black/50 z-20"
                    >
                        <ChevronLeft className="w-6 h-6 text-white" />
                    </button>
                )}
                {currentIndex < stories.length - 1 && (
                    <button
                        onClick={goToNext}
                        className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-black/30 backdrop-blur-sm rounded-full hover:bg-black/50 z-20"
                    >
                        <ChevronRight className="w-6 h-6 text-white" />
                    </button>
                )}
            </div>

            {/* Title */}
            {currentStory.title && (
                <div className="absolute bottom-20 left-4 right-4 z-10">
                    <p className="text-white text-lg font-medium text-center">
                        {currentStory.title}
                    </p>
                </div>
            )}
        </div>
    );
}