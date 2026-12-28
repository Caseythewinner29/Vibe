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
            <DialogContent className="bg-zinc-900 border-zinc-800 text-white max-w-md">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Repeat2 className="w-5 h-5 text-violet-400" />
                        Repost
                    </DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                    {post && (
                        <div className="bg-zinc-800/50 rounded-xl p-3 border border-zinc-700">
                            <div className="flex items-center gap-2 mb-2">
                                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-xs font-bold">
                                    {post.author_name?.[0]?.toUpperCase() || 'A'}
                                </div>
                                <span className="text-sm text-zinc-400">{post.author_name || 'Anonymous'}</span>
                            </div>
                            <p className="text-sm text-white line-clamp-2">{post.title}</p>
                        </div>
                    )}
                    <Textarea
                        placeholder="Add a caption (optional)"
                        value={caption}
                        onChange={(e) => setCaption(e.target.value)}
                        className="bg-zinc-800 border-zinc-700 text-white resize-none"
                        rows={3}
                    />
                    <div className="flex gap-3">
                        <Button
                            onClick={onClose}
                            variant="outline"
                            className="flex-1 border-zinc-700 hover:bg-zinc-800"
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={handleRepost}
                            disabled={isLoading}
                            className="flex-1 bg-violet-500 hover:bg-violet-600"
                        >
                            {isLoading ? 'Reposting...' : 'Repost'}
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}