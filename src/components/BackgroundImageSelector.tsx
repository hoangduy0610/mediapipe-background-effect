import React, { useRef } from 'react';
import type { BackgroundImage } from '@/types';
import { ImageUploadUtils } from '@/lib/image-upload-utils';

interface BackgroundImageSelectorProps {
    selectedImageId: string;
    presetImages: BackgroundImage[];
    customImages: BackgroundImage[];
    onImageSelect: (imageId: string) => void;
    onCustomImageAdd: (image: BackgroundImage) => void;
    onCustomImageRemove: (imageId: string) => void;
    disabled?: boolean;
}

export const BackgroundImageSelector = ({
    selectedImageId,
    presetImages,
    customImages,
    onImageSelect,
    onCustomImageAdd,
    onCustomImageRemove,
    disabled = false,
}: BackgroundImageSelectorProps) => {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        try {
            const customImage = await ImageUploadUtils.createCustomBackgroundImage(file);
            onCustomImageAdd(customImage);
            onImageSelect(customImage.id);
        } catch (error) {
            console.error('Error uploading image:', error);
            alert(error instanceof Error ? error.message : 'Failed to upload image');
        }

        // Reset file input
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    const ImageThumbnail = ({ image, isSelected }: { image: BackgroundImage; isSelected: boolean }) => (
        <div className="relative w-24">
            <button
                onClick={() => onImageSelect(image.id)}
                disabled={disabled}
                className={`
                    relative block w-24 h-16 rounded-lg overflow-hidden border-2 transition-all
                    ${isSelected 
                        ? 'border-blue-500 ring-2 ring-blue-200' 
                        : 'border-gray-200 hover:border-gray-300'
                    }
                    ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                `}
            >
                <img
                    src={image.thumbnail}
                    alt={image.name}
                    className="w-full h-full object-cover"
                />
                {isSelected && (
                    <div className="absolute inset-0 bg-blue-500/20 flex items-center justify-center">
                        <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                            <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                        </div>
                    </div>
                )}
            </button>
            <p className="text-xs text-center mt-1 text-gray-600 truncate">
                {image.name}
            </p>
            {image.isCustom && (
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        onCustomImageRemove(image.id);
                    }}
                    disabled={disabled}
                    className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full text-xs hover:bg-red-600 transition-colors"
                >
                    ×
                </button>
            )}
        </div>
    );

    return (
        <div className="space-y-4">
            <div>
                <h3 className="text-sm font-medium text-gray-700 mb-2">Preset Backgrounds</h3>
                <div className="flex flex-wrap gap-3">
                    {presetImages.map((image) => (
                        <ImageThumbnail
                            key={image.id}
                            image={image}
                            isSelected={selectedImageId === image.id}
                        />
                    ))}
                </div>
            </div>

            <div>
                <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-medium text-gray-700">Custom Backgrounds</h3>
                    <button
                        onClick={handleUploadClick}
                        disabled={disabled}
                        className="px-3 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        + Upload
                    </button>
                </div>
                
                {customImages.length > 0 ? (
                    <div className="flex flex-wrap gap-3">
                        {customImages.map((image) => (
                            <ImageThumbnail
                                key={image.id}
                                image={image}
                                isSelected={selectedImageId === image.id}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="text-xs text-gray-500 text-center py-4 border-2 border-dashed border-gray-200 rounded-lg">
                        No custom backgrounds yet. Click Upload to add your own images.
                    </div>
                )}
            </div>

            <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp"
                onChange={handleFileUpload}
                className="hidden"
            />

            <div className="text-xs text-gray-500">
                <p>• Supported formats: JPEG, PNG, WebP</p>
                <p>• Maximum file size: 10MB</p>
            </div>
        </div>
    );
};
