import React, { useState, useEffect } from 'react';
import { localClient } from '@/api/localClient';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, CheckCircle2, Circle, Clock, AlertCircle, Trash2, Edit2, Calendar as CalendarIcon, List, Timer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { format, isSameDay } from 'date-fns';
import Calendar from '../components/tasks/Calendar';
import PomodoroTimer from '../components/tasks/PomodoroTimer';

export default function Tasks() {
    const [user, setUser] = useState(null);
    const [showDialog, setShowDialog] = useState(false);
    const [editingTask, setEditingTask] = useState(null);
    const [viewMode, setViewMode] = useState('list'); // 'list' or 'calendar'
    const [selectedDay, setSelectedDay] = useState(null);
    const [showPomodoro, setShowPomodoro] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        priority: 'medium',
        status: 'todo',
        due_date: ''
    });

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

    const { data: tasks = [] } = useQuery({
        queryKey: ['tasks', user?.email],
        queryFn: () => localClient.entities.Task.filter({ created_by: user.email }, '-created_date'),
        enabled: !!user?.email
    });

    const createMutation = useMutation({
        mutationFn: (data) => localClient.entities.Task.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries(['tasks']);
            setShowDialog(false);
            resetForm();
        }
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }) => localClient.entities.Task.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries(['tasks']);
            setShowDialog(false);
            resetForm();
        }
    });

    const deleteMutation = useMutation({
        mutationFn: (id) => localClient.entities.Task.delete(id),
        onSuccess: () => queryClient.invalidateQueries(['tasks'])
    });

    const resetForm = () => {
        setFormData({ title: '', description: '', priority: 'medium', status: 'todo', due_date: '' });
        setEditingTask(null);
    };

    const handleSubmit = () => {
        if (!formData.title) return;
        
        if (editingTask) {
            updateMutation.mutate({ id: editingTask.id, data: formData });
        } else {
            createMutation.mutate(formData);
        }
    };

    const handleEdit = (task) => {
        setEditingTask(task);
        setFormData({
            title: task.title,
            description: task.description || '',
            priority: task.priority,
            status: task.status,
            due_date: task.due_date || ''
        });
        setShowDialog(true);
    };

    const toggleStatus = (task) => {
        const newStatus = task.status === 'done' ? 'todo' : 'done';
        updateMutation.mutate({ 
            id: task.id, 
            data: { ...task, status: newStatus, completed: newStatus === 'done' }
        });
    };

    const priorityColors = {
        low: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
        medium: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
        high: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
        urgent: 'bg-red-500/20 text-red-400 border-red-500/30'
    };

    const priorityIcons = {
        low: <Circle className="w-4 h-4" />,
        medium: <Clock className="w-4 h-4" />,
        high: <AlertCircle className="w-4 h-4" />,
        urgent: <AlertCircle className="w-4 h-4 animate-pulse" />
    };

    const urgentTasks = tasks.filter(t => t.status !== 'done').sort((a, b) => {
        const priority = { urgent: 4, high: 3, medium: 2, low: 1 };
        return (priority[b.priority] || 0) - (priority[a.priority] || 0);
    });

    const handleDayClick = (day) => {
        setSelectedDay(day);
        const tasksForDay = tasks.filter(task => 
            task.due_date && isSameDay(new Date(task.due_date), day)
        );
        if (tasksForDay.length === 0) {
            setFormData({ ...formData, due_date: format(day, 'yyyy-MM-dd') });
            setShowDialog(true);
        }
    };

    const displayTasks = selectedDay 
        ? tasks.filter(task => task.due_date && isSameDay(new Date(task.due_date), selectedDay))
        : tasks;

    return (
        <div className="min-h-screen bg-[#0A0A0B] py-6 px-4">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-white mb-1">Tasks</h1>
                        <p className="text-zinc-500 text-sm">
                            {urgentTasks.length} active tasks
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button
                            onClick={() => setShowPomodoro(!showPomodoro)}
                            variant="outline"
                            className={`border-zinc-700 hover:bg-zinc-800 rounded-xl text-zinc-300 ${
                                showPomodoro ? 'bg-zinc-800' : ''
                            }`}
                            style={showPomodoro ? { 
                                color: `rgb(var(--theme-primary))`,
                                borderColor: `rgba(var(--theme-primary), 0.3)`
                            } : {}}
                        >
                            <Timer className="w-4 h-4 mr-2" />
                            <span className="text-sm font-medium">Pomodoro</span>
                        </Button>
                        <div className="flex bg-zinc-900/50 rounded-xl p-1 border border-zinc-800">
                            <button
                                onClick={() => {
                                    setViewMode('list');
                                    setSelectedDay(null);
                                }}
                                className={`p-2 rounded-lg transition-colors ${
                                    viewMode === 'list' 
                                        ? 'text-white' 
                                        : 'text-zinc-500 hover:text-white'
                                }`}
                                style={viewMode === 'list' ? { 
                                    backgroundColor: `rgb(var(--theme-primary))`
                                } : {}}
                            >
                                <List className="w-4 h-4" />
                            </button>
                            <button
                                onClick={() => setViewMode('calendar')}
                                className={`p-2 rounded-lg transition-colors ${
                                    viewMode === 'calendar' 
                                        ? 'text-white' 
                                        : 'text-zinc-500 hover:text-white'
                                }`}
                                style={viewMode === 'calendar' ? { 
                                    backgroundColor: `rgb(var(--theme-primary))`
                                } : {}}
                            >
                                <CalendarIcon className="w-4 h-4" />
                            </button>
                        </div>
                        <Button
                            onClick={() => {
                                resetForm();
                                setShowDialog(true);
                            }}
                            className="rounded-xl text-white"
                            style={{ 
                                backgroundColor: `rgb(var(--theme-primary))`,
                            }}
                            onMouseEnter={(e) => e.target.style.opacity = '0.9'}
                            onMouseLeave={(e) => e.target.style.opacity = '1'}
                        >
                            <Plus className="w-4 h-4 mr-2" />
                            New Task
                        </Button>
                    </div>
                </div>

                {/* Pomodoro Timer */}
                <AnimatePresence>
                    {showPomodoro && (
                        <motion.div 
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="mb-6 overflow-hidden"
                        >
                            <PomodoroTimer />
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Calendar View */}
                {viewMode === 'calendar' && (
                    <Calendar tasks={tasks} onDayClick={handleDayClick} />
                )}

                {/* Day Filter */}
                {selectedDay && viewMode === 'list' && (
                    <div className="mb-4 flex items-center justify-between rounded-xl p-3 border" style={{
                        backgroundColor: `rgba(var(--theme-primary), 0.1)`,
                        borderColor: `rgba(var(--theme-primary), 0.3)`
                    }}>
                        <span className="text-sm" style={{ color: `rgb(var(--theme-primary))` }}>
                            Showing tasks for {format(selectedDay, 'MMMM d, yyyy')}
                        </span>
                        <button
                            onClick={() => setSelectedDay(null)}
                            className="text-xs underline"
                            style={{ color: `rgb(var(--theme-primary))` }}
                        >
                            Clear filter
                        </button>
                    </div>
                )}

                {/* Tasks List */}
                {viewMode === 'list' && (
                    <div className="space-y-3">
                        <AnimatePresence>
                            {displayTasks.map((task) => (
                            <motion.div
                                key={task.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                whileHover={{ y: -2 }}
                                className="bg-gradient-to-br from-zinc-900/80 to-zinc-900/50 backdrop-blur-sm rounded-2xl p-5 border border-zinc-700/50 transition-all"
                                style={task.status !== 'done' ? {
                                    borderColor: 'rgb(39, 39, 42)'
                                } : {}}
                                onMouseEnter={(e) => {
                                    if (task.status !== 'done') {
                                        e.currentTarget.style.borderColor = `rgba(var(--theme-primary), 0.3)`;
                                        e.currentTarget.style.boxShadow = `0 20px 25px -5px rgba(var(--theme-primary), 0.05)`;
                                    }
                                }}
                                onMouseLeave={(e) => {
                                    if (task.status !== 'done') {
                                        e.currentTarget.style.borderColor = 'rgb(39, 39, 42)';
                                        e.currentTarget.style.boxShadow = 'none';
                                    }
                                }}
                            >
                                <div className="flex items-start gap-3">
                                    <button
                                        onClick={() => toggleStatus(task)}
                                        className="mt-1"
                                    >
                                        {task.status === 'done' ? (
                                            <CheckCircle2 className="w-5 h-5 text-green-500" />
                                        ) : (
                                            <Circle className="w-5 h-5 text-zinc-600 hover:text-zinc-400" />
                                        )}
                                    </button>
                                    
                                    <div className="flex-1 min-w-0">
                                        <h3 className={`font-medium mb-1 ${
                                            task.status === 'done' ? 'text-zinc-600 line-through' : 'text-white'
                                        }`}>
                                            {task.title}
                                        </h3>
                                        {task.description && (
                                            <p className="text-sm text-zinc-500 mb-2">{task.description}</p>
                                        )}
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <span className={`text-xs px-2 py-1 rounded-lg border flex items-center gap-1 ${priorityColors[task.priority]}`}>
                                                {priorityIcons[task.priority]}
                                                {task.priority}
                                            </span>
                                            {task.due_date && (
                                                <span className="text-xs text-zinc-500">
                                                    Due {format(new Date(task.due_date), 'MMM d')}
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => handleEdit(task)}
                                            className="p-2 hover:bg-zinc-800 rounded-lg text-zinc-500 hover:text-white transition-colors"
                                        >
                                            <Edit2 className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() => deleteMutation.mutate(task.id)}
                                            className="p-2 hover:bg-red-500/20 rounded-lg text-zinc-500 hover:text-red-400 transition-colors"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                )}

                {displayTasks.length === 0 && viewMode === 'list' && selectedDay && (
                    <div className="text-center py-12 bg-zinc-900/30 rounded-xl border border-zinc-800">
                        <p className="text-zinc-500">No tasks for this day</p>
                    </div>
                )}

                {tasks.length === 0 && viewMode === 'list' && (
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="text-center py-20"
                    >
                        <div className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-4 border" style={{
                            background: `linear-gradient(to bottom right, rgba(var(--theme-primary), 0.2), rgba(var(--theme-secondary), 0.2))`,
                            borderColor: `rgba(var(--theme-primary), 0.3)`
                        }}>
                            <CheckCircle2 className="w-10 h-10" style={{ color: `rgb(var(--theme-primary))` }} />
                        </div>
                        <h3 className="text-xl font-bold text-white mb-2">All Clear! ✨</h3>
                        <p className="text-zinc-400 text-sm mb-6">You're all caught up. Create a new task to stay organized!</p>
                        <Button
                            onClick={() => {
                                resetForm();
                                setShowDialog(true);
                            }}
                            className="text-white"
                            style={{
                                background: `linear-gradient(to right, rgb(var(--theme-primary)), rgb(var(--theme-secondary)))`
                            }}
                        >
                            <Plus className="w-4 h-4 mr-2" />
                            Create Your First Task
                        </Button>
                    </motion.div>
                )}

                {/* Create/Edit Dialog */}
                <Dialog open={showDialog} onOpenChange={setShowDialog}>
                    <DialogContent className="bg-zinc-900 border-zinc-800 text-white">
                        <DialogHeader>
                            <DialogTitle>{editingTask ? 'Edit Task' : 'New Task'}</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                            <div>
                                <Input
                                    placeholder="Task title"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    className="bg-zinc-800 border-zinc-700 text-white"
                                />
                            </div>
                            <div>
                                <Textarea
                                    placeholder="Description (optional)"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    className="bg-zinc-800 border-zinc-700 text-white"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <Select
                                    value={formData.priority}
                                    onValueChange={(value) => setFormData({ ...formData, priority: value })}
                                >
                                    <SelectTrigger className="bg-zinc-800 border-zinc-700 text-white">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent className="bg-zinc-800 border-zinc-700">
                                        <SelectItem value="low">Low</SelectItem>
                                        <SelectItem value="medium">Medium</SelectItem>
                                        <SelectItem value="high">High</SelectItem>
                                        <SelectItem value="urgent">Urgent</SelectItem>
                                    </SelectContent>
                                </Select>
                                <Input
                                    type="date"
                                    value={formData.due_date}
                                    onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                                    className="bg-zinc-800 border-zinc-700 text-white"
                                />
                            </div>
                            <div className="flex gap-3 pt-4">
                                <Button
                                    onClick={() => {
                                        setShowDialog(false);
                                        resetForm();
                                    }}
                                    variant="outline"
                                    className="flex-1 border-zinc-700 hover:bg-zinc-800"
                                >
                                    Cancel
                                </Button>
                                <Button
                                    onClick={handleSubmit}
                                    disabled={!formData.title}
                                    className="flex-1 text-white"
                                    style={{
                                        backgroundColor: `rgb(var(--theme-primary))`
                                    }}
                                    onMouseEnter={(e) => e.target.style.opacity = '0.9'}
                                    onMouseLeave={(e) => e.target.style.opacity = '1'}
                                >
                                    {editingTask ? 'Update' : 'Create'}
                                </Button>
                            </div>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>
        </div>
    );
}