"use client";

import React, { useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { BackgroundSelector } from '@/components/BackgroundSelector';
import { useVideoBackground } from '@/hooks/useVideoBackground';
import { 
    VideoIcon, 
    VideoOffIcon, 
    MicIcon, 
    MicOffIcon, 
    PhoneOffIcon,
    SettingsIcon,
    Users
} from 'lucide-react';
import type { WebRTCState, BackgroundType } from '@/types';

interface CallingScreenProps {
    webRTCState: WebRTCState;
    onLeaveRoom: () => void;
    onToggleCamera: () => void;
    onToggleMicrophone: () => void;
}

export const CallingScreen: React.FC<CallingScreenProps> = ({
    webRTCState,
    onLeaveRoom,
    onToggleCamera,
    onToggleMicrophone,
}) => {
    const localVideoRef = useRef<HTMLVideoElement>(null);
    const remoteVideoRef = useRef<HTMLVideoElement>(null);
    const [showSettings, setShowSettings] = React.useState(false);
    
    const {
        videoRef,
        canvasRef,
        state: backgroundState,
        setBackgroundType,
        setSelectedImage,
        addCustomImage,
        removeCustomImage,
    } = useVideoBackground(webRTCState.localStream);

    // Set up remote video streams
    useEffect(() => {
        if (remoteVideoRef.current && webRTCState.remoteStreams.size > 0) {
            const firstRemoteStream = Array.from(webRTCState.remoteStreams.values())[0];
            remoteVideoRef.current.srcObject = firstRemoteStream;
        }
    }, [webRTCState.remoteStreams]);

    const handleBackgroundTypeChange = (newType: BackgroundType) => {
        setBackgroundType(newType);
    };

    const remoteParticipants = Array.from(webRTCState.peers.values());

    return (
        <div className="min-h-screen bg-gray-900 flex flex-col">
            {/* Header */}
            <div className="bg-gray-800 border-b border-gray-700 p-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                        <div>
                            <h1 className="text-white font-semibold">
                                Room: {webRTCState.currentRoom}
                            </h1>
                            <p className="text-gray-400 text-sm">
                                {webRTCState.currentUsername} • {remoteParticipants.length + 1} participants
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center space-x-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setShowSettings(!showSettings)}
                            className="text-gray-300 hover:text-white"
                        >
                            <SettingsIcon className="w-4 h-4 mr-2" />
                            Settings
                        </Button>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex">
                {/* Video Area */}
                <div className="flex-1 relative p-4">
                    {/* Remote Video (Main) */}
                    <div className="w-full h-full bg-gray-800 rounded-lg overflow-hidden relative">
                        {remoteParticipants.length > 0 ? (
                            <>
                                <video
                                    ref={remoteVideoRef}
                                    autoPlay
                                    playsInline
                                    className="w-full h-full object-cover"
                                />
                                <div className="absolute top-4 left-4 text-white text-sm bg-black bg-opacity-50 px-2 py-1 rounded">
                                    {remoteParticipants[0].username}
                                </div>
                            </>
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-400">
                                <div className="text-center">
                                    <Users className="w-16 h-16 mx-auto mb-4 opacity-50" />
                                    <p className="text-lg">Waiting for others to join...</p>
                                    <p className="text-sm mt-2">Share the room ID: <span className="font-mono bg-gray-700 px-2 py-1 rounded">{webRTCState.currentRoom}</span></p>
                                    <div className="mt-4 text-xs text-gray-500">
                                        <p>Connected: {webRTCState.isConnected ? '✅' : '❌'}</p>
                                        <p>Remote streams: {webRTCState.remoteStreams.size}</p>
                                        <p>Peers: {remoteParticipants.length}</p>
                                        <div className="mt-2 p-2 bg-blue-900 bg-opacity-30 rounded text-blue-300">
                                            <p className="text-xs">💡 To test: Open another browser/device and join room "{webRTCState.currentRoom}"</p>
                                            <p className="text-xs mt-1">🔧 WebRTC signaling integrated into Next.js on port 3000</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Local Video (Picture-in-Picture) */}
                        <div className="absolute top-4 right-4 w-64 h-48 bg-gray-700 rounded-lg overflow-hidden shadow-lg">
                            {webRTCState.isCameraEnabled ? (
                                <div className="relative w-full h-full">
                                    {/* Use the background effect canvas for local video */}
                                    <video
                                        ref={videoRef}
                                        autoPlay
                                        playsInline
                                        muted
                                        className="absolute inset-0 w-full h-full object-cover"
                                        style={{ display: 'none' }}
                                    />
                                    <canvas
                                        ref={canvasRef}
                                        className="w-full h-full object-cover"
                                    />
                                </div>
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-gray-400">
                                    <VideoOffIcon className="w-8 h-8" />
                                </div>
                            )}
                            <div className="absolute bottom-2 left-2 text-white text-xs bg-black bg-opacity-50 px-2 py-1 rounded">
                                You
                            </div>
                        </div>
                    </div>

                    {/* Controls */}
                    <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2">
                        <div className="flex items-center space-x-4 bg-gray-800 bg-opacity-90 backdrop-blur-sm rounded-full px-6 py-3">
                            <Button
                                variant={webRTCState.isCameraEnabled ? "default" : "destructive"}
                                size="sm"
                                onClick={onToggleCamera}
                                className="rounded-full w-12 h-12 p-0"
                            >
                                {webRTCState.isCameraEnabled ? (
                                    <VideoIcon className="w-5 h-5" />
                                ) : (
                                    <VideoOffIcon className="w-5 h-5" />
                                )}
                            </Button>

                            <Button
                                variant={webRTCState.isMicrophoneEnabled ? "default" : "destructive"}
                                size="sm"
                                onClick={onToggleMicrophone}
                                className="rounded-full w-12 h-12 p-0"
                            >
                                {webRTCState.isMicrophoneEnabled ? (
                                    <MicIcon className="w-5 h-5" />
                                ) : (
                                    <MicOffIcon className="w-5 h-5" />
                                )}
                            </Button>

                            <Button
                                variant="destructive"
                                size="sm"
                                onClick={onLeaveRoom}
                                className="rounded-full w-12 h-12 p-0"
                            >
                                <PhoneOffIcon className="w-5 h-5" />
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Settings Panel */}
                {showSettings && (
                    <div className="w-80 bg-gray-800 border-l border-gray-700 p-4 overflow-y-auto">
                        <h3 className="text-white font-semibold mb-4">Background Effects</h3>
                        <div className="bg-gray-900 rounded-lg p-4">
                            <BackgroundSelector
                                value={backgroundState.backgroundType}
                                onChange={handleBackgroundTypeChange}
                                selectedImageId={backgroundState.backgroundImages.selectedImageId}
                                presetImages={backgroundState.backgroundImages.presetImages}
                                customImages={backgroundState.backgroundImages.customImages}
                                onImageSelect={setSelectedImage}
                                onCustomImageAdd={addCustomImage}
                                onCustomImageRemove={removeCustomImage}
                                disabled={backgroundState.isLoading || !!backgroundState.error}
                            />
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
