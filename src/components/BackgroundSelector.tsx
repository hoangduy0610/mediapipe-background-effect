import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BackgroundImageSelector } from './BackgroundImageSelector';
import type { BackgroundType, BackgroundImage } from '@/types';

interface BackgroundSelectorProps {
    value: BackgroundType;
    onChange: (value: BackgroundType) => void;
    selectedImageId: string;
    presetImages: BackgroundImage[];
    customImages: BackgroundImage[];
    onImageSelect: (imageId: string) => void;
    onCustomImageAdd: (image: BackgroundImage) => void;
    onCustomImageRemove: (imageId: string) => void;
    disabled?: boolean;
}

const backgroundOptions = [
    { value: "none" as const, label: "🎥 No Filter", description: "Original video feed" },
    { value: "blur" as const, label: "🌫️ Blur Background", description: "Blur everything behind you" },
    { value: "image" as const, label: "🖼️ Image Background", description: "Replace with custom image" },
];

export const BackgroundSelector = ({ 
    value, 
    onChange, 
    selectedImageId,
    presetImages,
    customImages,
    onImageSelect,
    onCustomImageAdd,
    onCustomImageRemove,
    disabled 
}: BackgroundSelectorProps) => {
    return (
        <div className="flex flex-col items-center gap-6 w-full max-w-2xl">
            <div className="text-center">
                <h2 className="text-lg font-semibold mb-2">Background Effects</h2>
                <p className="text-sm text-gray-600">Choose your background style</p>
            </div>

            <Select 
                value={value} 
                onValueChange={onChange}
                disabled={disabled}
            >
                <SelectTrigger className="w-56">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    {backgroundOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                            <div className="flex flex-col">
                                <span>{option.label}</span>
                                <span className="text-xs text-gray-500">{option.description}</span>
                            </div>
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>

            {value === "image" && (
                <div className="w-full bg-white border border-gray-200 rounded-lg p-4">
                    <BackgroundImageSelector
                        selectedImageId={selectedImageId}
                        presetImages={presetImages}
                        customImages={customImages}
                        onImageSelect={onImageSelect}
                        onCustomImageAdd={onCustomImageAdd}
                        onCustomImageRemove={onCustomImageRemove}
                        disabled={disabled}
                    />
                </div>
            )}
        </div>
    );
};
