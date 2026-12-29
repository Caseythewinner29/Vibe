import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { createPageUrl } from './utils';
import { localClient } from '@/api/localClient';
import { Home, Search, PlusSquare, User, Play, CheckSquare, MessageCircle, LayoutGrid, Gamepad2 } from 'lucide-react';
import NotificationBell from './components/notifications/NotificationBell';
import { motion, AnimatePresence } from 'framer-motion';

export default function Layout({ children, currentPageName }) {
    const [user, setUser] = useState(null);
    const location = useLocation();
    
    useEffect(() => {
        const loadUser = async () => {
            try {
                const userData = await localClient.auth.me();
                setUser(userData);
                
                // Apply font style
                const body = document.body;
                body.classList.remove('font-serif', 'font-mono');
                if (userData?.font_style === 'serif') body.classList.add('font-serif');
                else if (userData?.font_style === 'mono') body.classList.add('font-mono');

                // Apply theme color
                const themeColors = {
                    violet: { primary: '139, 92, 246', secondary: '168, 139, 250' },
                    blue: { primary: '59, 130, 246', secondary: '96, 165, 250' },
                    green: { primary: '34, 197, 94', secondary: '74, 222, 128' },
                    orange: { primary: '249, 115, 22', secondary: '251, 146, 60' },
                    pink: { primary: '236, 72, 153', secondary: '244, 114, 182' },
                    red: { primary: '239, 68, 68', secondary: '248, 113, 113' }
                };
                const theme = themeColors[userData?.theme_color] || themeColors.violet;
                document.documentElement.style.setProperty('--theme-primary', theme.primary);
                document.documentElement.style.setProperty('--theme-secondary', theme.secondary);
                document.documentElement.style.setProperty('--accent-rgb', theme.primary);
                document.documentElement.style.setProperty('--accent-dark-rgb', theme.secondary);

                // Apply background color
                const bgColors = {
                    dark: '#0A0A0B',
                    darker: '#000000',
                    midnight: '#0F0F23',
                    charcoal: '#1A1A1A'
                };
                const bgColor = bgColors[userData?.bg_color] || bgColors.dark;
                document.documentElement.style.setProperty('--bg-main', bgColor);
            } catch (e) {
                console.log("Not logged in");
            }
        };
        loadUser();
    }, []);

    const isFullscreen = ['Watch', 'Stories'].includes(currentPageName);

    const navItems = [
        { icon: Home, label: 'Home', page: 'Home' },
        { icon: Search, label: 'Explore', page: 'Discover' },
        { icon: LayoutGrid, label: 'Boards', page: 'Boards' },
        { icon: PlusSquare, label: 'Create', page: 'Create' },
        { icon: Gamepad2, label: 'Games', page: 'Games' },
        { icon: CheckSquare, label: 'Tasks', page: 'Tasks' },
        { icon: MessageCircle, label: 'Chat', page: 'Friends' },
        { icon: User, label: 'Profile', page: 'Profile' },
    ];

    return (
        <div className="min-h-screen text-white" style={{ backgroundColor: 'var(--bg-main, #0A0A0B)' }}>
            <style>{`
                :root {
                    --theme-primary: 139, 92, 246;
                    --theme-secondary: 168, 139, 250;
                    --accent-rgb: 139, 92, 246;
                    --accent-dark-rgb: 168, 139, 250;
                    --bg-main: #0A0A0B;
                    --accent: rgb(var(--theme-primary));
                    --accent-light: rgb(var(--theme-secondary));
                    --surface: #18181B;
                    --surface-light: #27272A;
                    --border: #3F3F46;
                }
                
                * {
                    scrollbar-width: thin;
                    scrollbar-color: var(--surface-light) transparent;
                }
                
                *::-webkit-scrollbar {
                    width: 6px;
                }
                
                *::-webkit-scrollbar-track {
                    background: transparent;
                }
                
                *::-webkit-scrollbar-thumb {
                    background: var(--surface-light);
                    border-radius: 3px;
                }

                @keyframes shimmer {
                    0% { background-position: -200% 0; }
                    100% { background-position: 200% 0; }
                }

                .shimmer {
                    background: linear-gradient(90deg, var(--surface) 25%, var(--surface-light) 50%, var(--surface) 75%);
                    background-size: 200% 100%;
                    animation: shimmer 1.5s infinite;
                }
            `}</style>
            
            <main className={isFullscreen ? '' : 'pb-20 md:pb-0 md:pl-20'}>
                {children}
                {!isFullscreen && currentPageName !== 'Messages' && (
                    <footer className="py-6 text-center text-xs text-zinc-500">© {new Date().getFullYear()} Casey Goldstein</footer>
                )}
            </main>

            {/* Desktop Sidebar */}
            {!isFullscreen && (
                <nav className="hidden md:flex fixed left-0 top-0 h-full w-20 flex-col items-center py-6 backdrop-blur-xl border-r border-white/5 z-50" style={{ backgroundColor: 'rgba(10, 10, 11, 0.8)' }}>
                    <Link to={createPageUrl('Home')} className="mb-8">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `linear-gradient(to bottom right, rgb(var(--theme-primary)), rgb(var(--theme-secondary)))` }}>
                            <Play className="w-5 h-5 text-white fill-white" />
                        </div>
                    </Link>
                    
                    <div className="flex flex-col gap-3 flex-1">
                        {navItems.map((item) => {
                            const isActive = currentPageName === item.page;
                            return (
                                <Link
                                    key={item.page}
                                    to={createPageUrl(item.page)}
                                    className="relative group"
                                >
                                    <motion.div
                                        className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 ${
                                            isActive 
                                                ? '' 
                                                : 'text-zinc-500 hover:text-white hover:bg-white/5'
                                        }`}
                                        style={isActive ? { 
                                            backgroundColor: `rgba(var(--theme-primary), 0.2)`,
                                            color: `rgb(var(--theme-primary))`
                                        } : {}}
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                    >
                                        <item.icon className="w-5 h-5" />
                                    </motion.div>
                                    <div className="absolute left-full ml-3 px-3 py-1.5 bg-zinc-800 rounded-lg text-sm font-medium opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                                        {item.label}
                                    </div>
                                </Link>
                            );
                        })}
                    </div>

                    <div className="flex flex-col gap-3 mb-4">
                        {user && <NotificationBell user={user} />}
                    </div>
                    
                    {user && (
                        <Link to={createPageUrl('Settings')}>
                            {user.avatar ? (
                                <img src={user.avatar} alt="Profile" className="w-10 h-10 rounded-full object-cover" />
                            ) : (
                                <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold" style={{ background: `linear-gradient(to bottom right, rgb(var(--theme-primary)), rgb(var(--theme-secondary)))` }}>
                                    {user.username?.[0]?.toUpperCase() || user.full_name?.[0] || user.email?.[0]?.toUpperCase()}
                                </div>
                            )}
                        </Link>
                    )}
                </nav>
            )}

            {/* Mobile Bottom Nav */}
            {!isFullscreen && (
                <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 backdrop-blur-xl border-t border-white/5 z-50 flex items-center justify-around px-2 safe-area-pb" style={{ backgroundColor: 'rgba(10, 10, 11, 0.9)' }}>
                    {navItems.map((item) => {
                        const isActive = currentPageName === item.page;
                        return (
                            <Link
                                key={item.page}
                                to={createPageUrl(item.page)}
                                className="flex flex-col items-center"
                            >
                                <motion.div
                                    className={`p-2 rounded-xl ${!isActive ? 'text-zinc-500' : ''}`}
                                    style={isActive ? { color: `rgb(var(--theme-primary))` } : {}}
                                    whileTap={{ scale: 0.9 }}
                                >
                                    <item.icon className="w-6 h-6" />
                                </motion.div>
                            </Link>
                        );
                    })}
                </nav>
            )}
        </div>
    );
}