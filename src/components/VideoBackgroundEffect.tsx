"use client";

import React from "react";
import { useVideoBackground } from '@/hooks/useVideoBackground';
import { VideoCanvas } from '@/components/VideoCanvas';
import { BackgroundSelector } from '@/components/BackgroundSelector';

const VideoBackgroundEffect = () => {
    const {
        videoRef,
        canvasRef,
        state,
        setBackgroundType,
        retry,
    } = useVideoBackground();

    return (
        <div className="flex flex-col items-center justify-center min-h-screen p-4">
            <VideoCanvas
                videoRef={videoRef}
                canvasRef={canvasRef}
                isLoading={state.isLoading}
                error={state.error}
                onRetry={retry}
            />

            <div className="mt-6">
                <BackgroundSelector
                    value={state.backgroundType}
                    onChange={setBackgroundType}
                    disabled={state.isLoading || !!state.error}
                />
            </div>
        </div>
    );
};

export default VideoBackgroundEffect;
