import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Repeat2 } from 'lucide-react';

export default function RepostDialog({ open, onClose, post, onRepost }) {
    const [caption, setCaption] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleRepost = async () => {
        setIsLoading(true);
        await onRepost(caption);
        setIsLoading(false);
        setCaption('');
        onClose();
    };

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="bg-white border-stone-200 text-stone-800 max-w-md">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Repeat2 className="w-5 h-5 text-[rgb(var(--accent-rgb))]" />
                        Repost
                    </DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                    {post && (
                        <div className="bg-stone-100 rounded-xl p-3 border border-stone-300">
                            <div className="flex items-center gap-2 mb-2">
                                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[rgb(var(--accent-rgb))] to-[rgb(var(--accent-rgb))] flex items-center justify-center text-xs font-bold text-white">
                                    {post.author_name?.[0]?.toUpperCase() || 'A'}
                                </div>
                                <span className="text-sm text-stone-500">{post.author_name || 'Anonymous'}</span>
                            </div>
                            <p className="text-sm text-stone-800 line-clamp-2">{post.title}</p>
                        </div>
                    )}
                    <Textarea
                        placeholder="Add a caption (optional)"
                        value={caption}
                        onChange={(e) => setCaption(e.target.value)}
                        className="bg-stone-100 border-stone-300 text-stone-800 resize-none"
                        rows={3}
                    />
                    <div className="flex gap-3">
                        <Button
                            onClick={onClose}
                            variant="outline"
                            className="flex-1 border-stone-300 hover:bg-stone-100"
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleRepost}
                            disabled={isLoading}
                            className="flex-1 bg-[rgb(var(--accent-rgb))] hover:bg-[rgb(var(--accent-dark-rgb))]"
                        >
                            {isLoading ? 'Reposting...' : 'Repost'}
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}