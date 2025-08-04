import { LoadingState } from '../LoadingState';
import { ErrorState } from '../ErrorState';

interface VideoCanvasProps {
    videoRef: React.RefObject<HTMLVideoElement | null>;
    canvasRef: React.RefObject<HTMLCanvasElement | null>;
    isLoading: boolean;
    error: string | null;
    onRetry: () => void;
}

export const VideoCanvas = ({ 
    videoRef, 
    canvasRef, 
    isLoading, 
    error, 
    onRetry 
}: VideoCanvasProps) => {
    return (
        <div className="w-full max-w-2xl aspect-video relative">
            {isLoading && <LoadingState />}
            
            {error && <ErrorState error={error} onRetry={onRetry} />}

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
    );
};
