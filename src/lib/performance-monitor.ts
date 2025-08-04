interface PerformanceMetrics {
    frameRate: number;
    processingTime: number;
    averageProcessingTime: number;
    framesProcessed: number;
}

export class PerformanceMonitor {
    private frameCount = 0;
    private lastFrameTime = 0;
    private processingTimes: number[] = [];
    private maxSamples = 100;
    
    startFrame(): number {
        return performance.now();
    }
    
    endFrame(startTime: number): PerformanceMetrics {
        const now = performance.now();
        const processingTime = now - startTime;
        
        this.processingTimes.push(processingTime);
        if (this.processingTimes.length > this.maxSamples) {
            this.processingTimes.shift();
        }
        
        this.frameCount++;
        
        const frameRate = this.lastFrameTime > 0 
            ? 1000 / (now - this.lastFrameTime) 
            : 0;
        
        this.lastFrameTime = now;
        
        const averageProcessingTime = this.processingTimes.reduce((a, b) => a + b, 0) / this.processingTimes.length;
        
        return {
            frameRate: Math.round(frameRate * 10) / 10,
            processingTime: Math.round(processingTime * 10) / 10,
            averageProcessingTime: Math.round(averageProcessingTime * 10) / 10,
            framesProcessed: this.frameCount,
        };
    }
    
    reset(): void {
        this.frameCount = 0;
        this.lastFrameTime = 0;
        this.processingTimes = [];
    }
}
