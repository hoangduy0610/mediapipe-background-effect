import { useCallback, useEffect, useRef, useState } from 'react';
import type { BackgroundType, VideoBackgroundState, MediaPipeResults, CanvasContext } from '@/types';
import { VIDEO_CONFIG } from '@/config/video';
import { MediaPipeService } from '@/lib/mediapipe-service';
import { CanvasUtils } from '@/lib/canvas-utils';

export const useVideoBackground = () => {
    // Refs for DOM elements and services
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const backgroundImageRef = useRef<HTMLImageElement>(null);
    const mediaPipeServiceRef = useRef<MediaPipeService | null>(null);
    const backgroundTypeRef = useRef<BackgroundType>("none");

    // State management
    const [state, setState] = useState<VideoBackgroundState>({
        backgroundType: "none",
        isLoading: true,
        error: null,
        isInitialized: false,
    });

    // Update background type ref when state changes
    useEffect(() => {
        backgroundTypeRef.current = state.backgroundType;
    }, [state.backgroundType]);

    // Preload background image
    useEffect(() => {
        const loadBackgroundImage = async () => {
            try {
                const img = new Image();
                img.crossOrigin = "anonymous";
                img.src = VIDEO_CONFIG.backgroundImageUrl;

                await new Promise<void>((resolve, reject) => {
                    img.onload = () => resolve();
                    img.onerror = () => reject(new Error('Failed to load background image'));
                });

                backgroundImageRef.current = img;
            } catch (err) {
                console.error("Failed to load background image:", err);
                setState(prev => ({ 
                    ...prev, 
                    error: "Background image failed to load" 
                }));
            }
        };

        loadBackgroundImage();
    }, []);

    // Frame processing callback
    const processFrame = useCallback((results: MediaPipeResults) => {
        const canvas = canvasRef.current;
        const context = canvas?.getContext("2d");
        if (!canvas || !context) return;

        const canvasCtx: CanvasContext = {
            canvas,
            context,
            width: canvas.width,
            height: canvas.height
        };

        CanvasUtils.processFrame(
            canvasCtx,
            results,
            backgroundTypeRef.current,
            backgroundImageRef.current || undefined
        );
    }, []);

    // Initialize camera and MediaPipe
    const initializeCamera = useCallback(async () => {
        if (!videoRef.current || !canvasRef.current) return;

        try {
            setState(prev => ({ 
                ...prev, 
                isLoading: true, 
                error: null 
            }));

            const video = videoRef.current;
            const canvas = canvasRef.current;

            // Wait for MediaPipe libraries to load
            const isLoaded = await MediaPipeService.waitForLoad();
            if (!isLoaded) {
                throw new Error("MediaPipe libraries failed to load");
            }

            // Set canvas dimensions
            const width = video.videoWidth || VIDEO_CONFIG.defaultWidth;
            const height = video.videoHeight || VIDEO_CONFIG.defaultHeight;
            canvas.width = width;
            canvas.height = height;

            // Initialize MediaPipe service
            mediaPipeServiceRef.current = new MediaPipeService();
            await mediaPipeServiceRef.current.initializeSegmentation(processFrame);
            await mediaPipeServiceRef.current.initializeCamera(video, width, height);

            setState(prev => ({ 
                ...prev, 
                isLoading: false, 
                isInitialized: true 
            }));
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : "Camera initialization failed";
            console.error("Camera initialization error:", err);
            setState(prev => ({ 
                ...prev, 
                error: errorMessage, 
                isLoading: false,
                isInitialized: false
            }));
        }
    }, [processFrame]);

    // Handle background type changes
    const setBackgroundType = useCallback((newBackgroundType: BackgroundType) => {
        setState(prev => ({ 
            ...prev, 
            backgroundType: newBackgroundType 
        }));
    }, []);

    // Retry initialization
    const retry = useCallback(() => {
        setState(prev => ({ 
            ...prev, 
            error: null 
        }));
        initializeCamera();
    }, [initializeCamera]);

    // Initialize on mount
    useEffect(() => {
        initializeCamera();
    }, [initializeCamera]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (mediaPipeServiceRef.current) {
                mediaPipeServiceRef.current.stop();
            }
            CanvasUtils.clearCache();
        };
    }, []);

    return {
        videoRef,
        canvasRef,
        state,
        setBackgroundType,
        retry,
    };
};
