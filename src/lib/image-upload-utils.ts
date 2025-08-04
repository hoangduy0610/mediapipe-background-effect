import type { BackgroundImage } from '@/types';

export class ImageUploadUtils {
    /**
     * Validates if the uploaded file is a valid image
     */
    static validateImageFile(file: File): boolean {
        const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
        const maxSize = 10 * 1024 * 1024; // 10MB
        
        return validTypes.includes(file.type) && file.size <= maxSize;
    }
    
    /**
     * Converts file to data URL for preview and storage
     */
    static fileToDataUrl(file: File): Promise<string> {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = () => reject(new Error('Failed to read file'));
            reader.readAsDataURL(file);
        });
    }
    
    /**
     * Creates a thumbnail from an image file
     */
    static async createThumbnail(file: File, maxWidth = 150, maxHeight = 100): Promise<string> {
        return new Promise((resolve, reject) => {
            const img = new Image();
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            
            if (!ctx) {
                reject(new Error('Could not get canvas context'));
                return;
            }
            
            img.onload = () => {
                // Calculate thumbnail dimensions
                const ratio = Math.min(maxWidth / img.width, maxHeight / img.height);
                const width = img.width * ratio;
                const height = img.height * ratio;
                
                canvas.width = width;
                canvas.height = height;
                
                ctx.drawImage(img, 0, 0, width, height);
                resolve(canvas.toDataURL('image/jpeg', 0.8));
            };
            
            img.onerror = () => reject(new Error('Failed to load image'));
            img.src = URL.createObjectURL(file);
        });
    }
    
    /**
     * Creates a BackgroundImage object from an uploaded file
     */
    static async createCustomBackgroundImage(file: File): Promise<BackgroundImage> {
        if (!this.validateImageFile(file)) {
            throw new Error('Invalid image file. Please upload a JPEG, PNG, or WebP image under 10MB.');
        }
        
        const [dataUrl, thumbnail] = await Promise.all([
            this.fileToDataUrl(file),
            this.createThumbnail(file)
        ]);
        
        return {
            id: `custom_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            name: file.name.replace(/\.[^/.]+$/, ""), // Remove file extension
            url: dataUrl,
            thumbnail,
            isCustom: true,
        };
    }
    
    /**
     * Loads an image and returns a promise that resolves when loaded
     */
    static loadImage(url: string): Promise<HTMLImageElement> {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.crossOrigin = "anonymous";
            img.onload = () => resolve(img);
            img.onerror = () => reject(new Error(`Failed to load image: ${url}`));
            img.src = url;
        });
    }
}
