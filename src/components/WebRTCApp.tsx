"use client";

import React from 'react';
import { useWebRTC } from '@/hooks/useWebRTC';
import { JoinRoom } from '@/components/JoinRoom';
import { CallingScreen } from '@/components/CallingScreen';

export const WebRTCApp: React.FC = () => {
    const {
        state,
        joinRoom,
        leaveRoom,
        toggleCamera,
        toggleMicrophone,
    } = useWebRTC();

    const handleJoinRoom = async (roomId: string, username: string) => {
        await joinRoom(roomId, username);
    };

    if (state.isConnected) {
        return (
            <CallingScreen
                webRTCState={state}
                onLeaveRoom={leaveRoom}
                onToggleCamera={toggleCamera}
                onToggleMicrophone={toggleMicrophone}
            />
        );
    }

    return (
        <JoinRoom
            onJoinRoom={handleJoinRoom}
            isConnecting={state.isConnecting}
            error={state.error}
        />
    );
};
