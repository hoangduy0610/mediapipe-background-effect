import type { VideoConfig, BackgroundImage } from '@/types';

export const VIDEO_CONFIG: VideoConfig = {
    defaultWidth: 640,
    defaultHeight: 480,
    backgroundImageUrl: "background-images/bg1.webp",
    maskBlur: 3,
    backgroundBlur: 10,
};

export const PRESET_BACKGROUND_IMAGES: BackgroundImage[] = [
    {
        id: 'bg1',
        name: 'Home 1',
        url: '/background-images/bg1.webp',
        thumbnail: '/background-images/bg1.webp',
        isCustom: false,
    },
    {
        id: 'bg2',
        name: 'Home 2',
        url: '/background-images/bg2.webp',
        thumbnail: '/background-images/bg2.webp',
        isCustom: false,
    },
    {
        id: 'bg3',
        name: 'Home 3',
        url: '/background-images/bg3.webp',
        thumbnail: '/background-images/bg3.webp',
        isCustom: false,
    },
    {
        id: 'bg4',
        name: 'Home 4',
        url: '/background-images/bg4.webp',
        thumbnail: '/background-images/bg4.webp',
        isCustom: false,
    },
    {
        id: 'bg5',
        name: 'Home 5',
        url: '/background-images/bg5.webp',
        thumbnail: '/background-images/bg5.webp',
        isCustom: false,
    },
];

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
