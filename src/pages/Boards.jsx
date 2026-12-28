import React, { useState, useEffect } from 'react';
import { localClient } from '@/api/localClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Lock, Globe, MoreVertical, Pencil, Trash2, X, Image } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';

export default function Boards() {
    const [user, setUser] = useState(null);
    const [showCreate, setShowCreate] = useState(false);
    const [editingBoard, setEditingBoard] = useState(null);
    const [formData, setFormData] = useState({ name: '', description: '', is_private: false });
    
    const queryClient = useQueryClient();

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

    const { data: boards = [], isLoading } = useQuery({
        queryKey: ['boards', user?.email],
        queryFn: () => localClient.entities.Board.filter({ created_by: user.email }, '-created_date'),
        enabled: !!user?.email
    });

    const { data: allPosts = [] } = useQuery({
        queryKey: ['allPosts'],
        queryFn: () => localClient.entities.Post.filter({ type: { $ne: 'story' } }, '-created_date', 100)
    });

    const createMutation = useMutation({
        mutationFn: (data) => localClient.entities.Board.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries(['boards']);
            setShowCreate(false);
            setFormData({ name: '', description: '', is_private: false });
        }
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }) => localClient.entities.Board.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries(['boards']);
            setEditingBoard(null);
            setFormData({ name: '', description: '', is_private: false });
        }
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => localClient.entities.Board.delete(id),
        onSuccess: () => queryClient.invalidateQueries(['boards'])
    });

    const getBoardCovers = (board) => {
        if (!board.post_ids || board.post_ids.length === 0) return [];
        return allPosts
            .filter(p => board.post_ids.includes(p.id))
            .slice(0, 4)
            .map(p => p.thumbnail_url || p.media_url);
    };

    const handleSubmit = () => {
        if (editingBoard) {
            updateMutation.mutate({ id: editingBoard.id, data: formData });
        } else {
            createMutation.mutate({ ...formData, post_ids: [] });
        }
    };

    const openEdit = (board) => {
        setEditingBoard(board);
        setFormData({
            name: board.name,
            description: board.description || '',
            is_private: board.is_private || false
        });
    };

    return (
        <div className="min-h-screen bg-[var(--bg-main)]">
            {/* Header */}
            <header className="sticky top-0 z-40 bg-[rgb(var(--bg-rgb)/0.85)] backdrop-blur-xl border-b border-stone-200 p-4">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <h1 className="text-2xl font-bold text-stone-800">My Boards</h1>
                    <Button
                        onClick={() => setShowCreate(true)}
                        className="bg-[rgb(var(--accent-rgb))] hover:bg-[rgb(var(--accent-dark-rgb))] rounded-xl"
                    >
                        <Plus className="w-4 h-4 mr-2" />
                        New Board
                    </Button>
                </div>
            </header>

            <div className="max-w-7xl mx-auto px-4 py-6">
                {isLoading ? (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {[...Array(4)].map((_, i) => (
                            <div key={i} className="aspect-square rounded-2xl shimmer" />
                        ))}
                    </div>
                ) : boards.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                        <div className="w-20 h-20 rounded-full bg-stone-100 flex items-center justify-center mb-4">
                            <Image className="w-8 h-8 text-stone-400" />
                        </div>
                        <h3 className="text-lg font-medium text-stone-800 mb-2">No boards yet</h3>
                        <p className="text-stone-500 max-w-sm mb-6">
                            Create your first board to start saving your favorite content
                        </p>
                        <Button onClick={() => setShowCreate(true)} className="bg-[rgb(var(--accent-rgb))] hover:bg-[rgb(var(--accent-dark-rgb))] rounded-xl">
                            <Plus className="w-4 h-4 mr-2" />
                            Create Board
                        </Button>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        <AnimatePresence>
                            {boards.map((board, index) => {
                                const covers = getBoardCovers(board);
                                return (
                                    <motion.div
                                        key={board.id}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, scale: 0.9 }}
                                        transition={{ delay: index * 0.05 }}
                                        className="group relative"
                                    >
                                        <Link to={createPageUrl('BoardDetail') + `?id=${board.id}`}>
                                            <div className="aspect-square rounded-2xl overflow-hidden bg-white border border-stone-200/50 hover:border-[rgb(var(--accent-rgb)/0.3)] transition-all">
                                                {covers.length > 0 ? (
                                                    <div className="grid grid-cols-2 gap-0.5 h-full">
                                                        {covers.map((cover, i) => (
                                                            <div key={i} className="relative overflow-hidden">
                                                                <img
                                                                    src={cover}
                                                                    alt=""
                                                                    className="w-full h-full object-cover"
                                                                />
                                                            </div>
                                                        ))}
                                                        {covers.length < 4 && [...Array(4 - covers.length)].map((_, i) => (
                                                            <div key={`empty-${i}`} className="bg-stone-100" />
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center bg-stone-100">
                                                        <Image className="w-10 h-10 text-stone-400" />
                                                    </div>
                                                )}
                                            </div>
                                        </Link>

                                        <div className="mt-3 flex items-start justify-between">
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <h3 className="font-semibold text-stone-800 truncate">{board.name}</h3>
                                                    {board.is_private && <Lock className="w-3 h-3 text-stone-500 flex-shrink-0" />}
                                                </div>
                                                <p className="text-sm text-stone-500">{board.post_ids?.length || 0} pins</p>
                                            </div>
                                            
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <button className="p-1 hover:bg-stone-100 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <MoreVertical className="w-4 h-4 text-stone-500" />
                                                    </button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent className="bg-white border-stone-200">
                                                    <DropdownMenuItem 
                                                        onClick={() => openEdit(board)}
                                                        className="text-stone-800 hover:bg-stone-100 cursor-pointer"
                                                    >
                                                        <Pencil className="w-4 h-4 mr-2" />
                                                        Edit
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem 
                                                        onClick={() => deleteMutation.mutate(board.id)}
                                                        className="text-red-600 hover:bg-stone-100 cursor-pointer"
                                                    >
                                                        <Trash2 className="w-4 h-4 mr-2" />
                                                        Delete
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </AnimatePresence>
                    </div>
                )}
            </div>

            {/* Create/Edit Dialog */}
            <Dialog open={showCreate || !!editingBoard} onOpenChange={(open) => {
                if (!open) {
                    setShowCreate(false);
                    setEditingBoard(null);
                    setFormData({ name: '', description: '', is_private: false });
                }
            }}>
                <DialogContent className="bg-white border-stone-200 text-stone-800">
                    <DialogHeader>
                        <DialogTitle>{editingBoard ? 'Edit Board' : 'Create Board'}</DialogTitle>
                    </DialogHeader>
                    
                    <div className="space-y-4 pt-4">
                        <div>
                            <Label className="text-stone-500">Name</Label>
                            <Input
                                value={formData.name}
                                onChange={(e) => setFormData({...formData, name: e.target.value})}
                                placeholder="My Board"
                                className="mt-2 bg-stone-100 border-stone-300 text-stone-800"
                            />
                        </div>
                        
                        <div>
                            <Label className="text-stone-500">Description</Label>
                            <Textarea
                                value={formData.description}
                                onChange={(e) => setFormData({...formData, description: e.target.value})}
                                placeholder="What's this board about?"
                                className="mt-2 bg-stone-100 border-stone-300 text-stone-800"
                            />
                        </div>
                        
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                {formData.is_private ? (
                                    <Lock className="w-4 h-4 text-stone-500" />
                                ) : (
                                    <Globe className="w-4 h-4 text-stone-500" />
                                )}
                                <span className="text-sm text-stone-700">
                                    {formData.is_private ? 'Private board' : 'Public board'}
                                </span>
                            </div>
                            <Switch
                                checked={formData.is_private}
                                onCheckedChange={(checked) => setFormData({...formData, is_private: checked})}
                            />
                        </div>
                        
                        <Button
                            onClick={handleSubmit}
                            disabled={!formData.name || createMutation.isLoading || updateMutation.isLoading}
                            className="w-full bg-[rgb(var(--accent-rgb))] hover:bg-[rgb(var(--accent-dark-rgb))]"
                        >
                            {editingBoard ? 'Save Changes' : 'Create Board'}
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}