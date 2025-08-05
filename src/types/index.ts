// Video Resolution Types
export interface VideoResolution {
    width: number;
    height: number;
}

export type ResolutionPreset = "fullHd" | "hd" | "sd";

// Background Effect Types
export type BackgroundType = "none" | "blur" | "image";

// Background Image Types
export interface BackgroundImage {
    id: string;
    name: string;
    url: string;
    thumbnail: string;
    isCustom: boolean;
}

export interface BackgroundImageState {
    selectedImageId: string;
    customImages: BackgroundImage[];
    presetImages: BackgroundImage[];
}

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
    backgroundImages: BackgroundImageState;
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

// WebRTC Types
export interface WebRTCPeer {
    id: string;
    username: string;
    stream?: MediaStream;
}

export interface WebRTCRoom {
    id: string;
    participants: WebRTCPeer[];
}

export interface WebRTCState {
    isConnected: boolean;
    isConnecting: boolean;
    isCameraEnabled: boolean;
    isMicrophoneEnabled: boolean;
    localStream: MediaStream | null;
    remoteStreams: Map<string, MediaStream>;
    peers: Map<string, WebRTCPeer>;
    currentRoom: string | null;
    currentUsername: string | null;
    error: string | null;
}

export interface CallSettings {
    cameraEnabled: boolean;
    microphoneEnabled: boolean;
    backgroundType: BackgroundType;
}