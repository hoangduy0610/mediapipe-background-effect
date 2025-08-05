"use client";

import { useState, useEffect, useCallback } from 'react';
import { webRTCService } from '@/lib/webrtc-service';
import type { WebRTCState, BackgroundType } from '@/types';

const initialState: WebRTCState = {
    isConnected: false,
    isConnecting: false,
    isCameraEnabled: true,
    isMicrophoneEnabled: true,
    localStream: null,
    remoteStreams: new Map(),
    peers: new Map(),
    currentRoom: null,
    currentUsername: null,
    error: null,
};

export const useWebRTC = () => {
    const [state, setState] = useState<WebRTCState>(initialState);

    useEffect(() => {
        webRTCService.setStateChangeHandler((newState) => {
            setState(prev => ({ ...prev, ...newState }));
        });

        return () => {
            webRTCService.leaveRoom();
        };
    }, []);

    const joinRoom = useCallback(async (roomId: string, username: string) => {
        try {
            // Always request both video and audio initially for a video call
            await webRTCService.initializeLocalStream(true, true);
            
            // Then join the room
            await webRTCService.joinRoom(roomId, username);
        } catch (error) {
            console.error('Failed to join room:', error);
        }
    }, []);

    const leaveRoom = useCallback(() => {
        webRTCService.leaveRoom();
    }, []);

    const toggleCamera = useCallback(() => {
        webRTCService.toggleCamera();
    }, []);

    const toggleMicrophone = useCallback(() => {
        webRTCService.toggleMicrophone();
    }, []);

    const initializeLocalStream = useCallback(async (video: boolean = true, audio: boolean = true) => {
        try {
            return await webRTCService.initializeLocalStream(video, audio);
        } catch (error) {
            console.error('Failed to initialize local stream:', error);
            throw error;
        }
    }, []);

    return {
        state,
        joinRoom,
        leaveRoom,
        toggleCamera,
        toggleMicrophone,
        initializeLocalStream,
    };
};
