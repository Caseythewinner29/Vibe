import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Play, Pause, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';

export default function PomodoroTimer() {
    const [workTime, setWorkTime] = useState(25);
    const [breakTime, setBreakTime] = useState(5);
    const [sessionsBeforeLongBreak, setSessionsBeforeLongBreak] = useState(4);
    const [mode, setMode] = useState('work');
    const [timeLeft, setTimeLeft] = useState(workTime * 60);
    const [isRunning, setIsRunning] = useState(false);
    const [sessions, setSessions] = useState(0);
    const [isMuted, setIsMuted] = useState(true);
    const intervalRef = useRef(null);

    useEffect(() => {
        if (!isRunning) {
            setTimeLeft(mode === 'work' ? workTime * 60 : breakTime * 60);
        }
    }, [workTime, breakTime, mode, isRunning]);

    useEffect(() => {
        if (isRunning && timeLeft > 0) {
            intervalRef.current = setInterval(() => {
                setTimeLeft(prev => {
                    if (prev <= 1) {
                        handleTimerComplete();
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        } else {
            if (intervalRef.current) clearInterval(intervalRef.current);
        }

        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, [isRunning, timeLeft]);

    const handleTimerComplete = () => {
        if (!isMuted) {
            const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBjiP1/LNeSoFJHfH8N2RQAoUXrTp66hVFApGn+DyvmwhBjiP1/LNeSoFJHfH8N2RQAoUXrTp66hVFApGn+DyvmwhBjiP1/LNeSoFJHfH8N2RQAoUXrTp66hVFApGn+DyvmwhBjiP1/LNeSoFJHfH8N2RQAoUXrTp66hVFApGn+DyvmwhBjiP1/LNeSoFJHfH8N2RQAoUXrTp66hVFApGn+DyvmwhBjiP1/LNeSoFJHfH8N2RQAoUXrTp66hVFApGn+DyvmwhBjiP1/LNeSoFJHfH8N2RQAoUXrTp66hVFApGn+DyvmwhBjiP1/LNeSoFJHfH8N2RQAoUXrTp66hVFApGn+DyvmwhBjiP1/LNeSoFJHfH8N2RQAoUXrTp66hVFApGn+DyvmwhBjiP1/LNeSoFJHfH8N2RQAoUXrTp66hVFApGn+DyvmwhBjiP1/LNeSoFJHfH8N2RQAoUXrTp66hVFApGn+DyvmwhBjiP1/LNeSoFJHfH8N2RQAoUXrTp66hVFApGn+DyvmwhBjiP1/LNeSoFJHfH8N2RQAoUXrTp66hVFApGn+DyvmwhBjiP1/LNeSoFJHfH8N2RQAoUXrTp66hVFApGn+DyvmwhBjiP1/LNeSoFJHfH8N2RQAoUXrTp66hVFApGn+DyvmwhBjiP1/LNeSoFJHfH8N2RQAoUXrTp66hVFApGn+DyvmwhBjiP1/LNeSoFJHfH8N2RQAoUXrTp66hVFApGn+DyvmwhBjiP1/LNeSoFJHfH8N2RQAoUXrTp66hVFApGn+DyvmwhBjiP1/LNeSoFJHfH8N2RQAoUXrTp66hVFApGn+DyvmwhBjiP1/LNeSoFJHfH8N2RQAoUXrTp66hVFApGn+DyvmwhBjiP1/LNeSoFJHfH8N2RQAoUXrTp66hVFApGn+Dyv2wh');
            audio.play().catch(() => {});
        }
        
        setIsRunning(false);
        
        if (mode === 'work') {
            const newSessions = sessions + 1;
            setSessions(newSessions);
            setMode('break');
            setTimeLeft(breakTime * 60);
        } else {
            setMode('work');
            setTimeLeft(workTime * 60);
        }
    };

    const toggleTimer = () => {
        setIsRunning(!isRunning);
    };

    const resetTimer = () => {
        setIsRunning(false);
        setSessions(0);
        setMode('work');
        setTimeLeft(workTime * 60);
    };

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const getBubbleColor = () => {
        if (mode === 'work') {
            return isRunning ? 'bg-[rgb(var(--accent-rgb))]' : 'bg-[rgb(var(--accent-rgb)/0.45)]';
        } else {
            return isRunning ? 'bg-[rgb(var(--accent-rgb))]' : 'bg-[rgb(var(--accent-rgb)/0.45)]';
        }
    };

    const bubbleSize = 380;

    return (
        <div className="bg-white rounded-3xl p-8 border border-stone-200">
            <h1 className="text-3xl text-center font-mono font-bold text-stone-800 mb-8">Pomodoro Bubble</h1>
            
            <div className="flex gap-8 items-center justify-center">
                {/* Left Sliders */}
                <div className="flex gap-6">
                    {/* Work Time Slider */}
                    <div className="flex flex-col items-center">
                        <p className="text-stone-500 text-center text-sm mb-3">
                            Work<br/>Time: {workTime} min
                        </p>
                        <Slider
                            value={[workTime]}
                            onValueChange={(val) => setWorkTime(val[0])}
                            min={1}
                            max={60}
                            step={1}
                            orientation="vertical"
                            className="h-48 [&_[data-slot='slider-track']]:bg-stone-200 [&_[data-slot='slider-range']]:bg-[rgb(var(--accent-rgb))] [&_[data-slot='slider-thumb']]:border-[rgb(var(--accent-rgb))]"
                            disabled={isRunning}
                        />
                    </div>

                    {/* Break Time Slider */}
                    <div className="flex flex-col items-center">
                        <p className="text-stone-500 text-center text-sm mb-3">
                            Break<br/>Time: {breakTime} min
                        </p>
                        <Slider
                            value={[breakTime]}
                            onValueChange={(val) => setBreakTime(val[0])}
                            min={1}
                            max={30}
                            step={1}
                            orientation="vertical"
                            className="h-48 [&_[data-slot='slider-track']]:bg-stone-200 [&_[data-slot='slider-range']]:bg-[rgb(var(--accent-rgb))] [&_[data-slot='slider-thumb']]:border-[rgb(var(--accent-rgb))]"
                            disabled={isRunning}
                        />
                    </div>
                </div>

                {/* Bubble */}
                <div className="flex items-center justify-center shrink-0">
                    <motion.div
                        className={`rounded-full flex items-center justify-center transition-all duration-500 ${getBubbleColor()}`}
                        style={{ width: bubbleSize, height: bubbleSize }}
                        animate={{
                            scale: isRunning ? [1, 1.02, 1] : 1,
                        }}
                        transition={{
                            duration: 2,
                            repeat: isRunning ? Infinity : 0,
                            ease: "easeInOut"
                        }}
                    >
                        <div className="text-center z-10">
                            <motion.h1 
                                className="text-6xl font-mono font-extrabold text-white drop-shadow-lg mb-2"
                                key={timeLeft}
                                initial={{ scale: 1.1 }}
                                animate={{ scale: 1 }}
                            >
                                {formatTime(timeLeft)}
                            </motion.h1>
                            <h2 className="text-white/90 text-xl font-medium">
                                {mode === 'work' ? 'Work Time' : 'Break Time'}
                            </h2>
                            <p className="text-white/70 text-sm mt-2">
                                Session {sessions + 1}
                            </p>
                        </div>
                    </motion.div>
                </div>

                {/* Right Slider */}
                <div className="flex gap-6">
                    {/* Sessions Slider */}
                    <div className="flex flex-col items-center">
                        <p className="text-stone-500 text-center text-sm mb-3">
                            Work<br/>Sessions: {sessionsBeforeLongBreak}
                        </p>
                        <Slider
                            value={[sessionsBeforeLongBreak]}
                            onValueChange={(val) => setSessionsBeforeLongBreak(val[0])}
                            min={1}
                            max={10}
                            step={1}
                            orientation="vertical"
                            className="h-48 [&_[data-slot='slider-track']]:bg-stone-200 [&_[data-slot='slider-range']]:bg-[rgb(var(--accent-rgb))] [&_[data-slot='slider-thumb']]:border-[rgb(var(--accent-rgb))]"
                            disabled={isRunning}
                        />
                    </div>
                </div>
            </div>

            {/* Controls */}
            <div className="flex justify-center gap-3 mt-8">
                <Button
                    onClick={toggleTimer}
                    className={`${
                        mode === 'work' 
                            ? 'bg-[rgb(var(--accent-rgb))] hover:bg-[rgb(var(--accent-dark-rgb))]' 
                            : 'bg-[rgb(var(--accent-rgb))] hover:bg-[rgb(var(--accent-dark-rgb))]'
                    } min-w-24`}
                >
                    {isRunning ? (
                        <>
                            <Pause className="w-4 h-4 mr-2" />
                            Pause
                        </>
                    ) : (
                        <>
                            <Play className="w-4 h-4 mr-2" />
                            Start
                        </>
                    )}
                </Button>
                <Button
                    onClick={resetTimer}
                    variant="outline"
                    className="border-stone-300 hover:bg-stone-100 text-stone-800"
                >
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Reset
                </Button>
                <Button
                    onClick={() => setIsMuted(!isMuted)}
                    variant="outline"
                    className="border-stone-300 hover:bg-stone-100 text-stone-800"
                >
                    {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </Button>
            </div>
        </div>
    );
}