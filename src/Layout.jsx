import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from './utils';
import { localClient } from '@/api/localClient';
import {
    Home, Search, PlusSquare, User, Play, CheckSquare,
    MessageCircle, LayoutGrid, Gamepad2, Settings,
} from 'lucide-react';
import NotificationBell from './components/notifications/NotificationBell';
import { motion } from 'framer-motion';

// Calm, neutral shell: warm off-white background, white sidebar, stone
// text, and one muted accent (sage by default; the other accent choices
// in Settings are equally muted earthy tones). No gradients or glows.
//
// The accent and background are CSS variables so the Settings choices
// actually apply: pages use rgb(var(--accent-rgb)) and var(--bg-main).
const ACCENTS = {
    sage: { primary: '95, 113, 97', dark: '74, 92, 76' },
    slate: { primary: '100, 116, 139', dark: '71, 85, 105' },
    clay: { primary: '176, 106, 80', dark: '146, 84, 61' },
    sand: { primary: '168, 138, 92', dark: '140, 112, 70' },
    olive: { primary: '122, 128, 84', dark: '98, 104, 64' },
    stone: { primary: '120, 113, 108', dark: '87, 83, 78' },
};

const BACKGROUNDS = {
    warm: { main: '#FAF9F6', rgb: '250, 249, 246' },
    paper: { main: '#F5F1E8', rgb: '245, 241, 232' },
    stone: { main: '#EFEDE8', rgb: '239, 237, 232' },
    sage: { main: '#EDF1EA', rgb: '237, 241, 234' },
};

function LogoMark() {
    return (
        <span
            className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: 'rgb(var(--accent-rgb))' }}
        >
            <Play className="w-4 h-4 text-white fill-white" />
        </span>
    );
}

