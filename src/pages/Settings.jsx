import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Palette, Type, Video, Save, LogOut, Gamepad2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';

export default function Settings() {
    const [user, setUser] = useState(null);
    const [saving, setSaving] = useState(false);
    const [settings, setSettings] = useState({
        theme_color: 'violet',
        bg_color: 'dark',
        font_style: 'default',
        video_watch_limit: 10,
        games_play_limit: 5
    });

    useEffect(() => {
        const loadUser = async () => {
            try {
                const userData = await base44.auth.me();
                setUser(userData);
                setSettings({
                    theme_color: userData.theme_color || 'violet',
                    bg_color: userData.bg_color || 'dark',
                    font_style: userData.font_style || 'default',
                    video_watch_limit: userData.video_watch_limit || 10,
                    games_play_limit: userData.games_play_limit || 5
                });
            } catch (e) {
                base44.auth.redirectToLogin(window.location.href);
            }
        };
        loadUser();
    }, []);

    const handleSave = async () => {
        setSaving(true);
        await base44.auth.updateMe(settings);
        const updated = await base44.auth.me();
        setUser(updated);
        setSaving(false);
        toast.success('Settings saved! Refresh to see changes.');
        setTimeout(() => window.location.reload(), 1000);
    };

    const themeColors = [
        { value: 'violet', label: 'Violet', color: 'from-violet-500 to-purple-600' },
        { value: 'blue', label: 'Blue', color: 'from-blue-500 to-cyan-600' },
        { value: 'green', label: 'Green', color: 'from-green-500 to-emerald-600' },
        { value: 'orange', label: 'Orange', color: 'from-orange-500 to-red-600' },
        { value: 'pink', label: 'Pink', color: 'from-pink-500 to-rose-600' },
        { value: 'red', label: 'Red', color: 'from-red-500 to-pink-600' }
    ];

    const fontStyles = [
        { value: 'default', label: 'Default', class: 'font-sans' },
        { value: 'serif', label: 'Serif', class: 'font-serif' },
        { value: 'mono', label: 'Monospace', class: 'font-mono' },
        { value: 'rounded', label: 'Rounded', class: 'font-sans' }
    ];

    const bgColors = [
        { value: 'dark', label: 'Dark', color: '#0A0A0B' },
        { value: 'darker', label: 'Darker', color: '#000000' },
        { value: 'midnight', label: 'Midnight', color: '#0F0F23' },
        { value: 'charcoal', label: 'Charcoal', color: '#1A1A1A' }
    ];

    return (
        <div className="min-h-screen bg-[#0A0A0B] py-6 px-4">
            <div className="max-w-2xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-2xl font-bold text-white mb-1">Settings</h1>
                    <p className="text-zinc-500 text-sm">Customize your Vibe experience</p>
                </div>

                <div className="space-y-6">
                    {/* Theme Color */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-zinc-900/50 backdrop-blur-sm rounded-xl p-6 border border-zinc-800"
                    >
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center">
                                <Palette className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <h3 className="text-white font-medium">Theme Color</h3>
                                <p className="text-sm text-zinc-500">Choose your accent color</p>
                            </div>
                        </div>
                        
                        <div className="grid grid-cols-3 gap-3">
                            {themeColors.map((theme) => (
                                <button
                                    key={theme.value}
                                    onClick={() => setSettings({ ...settings, theme_color: theme.value })}
                                    className={`relative p-4 rounded-xl border-2 transition-all ${
                                        settings.theme_color === theme.value
                                            ? 'border-white scale-105'
                                            : 'border-zinc-700 hover:border-zinc-600'
                                    }`}
                                >
                                    <div className={`w-full h-12 rounded-lg bg-gradient-to-br ${theme.color} mb-2`} />
                                    <p className="text-sm text-white">{theme.label}</p>
                                </button>
                            ))}
                        </div>
                    </motion.div>

                    {/* Background Color */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="bg-zinc-900/50 backdrop-blur-sm rounded-xl p-6 border border-zinc-800"
                    >
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                                <Palette className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <h3 className="text-white font-medium">Background Color</h3>
                                <p className="text-sm text-zinc-500">Choose your background</p>
                            </div>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-3">
                            {bgColors.map((bg) => (
                                <button
                                    key={bg.value}
                                    onClick={() => setSettings({ ...settings, bg_color: bg.value })}
                                    className={`relative p-4 rounded-xl border-2 transition-all ${
                                        settings.bg_color === bg.value
                                            ? 'border-white scale-105'
                                            : 'border-zinc-700 hover:border-zinc-600'
                                    }`}
                                >
                                    <div className="w-full h-12 rounded-lg mb-2" style={{ backgroundColor: bg.color }} />
                                    <p className="text-sm text-white">{bg.label}</p>
                                </button>
                            ))}
                        </div>
                    </motion.div>

                    {/* Font Style */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="bg-zinc-900/50 backdrop-blur-sm rounded-xl p-6 border border-zinc-800"
                    >
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                                <Type className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <h3 className="text-white font-medium">Font Style</h3>
                                <p className="text-sm text-zinc-500">Choose your preferred font</p>
                            </div>
                        </div>
                        
                        <Select
                            value={settings.font_style}
                            onValueChange={(value) => setSettings({ ...settings, font_style: value })}
                        >
                            <SelectTrigger className="bg-zinc-800 border-zinc-700 text-white">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-zinc-800 border-zinc-700">
                                {fontStyles.map((font) => (
                                    <SelectItem key={font.value} value={font.value} className={`text-white ${font.class}`}>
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
                        className="bg-zinc-900/50 backdrop-blur-sm rounded-xl p-6 border border-zinc-800"
                    >
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center">
                                <Video className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <h3 className="text-white font-medium">Video Watch Limit</h3>
                                <p className="text-sm text-zinc-500">Videos before organization reminder</p>
                            </div>
                        </div>
                        
                        <div className="space-y-2">
                            <Label className="text-zinc-400 text-sm">Number of videos</Label>
                            <Input
                                type="number"
                                min="1"
                                max="100"
                                value={settings.video_watch_limit}
                                onChange={(e) => setSettings({ ...settings, video_watch_limit: parseInt(e.target.value) || 10 })}
                                className="bg-zinc-800 border-zinc-700 text-white"
                            />
                            <p className="text-xs text-zinc-600">
                                After watching {settings.video_watch_limit} videos, you'll be reminded to check your tasks
                            </p>
                        </div>
                    </motion.div>

                    {/* Games Play Limit */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="bg-zinc-900/50 backdrop-blur-sm rounded-xl p-6 border border-zinc-800"
                    >
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
                                <Gamepad2 className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <h3 className="text-white font-medium">Games Play Limit</h3>
                                <p className="text-sm text-zinc-500">Games before productivity reminder</p>
                            </div>
                        </div>
                        
                        <div className="space-y-2">
                            <Label className="text-zinc-400 text-sm">Number of games</Label>
                            <Input
                                type="number"
                                min="1"
                                max="50"
                                value={settings.games_play_limit}
                                onChange={(e) => setSettings({ ...settings, games_play_limit: parseInt(e.target.value) || 5 })}
                                className="bg-zinc-800 border-zinc-700 text-white"
                            />
                            <p className="text-xs text-zinc-600">
                                After playing {settings.games_play_limit} games, you'll be reminded to be productive
                            </p>
                        </div>
                    </motion.div>

                    {/* Save Button */}
                    <div className="flex gap-3">
                        <Button
                            onClick={handleSave}
                            disabled={saving}
                            className="flex-1 bg-violet-500 hover:bg-violet-600 py-6 rounded-xl"
                        >
                            <Save className="w-4 h-4 mr-2" />
                            {saving ? 'Saving...' : 'Save Settings'}
                        </Button>
                        <Button
                            onClick={() => base44.auth.logout()}
                            variant="outline"
                            className="border-zinc-700 hover:bg-red-500/20 hover:border-red-500/50 py-6 rounded-xl"
                        >
                            <LogOut className="w-4 h-4" />
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}