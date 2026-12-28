import React, { useState, useEffect, useRef } from 'react';
import { localClient } from '@/api/localClient';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Upload, Video, Image, Clock, X, Sparkles, 
    Camera, Check, Loader2, ArrowLeft 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { toast } from 'sonner';

const categories = [
    'lifestyle', 'tech', 'travel', 'food', 'fashion', 
    'music', 'art', 'sports', 'gaming', 'education', 'comedy', 'other'
];

export default function Create() {
    const navigate = useNavigate();
    const urlParams = new URLSearchParams(window.location.search);
    const initialType = urlParams.get('type') || 'video';
    
    const [user, setUser] = useState(null);
    const [step, setStep] = useState(1);
    const [postType, setPostType] = useState(initialType);
    const [uploading, setUploading] = useState(false);
    const [publishing, setPublishing] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [mediaFile, setMediaFile] = useState(null);
    const [mediaPreview, setMediaPreview] = useState(null);
    const [thumbnailFile, setThumbnailFile] = useState(null);
    const [thumbnailPreview, setThumbnailPreview] = useState(null);
    
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category: '',
        tags: ''
    });

    const fileInputRef = useRef(null);
    const thumbnailInputRef = useRef(null);

    useEffect(() => {
        const loadUser = async () => {
            try {
                const userData = await localClient.auth.me();
                setUser(userData);
            } catch (e) {
                localClient.auth.redirectToLogin(window.location.href);
            }
        };
        loadUser();
    }, []);

    const handleFileSelect = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setMediaFile(file);
        const reader = new FileReader();
        reader.onloadend = () => {
            setMediaPreview(reader.result);
        };
        reader.readAsDataURL(file);
    };

    const handleThumbnailSelect = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setThumbnailFile(file);
        const reader = new FileReader();
        reader.onloadend = () => {
            setThumbnailPreview(reader.result);
        };
        reader.readAsDataURL(file);
    };

    const handlePublish = async () => {
        if (!mediaFile || !user) return;

        setPublishing(true);

        try {
        // Upload media
        const { file_url: mediaUrl } = await localClient.integrations.Core.UploadFile({ file: mediaFile });
        
        // Upload thumbnail if exists
        let thumbnailUrl = null;
        if (thumbnailFile) {
            const { file_url } = await localClient.integrations.Core.UploadFile({ file: thumbnailFile });
            thumbnailUrl = file_url;
        }

        // Create post
        const postData = {
            type: postType,
            title: formData.title || 'Untitled',
            description: formData.description,
            media_url: mediaUrl,
            thumbnail_url: thumbnailUrl || (postType === 'image' ? mediaUrl : null),
            category: formData.category || 'other',
            tags: formData.tags ? formData.tags.split(',').map(t => t.trim()) : [],
            author_name: user.full_name || user.email?.split('@')[0],
            author_avatar: user.avatar,
            views: 0,
            likes: 0
        };

        if (postType === 'story') {
            // Story expires in 24 hours
            const expires = new Date();
            expires.setHours(expires.getHours() + 24);
            postData.expires_at = expires.toISOString();
        }

        await localClient.entities.Post.create(postData);
        setPublishing(false);
        navigate(createPageUrl('Home'));
        } catch (error) {
            setPublishing(false);
            toast.error(error?.message || 'That post could not be published.');
        }
    };

    const typeOptions = [
        { value: 'video', label: 'Video', icon: Video, desc: 'Share a video' },
        { value: 'image', label: 'Pin', icon: Image, desc: 'Share an image' },
        { value: 'story', label: 'Story', icon: Clock, desc: 'Disappears in 24h' },
    ];

    return (
        <div className="min-h-screen bg-[var(--bg-main)] py-6 px-4">
            <div className="max-w-2xl mx-auto">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <button
                        onClick={() => step > 1 ? setStep(step - 1) : navigate(-1)}
                        className="p-2 hover:bg-stone-100 rounded-xl transition-colors"
                    >
                        <ArrowLeft className="w-5 h-5 text-stone-500" />
                    </button>
                    <h1 className="text-xl font-bold text-stone-800">Create</h1>
                    <div className="w-9" />
                </div>

                {/* Step Indicator */}
                <div className="flex items-center justify-center gap-2 mb-8">
                    {[1, 2, 3].map((s) => (
                        <div
                            key={s}
                            className={`h-1 rounded-full transition-all ${
                                s <= step ? 'w-10 bg-[rgb(var(--accent-rgb))]' : 'w-6 bg-stone-100'
                            }`}
                        />
                    ))}
                </div>

                <AnimatePresence mode="wait">
                    {/* Step 1: Choose Type */}
                    {step === 1 && (
                        <motion.div
                            key="step1"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="space-y-4"
                        >
                            <h2 className="text-2xl font-bold text-stone-800 mb-6">
                                What are you creating?
                            </h2>
                            
                            {typeOptions.map((option) => (
                                <motion.button
                                    key={option.value}
                                    onClick={() => {
                                        setPostType(option.value);
                                        setStep(2);
                                    }}
                                    className={`w-full p-6 rounded-2xl border-2 transition-all flex items-center gap-4 ${
                                        postType === option.value
                                            ? 'border-[rgb(var(--accent-rgb))] bg-[rgb(var(--accent-rgb)/0.1)]'
                                            : 'border-stone-200 bg-white hover:border-stone-300'
                                    }`}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                >
                                    <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${
                                        postType === option.value ? 'bg-[rgb(var(--accent-rgb))]' : 'bg-stone-100'
                                    }`}>
                                        <option.icon className="w-6 h-6 text-stone-800" />
                                    </div>
                                    <div className="text-left">
                                        <p className="font-semibold text-stone-800">{option.label}</p>
                                        <p className="text-sm text-stone-500">{option.desc}</p>
                                    </div>
                                </motion.button>
                            ))}
                        </motion.div>
                    )}

                    {/* Step 2: Upload Media */}
                    {step === 2 && (
                        <motion.div
                            key="step2"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="space-y-6"
                        >
                            <h2 className="text-2xl font-bold text-stone-800 mb-6">
                                Upload your {postType === 'video' ? 'video' : 'image'}
                            </h2>

                            <input
                                ref={fileInputRef}
                                type="file"
                                accept={postType === 'video' ? 'video/*' : 'image/*'}
                                onChange={handleFileSelect}
                                className="hidden"
                            />

                            {!mediaPreview ? (
                                <motion.button
                                    onClick={() => fileInputRef.current?.click()}
                                    className="w-full aspect-[4/3] rounded-2xl border-2 border-dashed border-stone-300 bg-white flex flex-col items-center justify-center gap-4 hover:border-[rgb(var(--accent-rgb)/0.5)] transition-colors"
                                    whileHover={{ scale: 1.01 }}
                                    whileTap={{ scale: 0.99 }}
                                >
                                    <div className="w-16 h-16 rounded-full bg-stone-100 flex items-center justify-center">
                                        <Upload className="w-7 h-7 text-stone-500" />
                                    </div>
                                    <div className="text-center">
                                        <p className="font-medium text-stone-800">Click to upload</p>
                                        <p className="text-sm text-stone-500 mt-1">
                                            {postType === 'video' ? 'MP4, WebM, MOV' : 'JPG, PNG, GIF'}
                                        </p>
                                    </div>
                                </motion.button>
                            ) : (
                                <div className="relative rounded-2xl overflow-hidden bg-white">
                                    {postType === 'video' ? (
                                        <video
                                            src={mediaPreview}
                                            className="w-full aspect-[4/3] object-cover"
                                            controls
                                        />
                                    ) : (
                                        <img
                                            src={mediaPreview}
                                            alt="Preview"
                                            className="w-full aspect-[4/3] object-cover"
                                        />
                                    )}
                                    <button
                                        onClick={() => {
                                            setMediaFile(null);
                                            setMediaPreview(null);
                                        }}
                                        className="absolute top-3 right-3 p-2 bg-black/60 backdrop-blur-sm rounded-full hover:bg-black/80"
                                    >
                                        <X className="w-4 h-4 text-stone-800" />
                                    </button>
                                </div>
                            )}

                            {/* Thumbnail for videos */}
                            {postType === 'video' && mediaPreview && (
                                <div>
                                    <Label className="text-sm text-stone-500 mb-2 block">
                                        Custom Thumbnail (optional)
                                    </Label>
                                    <input
                                        ref={thumbnailInputRef}
                                        type="file"
                                        accept="image/*"
                                        onChange={handleThumbnailSelect}
                                        className="hidden"
                                    />
                                    {!thumbnailPreview ? (
                                        <button
                                            onClick={() => thumbnailInputRef.current?.click()}
                                            className="w-32 h-20 rounded-xl border-2 border-dashed border-stone-300 flex items-center justify-center hover:border-[rgb(var(--accent-rgb)/0.5)]"
                                        >
                                            <Camera className="w-5 h-5 text-stone-500" />
                                        </button>
                                    ) : (
                                        <div className="relative w-32 h-20 rounded-xl overflow-hidden">
                                            <img src={thumbnailPreview} alt="Thumbnail" className="w-full h-full object-cover" />
                                            <button
                                                onClick={() => {
                                                    setThumbnailFile(null);
                                                    setThumbnailPreview(null);
                                                }}
                                                className="absolute top-1 right-1 p-1 bg-black/60 rounded-full"
                                            >
                                                <X className="w-3 h-3 text-stone-800" />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}

                            <Button
                                onClick={() => setStep(3)}
                                disabled={!mediaPreview}
                                className="w-full py-6 rounded-xl bg-[rgb(var(--accent-rgb))] hover:bg-[rgb(var(--accent-dark-rgb))] disabled:opacity-50"
                            >
                                Continue
                            </Button>
                        </motion.div>
                    )}

                    {/* Step 3: Details */}
                    {step === 3 && (
                        <motion.div
                            key="step3"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="space-y-6"
                        >
                            <h2 className="text-2xl font-bold text-stone-800 mb-6">
                                Add details
                            </h2>

                            <div className="space-y-4">
                                <div>
                                    <Label className="text-sm text-stone-500 mb-2 block">Title</Label>
                                    <Input
                                        value={formData.title}
                                        onChange={(e) => setFormData({...formData, title: e.target.value})}
                                        placeholder="Give your post a title"
                                        className="bg-white border-stone-200 rounded-xl py-6 text-stone-800"
                                    />
                                </div>

                                <div>
                                    <Label className="text-sm text-stone-500 mb-2 block">Description</Label>
                                    <Textarea
                                        value={formData.description}
                                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                                        placeholder="Tell viewers about your content..."
                                        className="bg-white border-stone-200 rounded-xl text-stone-800 min-h-[100px]"
                                    />
                                </div>

                                <div>
                                    <Label className="text-sm text-stone-500 mb-2 block">Category</Label>
                                    <Select
                                        value={formData.category}
                                        onValueChange={(value) => setFormData({...formData, category: value})}
                                    >
                                        <SelectTrigger className="bg-white border-stone-200 rounded-xl py-6 text-stone-800">
                                            <SelectValue placeholder="Select a category" />
                                        </SelectTrigger>
                                        <SelectContent className="bg-white border-stone-200">
                                            {categories.map((cat) => (
                                                <SelectItem key={cat} value={cat} className="text-stone-800 capitalize">
                                                    {cat}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div>
                                    <Label className="text-sm text-stone-500 mb-2 block">Tags</Label>
                                    <Input
                                        value={formData.tags}
                                        onChange={(e) => setFormData({...formData, tags: e.target.value})}
                                        placeholder="travel, summer, vibes (comma separated)"
                                        className="bg-white border-stone-200 rounded-xl py-6 text-stone-800"
                                    />
                                </div>
                            </div>

                            <Button
                                onClick={handlePublish}
                                disabled={publishing}
                                className="w-full py-6 rounded-xl bg-[rgb(var(--accent-rgb))] hover:bg-[rgb(var(--accent-dark-rgb))]"
                            >
                                {publishing ? (
                                    <>
                                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                                        Publishing...
                                    </>
                                ) : (
                                    <>
                                        <Sparkles className="w-5 h-5 mr-2" />
                                        Publish
                                    </>
                                )}
                            </Button>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}