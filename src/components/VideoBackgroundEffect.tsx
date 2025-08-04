"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import React, { useCallback, useEffect, useRef, useState } from "react";

type BackgroundType = "none" | "blur" | "image";

interface MediaPipeResults {
    image: HTMLVideoElement;
    segmentationMask: HTMLImageElement;
}

interface CanvasContext {
    canvas: HTMLCanvasElement;
    context: CanvasRenderingContext2D;
    width: number;
    height: number;
}

const VideoBackgroundEffect = () => {
    // Refs for DOM elements and MediaPipe
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const backgroundImageRef = useRef<HTMLImageElement>(null);
    const cameraRef = useRef<any>(null);
    const segmentationRef = useRef<any>(null);

    // Reusable canvas refs for optimization
    const tempCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const personCanvasRef = useRef<HTMLCanvasElement | null>(null);

    // State management
    const backgroundTypeRef = useRef<BackgroundType>("none");
    const [backgroundType, setBackgroundType] = useState<BackgroundType>("none");
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Constants
    const DEFAULT_WIDTH = 640;
    const DEFAULT_HEIGHT = 480;
    const BACKGROUND_IMAGE_URL = "bg.webp";
    const MASK_BLUR = 3;
    const BACKGROUND_BLUR = 10;

    // Utility function to create reusable canvas
    const createReusableCanvas = (width: number, height: number, ref: React.MutableRefObject<HTMLCanvasElement | null>) => {
        if (!ref.current) {
            ref.current = document.createElement('canvas');
        }
        const canvas = ref.current;
        const context = canvas.getContext('2d')!;
        canvas.width = width;
        canvas.height = height;
        context.clearRect(0, 0, width, height);
        return { canvas, context };
    };

    // Preload background image
    useEffect(() => {
        const loadBackgroundImage = async () => {
            try {
                const img = new Image();
                img.crossOrigin = "anonymous";
                img.src = BACKGROUND_IMAGE_URL;

                await new Promise((resolve, reject) => {
                    img.onload = resolve;
                    img.onerror = reject;
                });

                backgroundImageRef.current = img;
            } catch (err) {
                console.error("Failed to load background image:", err);
                setError("Background image failed to load");
            }
        };

        loadBackgroundImage();
    }, []);

    // Optimized frame processing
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

        context.clearRect(0, 0, canvasCtx.width, canvasCtx.height);

        const currentBackgroundType = backgroundTypeRef.current;

        // Early return for no filter
        if (currentBackgroundType === "none") {
            context.drawImage(results.image, 0, 0, canvasCtx.width, canvasCtx.height);
            return;
        }

        // Apply background and person segmentation
        applyBackground(canvasCtx, results, currentBackgroundType);
        applyPersonSegmentation(canvasCtx, results);
    }, []);

    // Unified background application
    const applyBackground = useCallback((
        canvasCtx: CanvasContext,
        results: MediaPipeResults,
        backgroundType: BackgroundType
    ) => {
        const { context, width, height } = canvasCtx;

        switch (backgroundType) {
            case "blur":
                context.filter = `blur(${BACKGROUND_BLUR}px)`;
                context.drawImage(results.image, 0, 0, width, height);
                context.filter = 'none';
                break;
            case "image":
                if (backgroundImageRef.current) {
                    context.drawImage(backgroundImageRef.current, 0, 0, width, height);
                }
                break;
        }
    }, []);

    // Optimized person segmentation
    const applyPersonSegmentation = useCallback((
        canvasCtx: CanvasContext,
        results: MediaPipeResults
    ) => {
        const { context, width, height } = canvasCtx;

        // Create smoothed mask
        const { context: tempContext } = createReusableCanvas(width, height, tempCanvasRef);
        tempContext.filter = `blur(${MASK_BLUR}px)`;
        tempContext.drawImage(results.segmentationMask, 0, 0, width, height);
        tempContext.filter = 'none';

        // Extract person with mask
        const { canvas: personCanvas, context: personContext } = createReusableCanvas(width, height, personCanvasRef);
        personContext.drawImage(results.image, 0, 0, width, height);
        personContext.globalCompositeOperation = 'destination-in';
        personContext.drawImage(tempCanvasRef.current!, 0, 0, width, height);
        personContext.globalCompositeOperation = 'source-over';

        // Composite final result
        context.drawImage(personCanvas, 0, 0, width, height);
    }, []);

    // Initialize MediaPipe and camera
    const initializeCamera = useCallback(async () => {
        if (!videoRef.current || !canvasRef.current) return;

        try {
            setIsLoading(true);
            setError(null);

            const video = videoRef.current;
            const canvas = canvasRef.current;

            // Set canvas dimensions
            const width = video.videoWidth || DEFAULT_WIDTH;
            const height = video.videoHeight || DEFAULT_HEIGHT;
            canvas.width = width;
            canvas.height = height;

            // Check MediaPipe availability
            const SelfieSegmentation = (window as any).SelfieSegmentation;
            const Camera = (window as any).Camera;

            if (!SelfieSegmentation || !Camera) {
                throw new Error("MediaPipe libraries not loaded");
            }

            // Initialize segmentation
            segmentationRef.current = new SelfieSegmentation({
                locateFile: (file: string) =>
                    `https://cdn.jsdelivr.net/npm/@mediapipe/selfie_segmentation/${file}`,
            });

            segmentationRef.current.setOptions({ modelSelection: 1 });
            segmentationRef.current.onResults(processFrame);

            // Initialize camera
            cameraRef.current = new Camera(video, {
                onFrame: async () => {
                    if (segmentationRef.current) {
                        await segmentationRef.current.send({ image: video });
                    }
                },
                width,
                height,
            });

            await cameraRef.current.start();
            setIsLoading(false);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : "Camera initialization failed";
            console.error("Camera initialization error:", err);
            setError(errorMessage);
            setIsLoading(false);
        }
    }, [processFrame]);

    // Initialize on mount
    useEffect(() => {
        initializeCamera();
    }, [initializeCamera]);

    // Handle background type changes
    const handleBackgroundChange = useCallback((value: string) => {
        const newBackgroundType = value as BackgroundType;
        backgroundTypeRef.current = newBackgroundType;
        setBackgroundType(newBackgroundType);
    }, []);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (cameraRef.current) {
                cameraRef.current.stop?.();
            }
        };
    }, []);

    return (
        <div className="flex flex-col items-center justify-center min-h-screen p-4">
            <div className="w-full max-w-2xl aspect-video relative">
                {isLoading && (
                    <div className="absolute inset-0 flex items-center justify-center bg-gray-100 rounded-lg">
                        <div className="text-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                            <p className="text-sm text-gray-600">Initializing camera...</p>
                        </div>
                    </div>
                )}

                {error && (
                    <div className="absolute inset-0 flex items-center justify-center bg-red-50 rounded-lg">
                        <div className="text-center p-4">
                            <p className="text-red-600 mb-2">⚠️ Error</p>
                            <p className="text-sm text-red-500">{error}</p>
                            <button
                                onClick={initializeCamera}
                                className="mt-2 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                            >
                                Retry
                            </button>
                        </div>
                    </div>
                )}

                <video
                    ref={videoRef}
                    className="hidden"
                    muted
                    autoPlay
                    playsInline
                />

                <canvas
                    ref={canvasRef}
                    className="w-full h-full rounded-lg shadow-lg object-cover"
                />
            </div>

            <div className="mt-6 flex flex-col items-center gap-4">
                <div className="text-center">
                    <h2 className="text-lg font-semibold mb-2">Background Effects</h2>
                    <p className="text-sm text-gray-600">Choose your background style</p>
                </div>

                <Select value={backgroundType} onValueChange={handleBackgroundChange}>
                    <SelectTrigger className="w-56">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="none">🎥 No Filter</SelectItem>
                        <SelectItem value="blur">🌫️ Blur Background</SelectItem>
                        <SelectItem value="image">🖼️ Image Background</SelectItem>
                    </SelectContent>
                </Select>
            </div>
        </div>
    );
};

export default VideoBackgroundEffect;
