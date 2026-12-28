import React, { useState, useEffect, useRef } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Phone, PhoneOff, Mic, MicOff, Video, VideoOff } from 'lucide-react';
import { motion } from 'framer-motion';
import { localClient } from '@/api/localClient';

export default function CallDialog({ open, onClose, friendName, friendEmail, userEmail, callId }) {
    const [isMuted, setIsMuted] = useState(false);
    const [isVideoOn, setIsVideoOn] = useState(true);
    const [callDuration, setCallDuration] = useState(0);
    const [localStream, setLocalStream] = useState(null);
    const [remoteStream, setRemoteStream] = useState(null);
    const localVideoRef = useRef(null);
    const remoteVideoRef = useRef(null);
    const peerConnectionRef = useRef(null);
    const [connectionStatus, setConnectionStatus] = useState('Connecting...');

    useEffect(() => {
        if (open && callId) {
            initializeCall();
            
            const interval = setInterval(() => {
                setCallDuration(prev => prev + 1);
            }, 1000);
            
            const pollInterval = setInterval(pollCallSignals, 1000);
            
            return () => {
                clearInterval(interval);
                clearInterval(pollInterval);
                cleanup();
            };
        } else {
            setCallDuration(0);
            cleanup();
        }
    }, [open, callId]);

    const initializeCall = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
            setLocalStream(stream);
            if (localVideoRef.current) {
                localVideoRef.current.srcObject = stream;
            }

            const configuration = {
                iceServers: [
                    { urls: 'stun:stun.l.google.com:19302' },
                    { urls: 'stun:stun1.l.google.com:19302' }
                ]
            };
            
            const pc = new RTCPeerConnection(configuration);
            peerConnectionRef.current = pc;

            stream.getTracks().forEach(track => pc.addTrack(track, stream));

            pc.ontrack = (event) => {
                setRemoteStream(event.streams[0]);
                if (remoteVideoRef.current) {
                    remoteVideoRef.current.srcObject = event.streams[0];
                }
                setConnectionStatus('Connected');
            };

            pc.onicecandidate = async (event) => {
                if (event.candidate && callId) {
                    const call = await localClient.entities.Call.filter({ id: callId });
                    if (call[0]) {
                        const candidates = call[0].ice_candidates || [];
                        await localClient.entities.Call.update(callId, {
                            ice_candidates: [...candidates, event.candidate.toJSON()]
                        });
                    }
                }
            };

            pc.onconnectionstatechange = () => {
                if (pc.connectionState === 'connected') {
                    setConnectionStatus('Connected');
                } else if (pc.connectionState === 'failed' || pc.connectionState === 'disconnected') {
                    setConnectionStatus('Connection lost');
                }
            };

            const calls = await localClient.entities.Call.filter({ id: callId });
            const call = calls[0];
            
            if (call.caller_email === userEmail && !call.offer) {
                const offer = await pc.createOffer();
                await pc.setLocalDescription(offer);
                await localClient.entities.Call.update(callId, { 
                    offer: offer.toJSON(),
                    status: 'ringing'
                });
            }
        } catch (err) {
            console.error('Error initializing call:', err);
            setConnectionStatus('Failed to connect');
        }
    };

    const pollCallSignals = async () => {
        if (!callId || !peerConnectionRef.current) return;

        try {
            const calls = await localClient.entities.Call.filter({ id: callId });
            const call = calls[0];
            
            if (!call || call.status === 'ended' || call.status === 'declined') {
                onClose();
                return;
            }

            const pc = peerConnectionRef.current;

            if (call.receiver_email === userEmail && call.offer && !pc.remoteDescription) {
                await pc.setRemoteDescription(new RTCSessionDescription(call.offer));
                const answer = await pc.createAnswer();
                await pc.setLocalDescription(answer);
                await localClient.entities.Call.update(callId, { 
                    answer: answer.toJSON(),
                    status: 'active'
                });
            }

            if (call.caller_email === userEmail && call.answer && !pc.remoteDescription) {
                await pc.setRemoteDescription(new RTCSessionDescription(call.answer));
                await localClient.entities.Call.update(callId, { status: 'active' });
            }

            if (call.ice_candidates && call.ice_candidates.length > 0) {
                for (const candidate of call.ice_candidates) {
                    if (!pc.remoteDescription) continue;
                    try {
                        await pc.addIceCandidate(new RTCIceCandidate(candidate));
                    } catch (e) {}
                }
            }
        } catch (err) {
            console.error('Error polling signals:', err);
        }
    };

    const cleanup = () => {
        if (localStream) {
            localStream.getTracks().forEach(track => track.stop());
            setLocalStream(null);
        }
        if (peerConnectionRef.current) {
            peerConnectionRef.current.close();
            peerConnectionRef.current = null;
        }
        setRemoteStream(null);
        setConnectionStatus('Connecting...');
    };

    useEffect(() => {
        if (localStream) {
            localStream.getAudioTracks().forEach(track => {
                track.enabled = !isMuted;
            });
        }
    }, [isMuted, localStream]);

    useEffect(() => {
        if (localStream) {
            localStream.getVideoTracks().forEach(track => {
                track.enabled = isVideoOn;
            });
        }
    }, [isVideoOn, localStream]);

    const formatDuration = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="bg-white border-stone-200 max-w-2xl">
                <div className="aspect-video bg-stone-900 rounded-xl relative overflow-hidden mb-4">
                    {/* Remote video */}
                    <video
                        ref={remoteVideoRef}
                        autoPlay
                        playsInline
                        className={`w-full h-full object-cover ${remoteStream ? 'block' : 'hidden'}`}
                    />
                    {!remoteStream && (
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div className="text-center">
                                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[rgb(var(--accent-rgb))] to-[rgb(var(--accent-rgb))] flex items-center justify-center text-3xl font-bold mx-auto mb-4 text-white">
                                    {friendName?.[0]?.toUpperCase() || 'F'}
                                </div>
                                <p className="text-white text-sm">{connectionStatus}</p>
                            </div>
                        </div>
                    )}
                    
                    {/* Duration */}
                    <div className="absolute top-4 left-4 px-3 py-1 bg-black/50 backdrop-blur-sm rounded-full text-sm text-white">
                        {formatDuration(callDuration)}
                    </div>
                    
                    {/* Local video preview */}
                    <div className="absolute bottom-4 right-4 w-32 h-24 bg-stone-100 rounded-lg overflow-hidden">
                        {isVideoOn ? (
                            <video
                                ref={localVideoRef}
                                autoPlay
                                muted
                                playsInline
                                className="w-full h-full object-cover mirror"
                            />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-stone-400">
                                <VideoOff className="w-6 h-6" />
                            </div>
                        )}
                    </div>
                </div>
                
                <style>{`.mirror { transform: scaleX(-1); }`}</style>

                <div className="flex items-center justify-center gap-4">
                    <motion.button
                        whileTap={{ scale: 0.9 }}
                        onClick={() => setIsMuted(!isMuted)}
                        className={`p-4 rounded-full ${isMuted ? 'bg-red-600' : 'bg-stone-100'} hover:opacity-80`}
                    >
                        {isMuted ? <MicOff className="w-5 h-5 text-white" /> : <Mic className="w-5 h-5 text-stone-800" />}
                    </motion.button>
                    <motion.button
                        whileTap={{ scale: 0.9 }}
                        onClick={() => setIsVideoOn(!isVideoOn)}
                        className={`p-4 rounded-full ${!isVideoOn ? 'bg-red-600' : 'bg-stone-100'} hover:opacity-80`}
                    >
                        {isVideoOn ? <Video className="w-5 h-5 text-stone-800" /> : <VideoOff className="w-5 h-5 text-white" />}
                    </motion.button>
                    <motion.button
                        whileTap={{ scale: 0.9 }}
                        onClick={async () => {
                            if (callId) {
                                await localClient.entities.Call.update(callId, { status: 'ended' });
                            }
                            onClose();
                        }}
                        className="p-4 rounded-full bg-red-600 hover:bg-red-700"
                    >
                        <PhoneOff className="w-5 h-5 text-white" />
                    </motion.button>
                </div>

                <p className="text-center text-sm text-stone-500 mt-2">
                    {localStream ? `In call with ${friendName}` : 'Connecting...'}
                </p>
            </DialogContent>
        </Dialog>
    );
}