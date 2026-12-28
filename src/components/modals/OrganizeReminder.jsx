import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, X, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';

export default function OrganizeReminder({ show, onClose, task }) {
    return (
        <AnimatePresence>
            {show && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
                    onClick={onClose}
                >
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.9, opacity: 0 }}
                        onClick={(e) => e.stopPropagation()}
                        className="bg-white border border-stone-200 rounded-2xl p-8 max-w-md w-full"
                    >
                        <button
                            onClick={onClose}
                            className="absolute top-4 right-4 p-2 hover:bg-stone-100 rounded-full transition-colors"
                        >
                            <X className="w-5 h-5 text-stone-500" />
                        </button>

                        <div className="text-center mb-6">
                            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[rgb(var(--accent-rgb))] to-[rgb(var(--accent-rgb))] flex items-center justify-center mx-auto mb-4">
                                <CheckCircle2 className="w-8 h-8 text-white" />
                            </div>
                            <h2 className="text-2xl font-bold text-stone-800 mb-2">Time to Get Organized!</h2>
                            <p className="text-stone-500">
                                You've watched enough videos. Let's check what needs to get done.
                            </p>
                        </div>

                        {task ? (
                            <div className="bg-stone-100 rounded-xl p-4 mb-6 border border-stone-300">
                                <p className="text-xs text-stone-500 mb-2">Most pressing task:</p>
                                <h3 className="text-stone-800 font-medium mb-1">{task.title}</h3>
                                {task.description && (
                                    <p className="text-sm text-stone-500 line-clamp-2">{task.description}</p>
                                )}
                                <div className="flex items-center gap-2 mt-3">
                                    <span className={`text-xs px-2 py-1 rounded-lg ${
                                        task.priority === 'urgent' ? 'bg-red-600/20 text-red-600' :
                                        task.priority === 'high' ? 'bg-orange-500/20 text-orange-600' :
                                        task.priority === 'medium' ? 'bg-amber-500/20 text-amber-600' :
                                        'bg-[rgb(var(--accent-rgb)/0.2)] text-[rgb(var(--accent-rgb))]'
                                    }`}>
                                        {task.priority}
                                    </span>
                                </div>
                            </div>
                        ) : (
                            <div className="bg-stone-100 rounded-xl p-4 mb-6 border border-stone-300 text-center">
                                <p className="text-stone-500">No tasks yet. Create one to stay organized!</p>
                            </div>
                        )}

                        <div className="flex gap-3">
                            <Button
                                onClick={onClose}
                                variant="outline"
                                className="flex-1 border-stone-300 hover:bg-stone-100"
                            >
                                Later
                            </Button>
                            <Link to={createPageUrl('Tasks')} className="flex-1">
                                <Button className="w-full bg-[rgb(var(--accent-rgb))] hover:bg-[rgb(var(--accent-dark-rgb))]">
                                    View Tasks
                                    <ArrowRight className="w-4 h-4 ml-2" />
                                </Button>
                            </Link>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}