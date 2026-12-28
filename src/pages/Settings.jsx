import React, { useState, useEffect } from 'react';
import { localClient } from '@/api/localClient';
import { motion } from 'framer-motion';
import { Palette, Type, Video, Save, Gamepad2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';

export default function Settings() {
    const [user, setUser] = useState(null);
    const [saving, setSaving] = useState(false);
    const [settings, setSettings] = useState({
        theme_color: 'sage',
        bg_color: 'warm',
        font_style: 'default',
        video_watch_limit: 10,
        games_play_limit: 5
    });

    useEffect(() => {
        const loadUser = async () => {
            try {
                const userData = await localClient.auth.me();
                setUser(userData);
                setSettings({
                    theme_color: userData.theme_color || 'sage',
                    bg_color: userData.bg_color || 'warm',
                    font_style: userData.font_style || 'default',
                    video_watch_limit: userData.video_watch_limit || 10,
                    games_play_limit: userData.games_play_limit || 5
                });
            } catch (e) {
                localClient.auth.redirectToLogin(window.location.href);
            }
        };
        loadUser();
    }, []);

    const handleSave = async () => {
        setSaving(true);
        await localClient.auth.updateMe(settings);
        const updated = await localClient.auth.me();
        setUser(updated);
        setSaving(false);
        toast.success('Settings saved! Refresh to see changes.');
        setTimeout(() => window.location.reload(), 1000);
    };

    const themeColors = [
        { value: 'sage', label: 'Sage', color: '#5F7161' },
        { value: 'slate', label: 'Slate', color: '#64748B' },
        { value: 'clay', label: 'Clay', color: '#B06A50' },
        { value: 'sand', label: 'Sand', color: '#A88A5C' },
        { value: 'olive', label: 'Olive', color: '#7A8054' },
        { value: 'stone', label: 'Stone', color: '#78716C' }
    ];

    const fontStyles = [
        { value: 'default', label: 'Default', class: 'font-sans' },
        { value: 'serif', label: 'Serif', class: 'font-serif' },
        { value: 'mono', label: 'Monospace', class: 'font-mono' },
        { value: 'rounded', label: 'Rounded', class: 'font-sans' }
    ];

    const bgColors = [
        { value: 'warm', label: 'Warm White', color: '#FAF9F6' },
        { value: 'paper', label: 'Paper', color: '#F5F1E8' },
        { value: 'stone', label: 'Stone', color: '#EFEDE8' },
        { value: 'sage', label: 'Sage Tint', color: '#EDF1EA' }
    ];

    return (
        <div className="min-h-screen bg-[var(--bg-main)] py-6 px-4">
            <div className="max-w-2xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-2xl font-bold text-stone-800 mb-1">Settings</h1>
                    <p className="text-stone-500 text-sm">Customize your Vibe experience</p>
                </div>

                <div className="space-y-6">
                    {/* Theme Color */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white backdrop-blur-sm rounded-xl p-6 border border-stone-200"
                    >
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[rgb(var(--accent-rgb))] to-[rgb(var(--accent-rgb))] flex items-center justify-center">
                                <Palette className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <h3 className="text-stone-800 font-medium">Theme Color</h3>
                                <p className="text-sm text-stone-500">Choose your accent color</p>
                            </div>
                        </div>
                        
                        <div className="grid grid-cols-3 gap-3">
                            {themeColors.map((theme) => (
                                <button
                                    key={theme.value}
                                    onClick={() => setSettings({ ...settings, theme_color: theme.value })}
                                    className={`relative p-4 rounded-xl border-2 transition-all ${
                                        settings.theme_color === theme.value
                                            ? 'border-stone-700 scale-105'
                                            : 'border-stone-300 hover:border-stone-300'
                                    }`}
                                >
                                    <div className="w-full h-12 rounded-lg mb-2" style={{ backgroundColor: theme.color }} />
                                    <p className="text-sm text-stone-800">{theme.label}</p>
                                </button>
                            ))}
                        </div>
                    </motion.div>

                    {/* Background Color */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="bg-white backdrop-blur-sm rounded-xl p-6 border border-stone-200"
                    >
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[rgb(var(--accent-rgb))] to-[rgb(var(--accent-rgb))] flex items-center justify-center">
                                <Palette className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <h3 className="text-stone-800 font-medium">Background Color</h3>
                                <p className="text-sm text-stone-500">Choose your background</p>
                            </div>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-3">
                            {bgColors.map((bg) => (
                                <button
                                    key={bg.value}
                                    onClick={() => setSettings({ ...settings, bg_color: bg.value })}
                                    className={`relative p-4 rounded-xl border-2 transition-all ${
                                        settings.bg_color === bg.value
                                            ? 'border-stone-700 scale-105'
                                            : 'border-stone-300 hover:border-stone-300'
                                    }`}
                                >
                                    <div className="w-full h-12 rounded-lg mb-2" style={{ backgroundColor: bg.color }} />
                                    <p className="text-sm text-stone-800">{bg.label}</p>
                                </button>
                            ))}
                        </div>
                    </motion.div>

                    {/* Font Style */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="bg-white backdrop-blur-sm rounded-xl p-6 border border-stone-200"
                    >
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[rgb(var(--accent-rgb))] to-[rgb(var(--accent-rgb))] flex items-center justify-center">
                                <Type className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <h3 className="text-stone-800 font-medium">Font Style</h3>
                                <p className="text-sm text-stone-500">Choose your preferred font</p>
                            </div>
                        </div>
                        
                        <Select
                            value={settings.font_style}
                            onValueChange={(value) => setSettings({ ...settings, font_style: value })}
                        >
                            <SelectTrigger className="bg-stone-100 border-stone-300 text-stone-800">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-stone-100 border-stone-300">
                                {fontStyles.map((font) => (
                                    <SelectItem key={font.value} value={font.value} className={`text-stone-800 ${font.class}`}>
                                        {font.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </motion.div>

                    {/* Video Watch Limit */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="bg-white backdrop-blur-sm rounded-xl p-6 border border-stone-200"
                    >
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[rgb(var(--accent-rgb))] to-[rgb(var(--accent-rgb))] flex items-center justify-center">
                                <Video className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <h3 className="text-stone-800 font-medium">Video Watch Limit</h3>
                                <p className="text-sm text-stone-500">Videos before organization reminder</p>
                            </div>
                        </div>
                        
                        <div className="space-y-2">
                            <Label className="text-stone-500 text-sm">Number of videos</Label>
                            <Input
                                type="number"
                                min="1"
                                max="100"
                                value={settings.video_watch_limit}
                                onChange={(e) => setSettings({ ...settings, video_watch_limit: parseInt(e.target.value) || 10 })}
                                className="bg-stone-100 border-stone-300 text-stone-800"
                            />
                            <p className="text-xs text-stone-400">
                                After watching {settings.video_watch_limit} videos, you'll be reminded to check your tasks
                            </p>
                        </div>
                    </motion.div>

                    {/* Games Play Limit */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="bg-white backdrop-blur-sm rounded-xl p-6 border border-stone-200"
                    >
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[rgb(var(--accent-rgb))] to-[rgb(var(--accent-rgb))] flex items-center justify-center">
                                <Gamepad2 className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <h3 className="text-stone-800 font-medium">Games Play Limit</h3>
                                <p className="text-sm text-stone-500">Games before productivity reminder</p>
                            </div>
                        </div>
                        
                        <div className="space-y-2">
                            <Label className="text-stone-500 text-sm">Number of games</Label>
                            <Input
                                type="number"
                                min="1"
                                max="50"
                                value={settings.games_play_limit}
                                onChange={(e) => setSettings({ ...settings, games_play_limit: parseInt(e.target.value) || 5 })}
                                className="bg-stone-100 border-stone-300 text-stone-800"
                            />
                            <p className="text-xs text-stone-400">
                                After playing {settings.games_play_limit} games, you'll be reminded to be productive
                            </p>
                        </div>
                    </motion.div>

                    {/* Save Button */}
                    <div className="flex gap-3">
                        <Button
                            onClick={handleSave}
                            disabled={saving}
                            className="flex-1 bg-[rgb(var(--accent-rgb))] hover:bg-[rgb(var(--accent-dark-rgb))] py-6 rounded-xl"
                        >
                            <Save className="w-4 h-4 mr-2" />
                            {saving ? 'Saving...' : 'Save Settings'}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}