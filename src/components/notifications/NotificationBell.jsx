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
                className="relative p-2 hover:bg-stone-100 rounded-xl text-stone-500 hover:text-stone-800"
            >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-600 rounded-full text-xs text-white flex items-center justify-center">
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
                            className="absolute top-0 left-full ml-4 w-80 bg-white border border-stone-200 rounded-xl shadow-xl z-50 max-h-96 overflow-y-auto"
                        >
                            <div className="p-3 border-b border-stone-200">
                                <h3 className="font-semibold text-stone-800">Notifications</h3>
                            </div>
                            {notifications.length === 0 ? (
                                <p className="p-4 text-center text-stone-500 text-sm">No notifications</p>
                            ) : (
                                notifications.map((notif) => (
                                    <button
                                        key={notif.id}
                                        onClick={() => handleClick(notif)}
                                        className={`w-full p-3 border-b border-stone-200 hover:bg-stone-100 transition-colors text-left ${
                                            !notif.read ? 'bg-[rgb(var(--accent-rgb)/0.1)]' : ''
                                        }`}
                                    >
                                        <p className="text-sm font-medium text-stone-800">{notif.title}</p>
                                        <p className="text-xs text-stone-500 mt-1">{notif.content}</p>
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