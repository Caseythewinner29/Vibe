import React, { useState, useEffect } from 'react';
import { localClient } from '@/api/localClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { UserPlus, MessageCircle, Check, X, Users, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '../utils';

export default function Friends() {
    const [user, setUser] = useState(null);
    const [searchEmail, setSearchEmail] = useState('');
    const [groupName, setGroupName] = useState('');
    const [selectedMembers, setSelectedMembers] = useState([]);
    const navigate = useNavigate();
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

    const { data: friendships = [] } = useQuery({
        queryKey: ['friendships', user?.email],
        queryFn: async () => {
            const sent = await localClient.entities.Friendship.filter({ user_email: user.email });
            const received = await localClient.entities.Friendship.filter({ friend_email: user.email });
            return [...sent, ...received];
        },
        enabled: Boolean(user?.email)
    });

    const { data: allUsers = [] } = useQuery({
        queryKey: ['all-users'],
        queryFn: () => localClient.entities.User.list(),
    });

    const { data: groupChats = [] } = useQuery({
        queryKey: ['group-chats', user?.email],
        queryFn: async () => {
            const groups = await localClient.entities.GroupChat.list();
            return groups.filter(g => g.member_emails?.includes(user.email));
        },
        enabled: Boolean(user?.email)
    });

    const sendRequestMutation = useMutation({
        mutationFn: (friendEmail) => {
            localClient.entities.Friendship.create({
                user_email: user.email,
                friend_email: friendEmail,
                status: 'pending'
            });
            localClient.entities.Notification.create({
                user_email: friendEmail,
                type: 'friend_request',
                title: 'New friend request',
                content: `${user.username || user.full_name || user.email} wants to be your friend`,
                from_user_email: user.email,
                action_url: '/Friends'
            });
        },
        onSuccess: () => queryClient.invalidateQueries(['friendships'])
    });

    const acceptRequestMutation = useMutation({
        mutationFn: (id) => localClient.entities.Friendship.update(id, { status: 'accepted' }),
        onSuccess: () => queryClient.invalidateQueries(['friendships'])
    });

    const deleteRequestMutation = useMutation({
        mutationFn: (id) => localClient.entities.Friendship.delete(id),
        onSuccess: () => queryClient.invalidateQueries(['friendships'])
    });

    const createGroupMutation = useMutation({
        mutationFn: () => localClient.entities.GroupChat.create({
            name: groupName,
            member_emails: [user.email, ...selectedMembers]
        }),
        onSuccess: () => {
            queryClient.invalidateQueries(['group-chats']);
            setGroupName('');
            setSelectedMembers([]);
        }
    });

    const pendingRequests = friendships.filter(f => 
        f.status === 'pending' && f.friend_email === user?.email
    );

    const myFriends = friendships.filter(f => 
        f.status === 'accepted' && (f.user_email === user?.email || f.friend_email === user?.email)
    ).map(f => {
        const friendEmail = f.user_email === user?.email ? f.friend_email : f.user_email;
        const friendData = allUsers.find(u => u.email === friendEmail);
        return { ...f, friendEmail, friendData };
    });

    const handleSendRequest = () => {
        if (searchEmail && searchEmail !== user?.email) {
            sendRequestMutation.mutate(searchEmail);
            setSearchEmail('');
        }
    };

    const handleCreateGroup = () => {
        if (groupName && selectedMembers.length > 0) {
            createGroupMutation.mutate();
        }
    };

    return (
        <div className="min-h-screen bg-[var(--bg-main)] py-6 px-4">
            <div className="max-w-3xl mx-auto">
                <h1 className="text-2xl font-bold text-stone-800 mb-6">Chats</h1>

                <Tabs defaultValue="friends" className="w-full">
                    <TabsList className="w-full bg-white mb-6">
                        <TabsTrigger value="friends" className="flex-1">Friends</TabsTrigger>
                        <TabsTrigger value="groups" className="flex-1">Groups</TabsTrigger>
                        <TabsTrigger value="requests" className="flex-1">
                            Requests {pendingRequests.length > 0 && `(${pendingRequests.length})`}
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="friends">
                        {/* Add Friend */}
                        <div className="bg-white rounded-2xl p-6 border border-stone-200 mb-6">
                            <h2 className="text-lg font-semibold text-stone-800 mb-4">Add Friend</h2>
                            <div className="flex gap-3">
                                <Input
                                    placeholder="Enter email or username"
                                    value={searchEmail}
                                    onChange={(e) => setSearchEmail(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSendRequest()}
                                    className="bg-stone-100 border-stone-300 text-stone-800"
                                />
                                <Button
                                    onClick={handleSendRequest}
                                    disabled={!searchEmail}
                                    className="bg-[rgb(var(--accent-rgb))] hover:bg-[rgb(var(--accent-dark-rgb))]"
                                >
                                    <UserPlus className="w-4 h-4" />
                                </Button>
                            </div>
                        </div>

                        {/* Friends List */}
                        <div className="space-y-3">
                            {myFriends.map((friend) => (
                                <motion.div
                                    key={friend.id}
                                    whileHover={{ scale: 1.02 }}
                                    className="flex items-center justify-between bg-white rounded-xl p-4 border border-stone-200 cursor-pointer"
                                    onClick={() => navigate(createPageUrl('Messages') + `?friend=${friend.friendEmail}`)}
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[rgb(var(--accent-rgb))] to-[rgb(var(--accent-rgb))] flex items-center justify-center text-lg font-bold text-white">
                                            {friend.friendData?.username?.[0]?.toUpperCase() || friend.friendData?.full_name?.[0] || friend.friendEmail?.[0]?.toUpperCase()}
                                        </div>
                                        <div>
                                            <p className="text-stone-800 font-medium">
                                                {friend.friendData?.username || friend.friendData?.full_name || friend.friendEmail}
                                            </p>
                                            <p className="text-xs text-stone-500">
                                                @{friend.friendData?.username || friend.friendEmail?.split('@')[0]}
                                            </p>
                                        </div>
                                    </div>
                                    <MessageCircle className="w-5 h-5 text-[rgb(var(--accent-rgb))]" />
                                </motion.div>
                            ))}
                        </div>
                    </TabsContent>

                    <TabsContent value="groups">
                        {/* Create Group */}
                        <div className="bg-white rounded-2xl p-6 border border-stone-200 mb-6">
                            <h2 className="text-lg font-semibold text-stone-800 mb-4">Create Group</h2>
                            <Input
                                placeholder="Group name"
                                value={groupName}
                                onChange={(e) => setGroupName(e.target.value)}
                                className="bg-stone-100 border-stone-300 text-stone-800 mb-3"
                            />
                            <div className="space-y-2 mb-3">
                                {myFriends.map((friend) => (
                                    <label key={friend.friendEmail} className="flex items-center gap-3 p-2 hover:bg-stone-100 rounded-lg cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={selectedMembers.includes(friend.friendEmail)}
                                            onChange={(e) => {
                                                if (e.target.checked) {
                                                    setSelectedMembers([...selectedMembers, friend.friendEmail]);
                                                } else {
                                                    setSelectedMembers(selectedMembers.filter(m => m !== friend.friendEmail));
                                                }
                                            }}
                                            className="w-4 h-4"
                                        />
                                        <span className="text-stone-800 text-sm">{friend.friendData?.username || friend.friendData?.full_name}</span>
                                    </label>
                                ))}
                            </div>
                            <Button
                                onClick={handleCreateGroup}
                                disabled={!groupName || selectedMembers.length === 0}
                                className="w-full bg-[rgb(var(--accent-rgb))] hover:bg-[rgb(var(--accent-dark-rgb))]"
                            >
                                <Plus className="w-4 h-4 mr-2" />
                                Create Group
                            </Button>
                        </div>

                        {/* Groups List */}
                        <div className="space-y-3">
                            {groupChats.map((group) => (
                                <motion.div
                                    key={group.id}
                                    whileHover={{ scale: 1.02 }}
                                    className="flex items-center gap-3 bg-white rounded-xl p-4 border border-stone-200 cursor-pointer"
                                >
                                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[rgb(var(--accent-rgb))] to-[rgb(var(--accent-rgb))] flex items-center justify-center">
                                        <Users className="w-6 h-6 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-stone-800 font-medium">{group.name}</p>
                                        <p className="text-xs text-stone-500">{group.member_emails?.length} members</p>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </TabsContent>

                    <TabsContent value="requests">
                        {pendingRequests.length === 0 ? (
                            <p className="text-center text-stone-500 py-8">No pending requests</p>
                        ) : (
                            <div className="space-y-3">
                                {pendingRequests.map((request) => {
                                    const requestUser = allUsers.find(u => u.email === request.user_email);
                                    return (
                                        <div key={request.id} className="flex items-center justify-between bg-white rounded-xl p-4 border border-stone-200">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[rgb(var(--accent-rgb))] to-[rgb(var(--accent-rgb))] flex items-center justify-center text-sm font-bold text-white">
                                                    {requestUser?.username?.[0]?.toUpperCase() || requestUser?.full_name?.[0] || requestUser?.email?.[0]?.toUpperCase()}
                                                </div>
                                                <div>
                                                    <p className="text-stone-800 font-medium">{requestUser?.username || requestUser?.full_name || requestUser?.email}</p>
                                                    <p className="text-xs text-stone-500">@{requestUser?.username || requestUser?.email?.split('@')[0]}</p>
                                                </div>
                                            </div>
                                            <div className="flex gap-2">
                                                <Button
                                                    size="sm"
                                                    onClick={() => acceptRequestMutation.mutate(request.id)}
                                                    className="bg-[rgb(var(--accent-rgb))] hover:bg-[rgb(var(--accent-dark-rgb))]"
                                                >
                                                    <Check className="w-4 h-4" />
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() => deleteRequestMutation.mutate(request.id)}
                                                    className="border-stone-300 hover:bg-stone-100"
                                                >
                                                    <X className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    );
}