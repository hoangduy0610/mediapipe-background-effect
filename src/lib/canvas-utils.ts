import type { CanvasContext, MediaPipeResults, BackgroundType } from '@/types';
import { VIDEO_CONFIG } from '@/config/video';

export class CanvasUtils {
    private static tempCanvasCache = new Map<string, HTMLCanvasElement>();
    
    /**
     * Creates or reuses a canvas element with the specified dimensions
     */
    static createReusableCanvas(
        width: number, 
        height: number, 
        key: string = 'default'
    ): { canvas: HTMLCanvasElement; context: CanvasRenderingContext2D } {
        let canvas = this.tempCanvasCache.get(key);
        
        if (!canvas) {
            canvas = document.createElement('canvas');
            this.tempCanvasCache.set(key, canvas);
        }
        
        const context = canvas.getContext('2d');
        if (!context) {
            throw new Error('Could not get 2D context from canvas');
        }
        
        canvas.width = width;
        canvas.height = height;
        context.clearRect(0, 0, width, height);
        
        return { canvas, context };
    }
    
    /**
     * Clears all cached canvases
     */
    static clearCache(): void {
        this.tempCanvasCache.clear();
    }
    
    /**
     * Applies background effect based on the selected type
     */
    static applyBackground(
        canvasCtx: CanvasContext,
        results: MediaPipeResults,
        backgroundType: BackgroundType,
        backgroundImage?: HTMLImageElement
    ): void {
        const { context, width, height } = canvasCtx;
        
        switch (backgroundType) {
            case "blur":
                context.filter = `blur(${VIDEO_CONFIG.backgroundBlur}px)`;
                context.drawImage(results.image, 0, 0, width, height);
                context.filter = 'none';
                break;
                
            case "image":
                if (backgroundImage) {
                    context.drawImage(backgroundImage, 0, 0, width, height);
                }
                break;
                
            default:
                // No background effect
                break;
        }
    }
    
    /**
     * Applies person segmentation with smooth mask
     */
    static applyPersonSegmentation(
        canvasCtx: CanvasContext,
        results: MediaPipeResults
    ): void {
        const { context, width, height } = canvasCtx;
        
        // Create smoothed mask
        const { context: tempContext } = this.createReusableCanvas(width, height, 'mask');
        tempContext.filter = `blur(${VIDEO_CONFIG.maskBlur}px)`;
        tempContext.drawImage(results.segmentationMask, 0, 0, width, height);
        tempContext.filter = 'none';
        
        // Extract person with mask
        const { canvas: personCanvas, context: personContext } = this.createReusableCanvas(width, height, 'person');
        personContext.drawImage(results.image, 0, 0, width, height);
        personContext.globalCompositeOperation = 'destination-in';
        personContext.drawImage(this.tempCanvasCache.get('mask')!, 0, 0, width, height);
        personContext.globalCompositeOperation = 'source-over';
        
        // Composite final result
        context.drawImage(personCanvas, 0, 0, width, height);
    }
    
    /**
     * Processes a complete frame with background and segmentation
     */
    static processFrame(
        canvasCtx: CanvasContext,
        results: MediaPipeResults,
        backgroundType: BackgroundType,
        backgroundImage?: HTMLImageElement
    ): void {
        const { context, width, height } = canvasCtx;
        
        context.clearRect(0, 0, width, height);
        
        // Early return for no filter
        if (backgroundType === "none") {
            context.drawImage(results.image, 0, 0, width, height);
            return;
        }
        
        // Apply background and person segmentation
        this.applyBackground(canvasCtx, results, backgroundType, backgroundImage);
        this.applyPersonSegmentation(canvasCtx, results);
    }
}
