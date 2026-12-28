import React, { useState, useEffect } from 'react';
import { localClient } from '@/api/localClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Settings, Grid, Bookmark, Heart, Users, 
    Camera, Pencil, Check, X 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';

import VideoCard from '../components/feed/VideoCard';
import ImageCard from '../components/feed/ImageCard';

export default function Profile() {
    const [user, setUser] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [editData, setEditData] = useState({ full_name: '', bio: '', username: '' });
    const [uploading, setUploading] = useState(false);
    const fileInputRef = React.useRef(null);
    const queryClient = useQueryClient();

    useEffect(() => {
        const loadUser = async () => {
            try {
                const userData = await localClient.auth.me();
                setUser(userData);
                setEditData({
                    full_name: userData.full_name || '',
                    bio: userData.bio || '',
                    username: userData.username || ''
                });
            } catch (e) {
                localClient.auth.redirectToLogin(window.location.href);
            }
        };
        loadUser();
    }, []);

    const { data: myPosts = [] } = useQuery({
        queryKey: ['myPosts', user?.email],
        queryFn: () => localClient.entities.Post.filter({ 
            created_by: user.email,
            type: { $ne: 'story' }
        }, '-created_date'),
        enabled: Boolean(user?.email)
    });

    const { data: myLikes = [] } = useQuery({
        queryKey: ['myLikes', user?.email],
        queryFn: async () => {
            const likes = await localClient.entities.Like.filter({ user_email: user.email });
            const postIds = likes.map(l => l.post_id);
            if (postIds.length === 0) return [];
            const posts = await localClient.entities.Post.list('-created_date', 200);
            return posts.filter(p => postIds.includes(p.id));
        },
        enabled: Boolean(user?.email)
    });

    const { data: followers = [] } = useQuery({
        queryKey: ['followers', user?.email],
        queryFn: () => localClient.entities.Follow.filter({ following_email: user.email }),
        enabled: Boolean(user?.email)
    });

    const { data: following = [] } = useQuery({
        queryKey: ['following', user?.email],
        queryFn: () => localClient.entities.Follow.filter({ follower_email: user.email }),
        enabled: Boolean(user?.email)
    });

    const updateProfileMutation = useMutation({
        mutationFn: async (data) => {
            await localClient.auth.updateMe(data);
        },
        onSuccess: async () => {
            const userData = await localClient.auth.me();
            setUser(userData);
            setIsEditing(false);
        }
    });

    const handleSave = () => {
        updateProfileMutation.mutate(editData);
    };

    const handleAvatarUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(true);
        try {
            const { file_url } = await localClient.integrations.Core.UploadFile({ file });
            await localClient.auth.updateMe({ avatar: file_url });
            const userData = await localClient.auth.me();
            setUser(userData);
        } catch (error) {
            console.error('Upload failed', error);
        } finally {
            setUploading(false);
        }
    };

    const formatNumber = (num) => {
        if (!num) return '0';
        if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
        if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
        return num.toString();
    };

    const totalViews = myPosts.reduce((sum, post) => sum + (post.views || 0), 0);
    const totalLikes = myPosts.reduce((sum, post) => sum + (post.likes || 0), 0);

    if (!user) {
        return (
            <div className="min-h-screen bg-[var(--bg-main)] flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-[rgb(var(--accent-rgb))] border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[var(--bg-main)]">
            {/* Header */}
            <header className="sticky top-0 z-40 bg-[rgb(var(--bg-rgb)/0.85)] backdrop-blur-xl border-b border-stone-200 p-4">
                <div className="max-w-4xl mx-auto flex items-center justify-between">
                    <h1 className="text-xl font-bold text-stone-800">Profile</h1>
                    <div className="flex items-center gap-2">
                        <Link
                            to={createPageUrl('Settings')}
                            className="p-2 hover:bg-stone-100 rounded-xl text-stone-500 hover:text-stone-800"
                            aria-label="Settings"
                        >
                            <Settings className="w-5 h-5" />
                        </Link>
                    </div>
                </div>
            </header>

            {/* Profile Header */}
            <div className="max-w-4xl mx-auto px-4 py-8">
                <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
                    {/* Avatar */}
                    <div className="relative">
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleAvatarUpload}
                            className="hidden"
                        />
                        <div className="w-28 h-28 rounded-full bg-gradient-to-br from-[rgb(var(--accent-rgb))] to-[rgb(var(--accent-rgb))] p-1">
                            {user.avatar ? (
                                <img
                                    src={user.avatar}
                                    alt="Avatar"
                                    className="w-full h-full rounded-full object-cover"
                                />
                            ) : (
                                <div className="w-full h-full rounded-full bg-white flex items-center justify-center text-3xl font-bold text-stone-800">
                                    {user.username?.[0]?.toUpperCase() || user.full_name?.[0] || user.email?.[0]?.toUpperCase()}
                                </div>
                            )}
                        </div>
                        <button
                            onClick={() => fileInputRef.current?.click()}
                            disabled={uploading}
                            className="absolute bottom-0 right-0 p-2 bg-[rgb(var(--accent-rgb))] rounded-full hover:bg-[rgb(var(--accent-dark-rgb))] transition-colors"
                        >
                            {uploading ? (
                                <div className="w-4 h-4 border-2 border-stone-700 border-t-transparent rounded-full animate-spin" />
                            ) : (
                                <Camera className="w-4 h-4 text-stone-800" />
                            )}
                        </button>
                    </div>

                    {/* Info */}
                    <div className="flex-1 text-center md:text-left">
                        {isEditing ? (
                            <div className="space-y-3 max-w-sm mx-auto md:mx-0">
                                <Input
                                    value={editData.username}
                                    onChange={(e) => setEditData({...editData, username: e.target.value})}
                                    placeholder="Username"
                                    className="bg-stone-100 border-stone-300 text-stone-800"
                                />
                                <Input
                                    value={editData.full_name}
                                    onChange={(e) => setEditData({...editData, full_name: e.target.value})}
                                    placeholder="Your name"
                                    className="bg-stone-100 border-stone-300 text-stone-800"
                                />
                                <Textarea
                                    value={editData.bio}
                                    onChange={(e) => setEditData({...editData, bio: e.target.value})}
                                    placeholder="Tell us about yourself..."
                                    className="bg-stone-100 border-stone-300 text-stone-800"
                                />
                                <div className="flex gap-2">
                                    <Button
                                        onClick={handleSave}
                                        disabled={updateProfileMutation.isLoading}
                                        size="sm"
                                        className="bg-[rgb(var(--accent-rgb))] hover:bg-[rgb(var(--accent-dark-rgb))]"
                                    >
                                        <Check className="w-4 h-4 mr-1" />
                                        Save
                                    </Button>
                                    <Button
                                        onClick={() => setIsEditing(false)}
                                        size="sm"
                                        variant="outline"
                                        className="border-stone-300 text-stone-700 hover:bg-stone-100"
                                    >
                                        <X className="w-4 h-4 mr-1" />
                                        Cancel
                                    </Button>
                                </div>
                            </div>
                        ) : (
                            <>
                                <div className="flex items-center justify-center md:justify-start gap-2 mb-2">
                                    <h2 className="text-2xl font-bold text-stone-800">
                                        {user.username || user.full_name || 'Anonymous'}
                                    </h2>
                                    <button
                                        onClick={() => setIsEditing(true)}
                                        className="p-1.5 hover:bg-stone-100 rounded-lg"
                                    >
                                        <Pencil className="w-4 h-4 text-stone-500" />
                                    </button>
                                </div>
                                <p className="text-stone-500 mb-4">@{user.username || user.email?.split('@')[0]}</p>
                                {user.bio && (
                                    <p className="text-stone-700 mb-4 max-w-md">{user.bio}</p>
                                )}
                            </>
                        )}

                        {/* Stats */}
                        <div className="flex items-center justify-center md:justify-start gap-6 mt-4">
                            <div className="text-center">
                                <p className="text-xl font-bold text-stone-800">{myPosts.length}</p>
                                <p className="text-xs text-stone-500">Posts</p>
                            </div>
                            <div className="text-center">
                                <p className="text-xl font-bold text-stone-800">{formatNumber(followers.length)}</p>
                                <p className="text-xs text-stone-500">Followers</p>
                            </div>
                            <div className="text-center">
                                <p className="text-xl font-bold text-stone-800">{formatNumber(following.length)}</p>
                                <p className="text-xs text-stone-500">Following</p>
                            </div>
                            <div className="text-center">
                                <p className="text-xl font-bold text-stone-800">{formatNumber(totalViews)}</p>
                                <p className="text-xs text-stone-500">Views</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Content Tabs */}
            <Tabs defaultValue="posts" className="max-w-7xl mx-auto px-4 pb-20">
                <TabsList className="w-full max-w-md mx-auto bg-white rounded-xl p-1 mb-6">
                    <TabsTrigger 
                        value="posts" 
                        className="flex-1 rounded-lg data-[state=active]:bg-[rgb(var(--accent-rgb))] data-[state=active]:text-white"
                    >
                        <Grid className="w-4 h-4 mr-2" />
                        Posts
                    </TabsTrigger>
                    <TabsTrigger 
                        value="liked"
                        className="flex-1 rounded-lg data-[state=active]:bg-[rgb(var(--accent-rgb))] data-[state=active]:text-white"
                    >
                        <Heart className="w-4 h-4 mr-2" />
                        Liked
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="posts">
                    {myPosts.length === 0 ? (
                        <div className="text-center py-20">
                            <div className="w-16 h-16 rounded-full bg-stone-100 flex items-center justify-center mx-auto mb-4">
                                <Grid className="w-6 h-6 text-stone-400" />
                            </div>
                            <p className="text-stone-500 mb-4">No posts yet</p>
                            <Link to={createPageUrl('Create')}>
                                <Button className="bg-[rgb(var(--accent-rgb))] hover:bg-[rgb(var(--accent-dark-rgb))]">
                                    Create your first post
                                </Button>
                            </Link>
                        </div>
                    ) : (
                        <div className="columns-2 md:columns-3 lg:columns-4 gap-4">
                            {myPosts.map((post, index) => (
                                post.type === 'video' ? (
                                    <div key={post.id} className="break-inside-avoid mb-4">
                                        <VideoCard post={post} />
                                    </div>
                                ) : (
                                    <ImageCard key={post.id} post={post} index={index} />
                                )
                            ))}
                        </div>
                    )}
                </TabsContent>

                <TabsContent value="liked">
                    {myLikes.length === 0 ? (
                        <div className="text-center py-20">
                            <div className="w-16 h-16 rounded-full bg-stone-100 flex items-center justify-center mx-auto mb-4">
                                <Heart className="w-6 h-6 text-stone-400" />
                            </div>
                            <p className="text-stone-500">No liked posts yet</p>
                        </div>
                    ) : (
                        <div className="columns-2 md:columns-3 lg:columns-4 gap-4">
                            {myLikes.map((post, index) => (
                                post.type === 'video' ? (
                                    <div key={post.id} className="break-inside-avoid mb-4">
                                        <VideoCard post={post} />
                                    </div>
                                ) : (
                                    <ImageCard key={post.id} post={post} index={index} />
                                )
                            ))}
                        </div>
                    )}
                </TabsContent>
            </Tabs>
        </div>
    );
}