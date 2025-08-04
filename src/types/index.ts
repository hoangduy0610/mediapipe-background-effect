// Video Resolution Types
export interface VideoResolution {
    width: number;
    height: number;
}

export type ResolutionPreset = "fullHd" | "hd" | "sd";

// Background Effect Types
export type BackgroundType = "none" | "blur" | "image";

// MediaPipe Types
export interface MediaPipeResults {
    image: HTMLVideoElement;
    segmentationMask: HTMLImageElement;
}

export interface MediaPipeCamera {
    start: () => Promise<void>;
    stop?: () => void;
}

export interface MediaPipeSegmentation {
    setOptions: (options: { modelSelection: number }) => void;
    onResults: (callback: (results: MediaPipeResults) => void) => void;
    send: (input: { image: HTMLVideoElement }) => Promise<void>;
}

// Canvas Types
export interface CanvasContext {
    canvas: HTMLCanvasElement;
    context: CanvasRenderingContext2D;
    width: number;
    height: number;
}

// Component State Types
export interface VideoBackgroundState {
    backgroundType: BackgroundType;
    isLoading: boolean;
    error: string | null;
    isInitialized: boolean;
}

// Configuration Types
export interface VideoConfig {
    defaultWidth: number;
    defaultHeight: number;
    backgroundImageUrl: string;
    maskBlur: number;
    backgroundBlur: number;
}

// Error Types
export interface VideoError {
    type: 'camera' | 'mediapipe' | 'background' | 'permission';
    message: string;
    code?: string;
}