import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, isToday, addMonths, subMonths } from 'date-fns';

export default function Calendar({ tasks, onDayClick }) {
    const [currentMonth, setCurrentMonth] = useState(new Date());

    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

    const getTasksForDay = (day) => {
        return tasks.filter(task => 
            task.due_date && isSameDay(new Date(task.due_date), day)
        );
    };

    const priorityColors = {
        low: 'bg-[rgb(var(--accent-rgb))]',
        medium: 'bg-amber-500',
        high: 'bg-orange-500',
        urgent: 'bg-red-600'
    };

    // Fill in empty days at the start
    const firstDayOfWeek = monthStart.getDay();
    const emptyDays = Array(firstDayOfWeek).fill(null);

    return (
        <div className="bg-white rounded-2xl p-6 border border-stone-200">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-stone-800">
                    {format(currentMonth, 'MMMM yyyy')}
                </h2>
                <div className="flex gap-2">
                    <button
                        onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                        className="p-2 hover:bg-stone-100 rounded-lg text-stone-500 hover:text-stone-800 transition-colors"
                    >
                        <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                        onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                        className="p-2 hover:bg-stone-100 rounded-lg text-stone-500 hover:text-stone-800 transition-colors"
                    >
                        <ChevronRight className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {/* Weekday headers */}
            <div className="grid grid-cols-7 gap-2 mb-2">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                    <div key={day} className="text-center text-xs font-medium text-stone-500 py-2">
                        {day}
                    </div>
                ))}
            </div>

            {/* Calendar grid */}
            <div className="grid grid-cols-7 gap-2">
                {emptyDays.map((_, i) => (
                    <div key={`empty-${i}`} className="aspect-square" />
                ))}
                {days.map((day) => {
                    const dayTasks = getTasksForDay(day);
                    const isCurrentDay = isToday(day);
                    
                    return (
                        <motion.button
                            key={day.toString()}
                            onClick={() => onDayClick?.(day)}
                            className={`aspect-square rounded-xl p-2 flex flex-col items-center justify-start transition-all ${
                                isCurrentDay
                                    ? 'bg-[rgb(var(--accent-rgb)/0.2)] border-2 border-[rgb(var(--accent-rgb))]'
                                    : 'bg-stone-100 hover:bg-stone-100 border border-transparent'
                            }`}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                        >
                            <span className={`text-sm font-medium mb-1 ${
                                isCurrentDay ? 'text-[rgb(var(--accent-rgb))]' : 'text-stone-800'
                            }`}>
                                {format(day, 'd')}
                            </span>
                            {dayTasks.length > 0 && (
                                <div className="flex gap-0.5 flex-wrap justify-center">
                                    {dayTasks.slice(0, 3).map((task, i) => (
                                        <div
                                            key={i}
                                            className={`w-1.5 h-1.5 rounded-full ${priorityColors[task.priority] || 'bg-stone-400'}`}
                                        />
                                    ))}
                                    {dayTasks.length > 3 && (
                                        <span className="text-[8px] text-stone-500">+{dayTasks.length - 3}</span>
                                    )}
                                </div>
                            )}
                        </motion.button>
                    );
                })}
            </div>

            {/* Legend */}
            <div className="flex items-center gap-4 mt-6 pt-4 border-t border-stone-200">
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-[rgb(var(--accent-rgb))]" />
                    <span className="text-xs text-stone-500">Low</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-amber-500" />
                    <span className="text-xs text-stone-500">Medium</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-orange-500" />
                    <span className="text-xs text-stone-500">High</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-red-600" />
                    <span className="text-xs text-stone-500">Urgent</span>
                </div>
            </div>
        </div>
    );
}