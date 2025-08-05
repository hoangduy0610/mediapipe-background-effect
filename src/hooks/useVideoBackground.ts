import { useCallback, useEffect, useRef, useState } from 'react';
import type { BackgroundType, VideoBackgroundState, MediaPipeResults, CanvasContext, BackgroundImage } from '@/types';
import { VIDEO_CONFIG, PRESET_BACKGROUND_IMAGES } from '@/config/video';
import { MediaPipeService } from '@/lib/mediapipe-service';
import { CanvasUtils } from '@/lib/canvas-utils';
import { ImageUploadUtils } from '@/lib/image-upload-utils';

export const useVideoBackground = (externalStream?: MediaStream | null) => {
    // Refs for DOM elements and services
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const backgroundImageRef = useRef<HTMLImageElement>(null);
    const backgroundImagesCache = useRef<Map<string, HTMLImageElement>>(new Map());
    const mediaPipeServiceRef = useRef<MediaPipeService | null>(null);
    const backgroundTypeRef = useRef<BackgroundType>("none");

    // State management
    const [state, setState] = useState<VideoBackgroundState>({
        backgroundType: "none",
        isLoading: true,
        error: null,
        isInitialized: false,
        backgroundImages: {
            selectedImageId: 'bg1',
            customImages: [],
            presetImages: PRESET_BACKGROUND_IMAGES,
        },
    });

    // Update background type ref when state changes
    useEffect(() => {
        backgroundTypeRef.current = state.backgroundType;
    }, [state.backgroundType]);

    // Load background image
    const loadBackgroundImage = useCallback(async (imageId: string) => {
        const allImages = [...state.backgroundImages.presetImages, ...state.backgroundImages.customImages];
        const image = allImages.find(img => img.id === imageId);
        
        if (!image) {
            console.warn(`Background image with id ${imageId} not found`);
            return;
        }

        try {
            // Check if image is already cached
            if (backgroundImagesCache.current.has(imageId)) {
                backgroundImageRef.current = backgroundImagesCache.current.get(imageId)!;
                return;
            }

            // Load and cache the image
            const loadedImage = await ImageUploadUtils.loadImage(image.url);
            backgroundImagesCache.current.set(imageId, loadedImage);
            backgroundImageRef.current = loadedImage;
        } catch (err) {
            console.error(`Failed to load background image ${imageId}:`, err);
            setState(prev => ({ 
                ...prev, 
                error: `Failed to load background image: ${image.name}` 
            }));
        }
    }, [state.backgroundImages.presetImages, state.backgroundImages.customImages]);

    // Preload default background image
    useEffect(() => {
        loadBackgroundImage(state.backgroundImages.selectedImageId);
    }, [state.backgroundImages.selectedImageId, loadBackgroundImage]);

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

            // If external stream is provided, use it instead of initializing camera
            if (externalStream) {
                video.srcObject = externalStream;
                // Wait for video to load
                console.log("Using external stream for video background");
                await new Promise<void>((resolve) => {
                    video.onloadedmetadata = () => resolve();
                    if (video.readyState >= 1) resolve(); // Already loaded
                });
                console.log("External stream loaded successfully");
            }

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
            
            // Only initialize camera if no external stream is provided
            if (!externalStream) {
                await mediaPipeServiceRef.current.initializeCamera(video, width, height);
            } else {
                // For external streams, manually trigger frame processing
                const processVideoFrame = async () => {
                    if (mediaPipeServiceRef.current && video.readyState >= 2) {
                        await mediaPipeServiceRef.current.sendFrame(video);
                    }
                    if (video.srcObject) {
                        requestAnimationFrame(processVideoFrame);
                    }
                };
                processVideoFrame();
            }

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
    }, [processFrame, externalStream]);

    // Handle background type changes
    const setBackgroundType = useCallback((newBackgroundType: BackgroundType) => {
        setState(prev => ({ 
            ...prev, 
            backgroundType: newBackgroundType 
        }));
    }, []);

    // Handle background image selection
    const setSelectedImage = useCallback((imageId: string) => {
        setState(prev => ({
            ...prev,
            backgroundImages: {
                ...prev.backgroundImages,
                selectedImageId: imageId,
            }
        }));
    }, []);

    // Add custom background image
    const addCustomImage = useCallback((image: BackgroundImage) => {
        setState(prev => ({
            ...prev,
            backgroundImages: {
                ...prev.backgroundImages,
                customImages: [...prev.backgroundImages.customImages, image],
            }
        }));
    }, []);

    // Remove custom background image
    const removeCustomImage = useCallback((imageId: string) => {
        setState(prev => {
            const newCustomImages = prev.backgroundImages.customImages.filter(img => img.id !== imageId);
            const newSelectedImageId = prev.backgroundImages.selectedImageId === imageId 
                ? 'bg1' // Default to first preset image
                : prev.backgroundImages.selectedImageId;

            return {
                ...prev,
                backgroundImages: {
                    ...prev.backgroundImages,
                    customImages: newCustomImages,
                    selectedImageId: newSelectedImageId,
                }
            };
        });

        // Remove from cache
        backgroundImagesCache.current.delete(imageId);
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

    // Reinitialize when external stream changes
    useEffect(() => {
        if (externalStream) {
            initializeCamera();
        }
    }, [externalStream, initializeCamera]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (mediaPipeServiceRef.current) {
                mediaPipeServiceRef.current.stop();
            }
            CanvasUtils.clearCache();
            backgroundImagesCache.current.clear();
        };
    }, []);

    return {
        videoRef,
        canvasRef,
        state,
        setBackgroundType,
        setSelectedImage,
        addCustomImage,
        removeCustomImage,
        retry,
    };
};
