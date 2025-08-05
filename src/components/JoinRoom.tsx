"use client";

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { VideoIcon, MicIcon, UsersIcon } from 'lucide-react';

interface JoinRoomProps {
    onJoinRoom: (roomId: string, username: string) => void;
    isConnecting: boolean;
    error: string | null;
}

export const JoinRoom: React.FC<JoinRoomProps> = ({
    onJoinRoom,
    isConnecting,
    error
}) => {
    const [roomId, setRoomId] = useState('');
    const [username, setUsername] = useState('');
    const [validationError, setValidationError] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        // Basic validation
        if (!roomId.trim()) {
            setValidationError('Room ID is required');
            return;
        }
        
        if (!username.trim()) {
            setValidationError('Username is required');
            return;
        }

        if (roomId.length < 3) {
            setValidationError('Room ID must be at least 3 characters');
            return;
        }

        if (username.length < 2) {
            setValidationError('Username must be at least 2 characters');
            return;
        }

        setValidationError('');
        onJoinRoom(roomId.trim(), username.trim());
    };

    const handleRoomIdChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setRoomId(e.target.value);
        if (validationError) setValidationError('');
    };

    const handleUsernameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setUsername(e.target.value);
        if (validationError) setValidationError('');
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
            <Card className="w-full max-w-md p-6 bg-white shadow-xl">
                <div className="text-center mb-6">
                    <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <VideoIcon className="w-8 h-8 text-blue-600" />
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">
                        Join Video Call
                    </h1>
                    <p className="text-gray-600">
                        Enter your details to start a video call with background effects
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="roomId" className="text-sm font-medium">
                            Room ID
                        </Label>
                        <div className="relative">
                            <UsersIcon className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                            <Input
                                id="roomId"
                                type="text"
                                placeholder="Enter room ID"
                                value={roomId}
                                onChange={handleRoomIdChange}
                                className="pl-10"
                                disabled={isConnecting}
                                maxLength={20}
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="username" className="text-sm font-medium">
                            Username
                        </Label>
                        <div className="relative">
                            <MicIcon className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                            <Input
                                id="username"
                                type="text"
                                placeholder="Enter your name"
                                value={username}
                                onChange={handleUsernameChange}
                                className="pl-10"
                                disabled={isConnecting}
                                maxLength={30}
                            />
                        </div>
                    </div>

                    {(validationError || error) && (
                        <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md p-3">
                            {validationError || error}
                        </div>
                    )}

                    <Button
                        type="submit"
                        className="w-full"
                        disabled={isConnecting || !roomId.trim() || !username.trim()}
                    >
                        {isConnecting ? (
                            <>
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                Connecting...
                            </>
                        ) : (
                            'Connect'
                        )}
                    </Button>
                </form>

                <div className="mt-6 text-center">
                    <p className="text-xs text-gray-500">
                        Make sure your camera and microphone are working before joining
                    </p>
                </div>
            </Card>
        </div>
    );
};
