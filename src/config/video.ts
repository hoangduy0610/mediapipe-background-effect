import type { VideoConfig } from '@/types';

export const VIDEO_CONFIG: VideoConfig = {
    defaultWidth: 640,
    defaultHeight: 480,
    backgroundImageUrl: "bg.webp",
    maskBlur: 3,
    backgroundBlur: 10,
};

export const MEDIAPIPE_CONFIG = {
    selfieSegmentationUrl: 'https://cdn.jsdelivr.net/npm/@mediapipe/selfie_segmentation',
    cameraUtilsUrl: 'https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils',
    modelSelection: 1,
} as const;

export const RESOLUTION_PRESETS = {
    fullHd: { width: 1920, height: 1080 },
    hd: { width: 1280, height: 720 },
    sd: { width: 640, height: 480 },
} as const;