export default function Layout({ children, currentPageName }) {
    const [user, setUser] = useState(null);

    useEffect(() => {
        const loadUser = async () => {
            try {
                const userData = await localClient.auth.me();
                setUser(userData);

                const body = document.body;
                body.classList.remove('font-serif', 'font-mono');
                if (userData?.font_style === 'serif') body.classList.add('font-serif');
                else if (userData?.font_style === 'mono') body.classList.add('font-mono');

                const accent = ACCENTS[userData?.theme_color] || ACCENTS.sage;
                document.documentElement.style.setProperty('--accent-rgb', accent.primary);
                document.documentElement.style.setProperty('--accent-dark-rgb', accent.dark);

                const bg = BACKGROUNDS[userData?.bg_color] || BACKGROUNDS.warm;
                document.documentElement.style.setProperty('--bg-main', bg.main);
                document.documentElement.style.setProperty('--bg-rgb', bg.rgb);
            } catch (e) {
                // Local profile always exists; nothing to do if it cannot load.
            }
        };
        loadUser();
    }, []);

    const isFullscreen = ['Watch', 'Stories'].includes(currentPageName);
    // Full-height chat: the copyright footer would sit below the fold and
    // push the message input around, so it is omitted there (and on the
    // fullscreen viewers). It appears at the bottom of every other page.
    const showFooter = !isFullscreen && currentPageName !== 'Messages';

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
    // The mobile bottom bar keeps the original six destinations.
    const mobileNavItems = navItems.filter((item) =>
        ['Home', 'Discover', 'Create', 'Tasks', 'Friends', 'Profile'].includes(item.page)
    );

    const avatar = user?.avatar ? (
        <img src={user.avatar} alt="Profile" className="w-9 h-9 rounded-full object-cover" />
    ) : (
        <span
            className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white"
            style={{ backgroundColor: 'rgb(var(--accent-rgb))' }}
        >
            {user?.username?.[0]?.toUpperCase() || user?.full_name?.[0] || 'C'}
        </span>
    );

    return (
        <div
            className="min-h-screen text-stone-800"
            style={{ backgroundColor: 'var(--bg-main, #FAF9F6)' }}
        >
            <style>{`
                :root {
                    --accent-rgb: 95, 113, 97;
                    --accent-dark-rgb: 74, 92, 76;
                    --bg-main: #FAF9F6;
                    --bg-rgb: 250, 249, 246;
                }
                body {
                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
                    -webkit-font-smoothing: antialiased;
                    -moz-osx-font-smoothing: grayscale;
                    background: var(--bg-main, #FAF9F6);
                }
                * {
                    scrollbar-width: thin;
                    scrollbar-color: #d6d3d1 transparent;
                }
                *::-webkit-scrollbar { width: 6px; }
                *::-webkit-scrollbar-track { background: transparent; }
                *::-webkit-scrollbar-thumb { background: #d6d3d1; border-radius: 3px; }
                .scrollbar-none { scrollbar-width: none; }
                .scrollbar-none::-webkit-scrollbar { display: none; }
                @keyframes shimmer {
                    0% { background-position: -200% 0; }
                    100% { background-position: 200% 0; }
                }
                .shimmer {
                    background: linear-gradient(90deg, #eceae4 25%, #f5f3ee 50%, #eceae4 75%);
                    background-size: 200% 100%;
                    animation: shimmer 1.5s infinite;
                }
            `}</style>

            {/* Mobile top header */}
            {!isFullscreen && (
                <header
                    className="md:hidden sticky top-0 z-40 backdrop-blur-xl border-b border-stone-200"
                    style={{ backgroundColor: 'rgb(var(--bg-rgb) / 0.85)' }}
                >
                    <div className="flex items-center justify-between px-4 py-3">
                        <Link to={createPageUrl('Home')} className="flex items-center gap-2.5">
                            <LogoMark />
                            <span className="text-xl font-bold text-stone-800">Vibe</span>
                        </Link>
                        <div className="flex items-center gap-2">
                            {user && <NotificationBell user={user} />}
                            {user && <Link to={createPageUrl('Settings')}>{avatar}</Link>}
                        </div>
                    </div>
                </header>
            )}

            <main className={isFullscreen ? '' : 'pb-20 md:pb-0 md:pl-60'}>
                {children}
                {showFooter && (
                    <footer className="max-w-7xl mx-auto px-4 pb-10 pt-6 text-center">
                        <p className="text-xs text-stone-400">
                            © {new Date().getFullYear()} Casey Goldstein. All rights reserved.
                        </p>
                    </footer>
                )}
            </main>

            {/* Desktop Sidebar */}
            {!isFullscreen && (
                <nav className="hidden md:flex fixed left-0 top-0 h-full w-60 flex-col py-6 px-4 bg-white border-r border-stone-200 z-50">
                    <Link to={createPageUrl('Home')} className="flex items-center gap-3 px-2 mb-8">
                        <LogoMark />
                        <span className="text-2xl font-bold text-stone-800">Vibe</span>
                    </Link>

                    <div className="flex flex-col gap-1 flex-1">
                        {navItems.map((item) => {
                            const isActive = currentPageName === item.page;
                            return (
                                <Link key={item.page} to={createPageUrl(item.page)}>
                                    <motion.div
                                        className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                                            isActive
                                                ? 'text-white'
                                                : 'text-stone-500 hover:text-stone-800 hover:bg-stone-100'
                                        }`}
                                        style={
                                            isActive
                                                ? { backgroundColor: 'rgb(var(--accent-rgb))' }
                                                : {}
                                        }
                                        whileTap={{ scale: 0.98 }}
                                    >
                                        <item.icon className="w-5 h-5" />
                                        {item.label}
                                    </motion.div>
                                </Link>
                            );
                        })}
                    </div>

                    <div className="flex items-center justify-between px-2 pt-4 border-t border-stone-100">
                        {user && <NotificationBell user={user} />}
                        <Link
                            to={createPageUrl('Settings')}
                            className="flex items-center gap-2 text-stone-500 hover:text-stone-800"
                            aria-label="Settings"
                        >
                            <Settings className="w-5 h-5" />
                        </Link>
                        {user && <Link to={createPageUrl('Profile')}>{avatar}</Link>}
                    </div>
                </nav>
            )}

            {/* Mobile Bottom Nav */}
            {!isFullscreen && (
                <nav
                    className="md:hidden fixed bottom-0 left-0 right-0 h-16 backdrop-blur-xl border-t border-stone-200 z-50 flex items-center justify-around px-2 safe-area-pb"
                    style={{ backgroundColor: 'rgb(var(--bg-rgb) / 0.9)' }}
                >
                    {mobileNavItems.map((item) => {
                        const isActive = currentPageName === item.page;
                        return (
                            <Link
                                key={item.page}
                                to={createPageUrl(item.page)}
                                className="flex flex-col items-center"
                                aria-label={item.label}
                            >
                                <motion.div
                                    className="p-2 rounded-xl"
                                    style={{
                                        color: isActive
                                            ? 'rgb(var(--accent-rgb))'
                                            : '#a8a29e',
                                    }}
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
