import React, { useState, useEffect } from 'react';
import { localClient } from '@/api/localClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Bell } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

export default function NotificationBell({ user }) {
    const [showDropdown, setShowDropdown] = useState(false);
    const queryClient = useQueryClient();
    const navigate = useNavigate();

    const { data: notifications = [] } = useQuery({
        queryKey: ['notifications', user?.email],
        queryFn: () => localClient.entities.Notification.filter({ user_email: user.email }, '-created_date', 20),
        enabled: !!user?.email,
        refetchInterval: 5000
    });

    const unreadCount = notifications.filter(n => !n.read).length;

    const markAsRead = useMutation({
        mutationFn: (notif) => localClient.entities.Notification.update(notif.id, { read: true }),
        onSuccess: () => queryClient.invalidateQueries(['notifications'])
    });

    const handleClick = (notif) => {
        markAsRead.mutate(notif);
        if (notif.action_url) {
            navigate(notif.action_url);
        }
        setShowDropdown(false);
    };

    return (
        <div className="relative">
            <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="relative p-2 hover:bg-zinc-800 rounded-xl text-zinc-400 hover:text-white"
            >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-xs text-white flex items-center justify-center">
                        {unreadCount}
                    </span>
                )}
            </button>

            <AnimatePresence>
                {showDropdown && (
                    <>
                        <div 
                            className="fixed inset-0 z-40" 
                            onClick={() => setShowDropdown(false)}
                        />
                        <motion.div
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -10 }}
                            className="absolute top-0 left-full ml-4 w-80 bg-zinc-900 border border-zinc-800 rounded-xl shadow-xl z-50 max-h-96 overflow-y-auto"
                        >
                            <div className="p-3 border-b border-zinc-800">
                                <h3 className="font-semibold text-white">Notifications</h3>
                            </div>
                            {notifications.length === 0 ? (
                                <p className="p-4 text-center text-zinc-500 text-sm">No notifications</p>
                            ) : (
                                notifications.map((notif) => (
                                    <button
                                        key={notif.id}
                                        onClick={() => handleClick(notif)}
                                        className={`w-full p-3 border-b border-zinc-800 hover:bg-zinc-800 transition-colors text-left ${
                                            !notif.read ? 'bg-violet-500/10' : ''
                                        }`}
                                    >
                                        <p className="text-sm font-medium text-white">{notif.title}</p>
                                        <p className="text-xs text-zinc-400 mt-1">{notif.content}</p>
                                    </button>
                                ))
                            )}
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
}