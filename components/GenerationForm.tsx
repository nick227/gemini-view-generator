import React, { useState, useEffect, useRef } from 'react';
import { AspectRatio, GeneratedVideo, ImageGenerationResult } from '../types';
import { ExtendIcon, MagicWandIcon, SparklesIcon, SpinnerIcon, UploadIcon } from './Icons';
import { enhancePrompt } from '../services/geminiService';
import ImagePreviewModal from './ImagePreviewModal';

interface GenerationFormProps {
    isGenerating: boolean;
    isGeneratingImage: boolean;
    loadingMessage: string;
    videoToExtend: GeneratedVideo | null;
    onGenerateVideo: (prompt: string, aspectRatio: AspectRatio, source: { imageFile: File } | { videoToExtend: GeneratedVideo } | { imageBase64: string, mimeType: string }) => void;
    onGenerateImage: (prompt: string, aspectRatio: AspectRatio) => Promise<ImageGenerationResult | null>;
    onCancelExtend: () => void;
    error: string | null;
    setError: (message: string) => void;
    clearError: () => void;
    sourceImage: ImageGenerationResult | null;
}

export const GenerationForm: React.FC<GenerationFormProps> = ({
    isGenerating,
    isGeneratingImage,
    loadingMessage,
    videoToExtend,
    onGenerateVideo,
    onGenerateImage,
    onCancelExtend,
    error,
    setError,
    clearError,
    sourceImage,
}) => {
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
    const [generatedImageData, setGeneratedImageData] = useState<ImageGenerationResult | null>(null);
    const [prompt, setPrompt] = useState('A futuristic girl at a vibrant rave party, cinematic lighting, dancing with energy.');
    const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');
    const [extendPreviewUrl, setExtendPreviewUrl] = useState<string | null>(null);
    const [isEnhancingPrompt, setIsEnhancingPrompt] = useState(false);
    const [isImageModalOpen, setIsImageModalOpen] = useState(false);
    
    const formRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (sourceImage) {
            setGeneratedImageData(sourceImage);
            setImageFile(null);
            onCancelExtend();
            clearError();
            formRef.current?.scrollIntoView({ behavior: 'smooth' });
        }
    }, [sourceImage]);

    useEffect(() => {
        if (videoToExtend) {
            setPrompt(videoToExtend.prompt);
            setAspectRatio(videoToExtend.aspectRatio);
            setImageFile(null);
            setGeneratedImageData(null);
            clearError();
            formRef.current?.scrollIntoView({ behavior: 'smooth' });
        }
    }, [videoToExtend]);

    useEffect(() => {
        if (!imageFile) {
            setImagePreviewUrl(null);
            return;
        }
        const objectUrl = URL.createObjectURL(imageFile);
        setImagePreviewUrl(objectUrl);
        return () => URL.revokeObjectURL(objectUrl);
    }, [imageFile]);
    
    useEffect(() => {
        if (!videoToExtend || !videoToExtend.videoBlob) {
            setExtendPreviewUrl(null);
            return;
        }
        const objectUrl = URL.createObjectURL(videoToExtend.videoBlob);
        setExtendPreviewUrl(objectUrl);
        return () => URL.revokeObjectURL(objectUrl);
    }, [videoToExtend]);

    const handlePromptChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        if (error) clearError();
        setPrompt(e.target.value);
    }
    
    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files?.[0]) {
            const file = e.target.files[0];
            if (file.size > 4 * 1024 * 1024) {
                 setError("Image size should not exceed 4MB.");
                 e.target.value = ''; // Reset file input
                 return;
            }
            clearError();
            setImageFile(file);
            setGeneratedImageData(null); // Clear generated image
            onCancelExtend(); // Exit extend mode when a new image is uploaded
        }
    };
    
    const handleReplaceImageClick = () => {
        fileInputRef.current?.click();
    };

    const handleEnhancePromptClick = async () => {
        if (!prompt) {
            setError("Please enter a prompt to enhance.");
            return;
        }
        clearError();
        setIsEnhancingPrompt(true);
        try {
            const enhanced = await enhancePrompt(prompt);
            setPrompt(enhanced);
        } catch (e) {
            const err = e as Error;
            if (err.message === "API_KEY_INVALID") {
                setError("Your API key is invalid. Please select a valid key to enhance prompts.");
            } else {
                setError("Failed to enhance prompt. Please try again.");
            }
        } finally {
            setIsEnhancingPrompt(false);
        }
    };

    const handleGenerateImageClick = async () => {
        if (!prompt) {
            setError("Please enter a prompt to generate an image.");
            return;
        }
        const result = await onGenerateImage(prompt, aspectRatio);
        if (result) {
            setGeneratedImageData(result);
            setImageFile(null); // Clear uploaded file
            onCancelExtend();
        }
    };

    const handleGenerateVideoClick = () => {
        if (!prompt || (!imageFile && !generatedImageData && !videoToExtend)) {
            setError("Please provide a prompt and either upload or generate an image, or select a video to extend.");
            return;
        }
        if (videoToExtend) {
            onGenerateVideo(prompt, aspectRatio, { videoToExtend });
        } else if (generatedImageData) {
            onGenerateVideo(prompt, aspectRatio, { imageBase64: generatedImageData.base64Image, mimeType: generatedImageData.mimeType });
        } else if (imageFile) {
            onGenerateVideo(prompt, aspectRatio, { imageFile });
        }
    }

    const sourcePreviewUrl = imagePreviewUrl || (generatedImageData ? `data:${generatedImageData.mimeType};base64,${generatedImageData.base64Image}` : null);

    return (
        <div ref={formRef} className="p-6 sm:p-8 rounded-xl bg-black/20 border border-purple-500/20 scroll-mt-8">
            {isImageModalOpen && sourcePreviewUrl && (
                <ImagePreviewModal imageUrl={sourcePreviewUrl} onClose={() => setIsImageModalOpen(false)} />
            )}
            {videoToExtend && (
                <div className="mb-6 p-4 bg-blue-500/20 border border-blue-500 rounded-lg flex justify-between items-center">
                    <div className="flex items-center gap-3">
                       <ExtendIcon className="w-6 h-6 text-blue-300" />
                       <p className="font-semibold text-blue-200">Extend Mode: Continuing video #{videoToExtend.id}.</p>
                    </div>
                    <button onClick={onCancelExtend} className="text-sm font-bold text-blue-200 hover:text-white">Cancel</button>
                </div>
            )}
            <div className="grid grid-cols-1 gap-8">
                <div className="flex flex-col gap-2">
                    <label className="text-lg font-semibold text-white">1. {videoToExtend ? 'Original Video' : 'Source Image'}</label>
                    <div className="h-[300px] w-full relative border-2 border-dashed border-purple-500/50 rounded-lg p-4 text-center bg-white/5 flex flex-col items-center justify-center">
                        {videoToExtend ? (
                            extendPreviewUrl && <video src={extendPreviewUrl} className="h-full w-full object-contain rounded-md" muted autoPlay loop />
                        ) : sourcePreviewUrl ? (
                            <button type="button" onClick={() => setIsImageModalOpen(true)} className="w-full h-full p-0 bg-transparent border-none focus:outline-none focus:ring-2 focus:ring-purple-500 rounded-lg" title="Click to enlarge">
                                <img src={sourcePreviewUrl} alt="Preview" className="h-full w-full object-contain rounded-md cursor-pointer" />
                            </button>
                        ) : (
                             <>
                                <input type="file" accept="image/png, image/jpeg, image/webp" onChange={handleImageChange} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                                <div className="text-purple-300 pointer-events-none">
                                    <UploadIcon className="w-12 h-12 mx-auto mb-2" />
                                    <p>Drag & drop or click to upload</p>
                                    <p className="text-xs mt-1 text-purple-400">(Or generate one from a prompt)</p>
                                </div>
                            </>
                        )}
                    </div>
                    {!videoToExtend && sourcePreviewUrl && (
                        <div className="text-center">
                             <input type="file" accept="image/png, image/jpeg, image/webp" ref={fileInputRef} onChange={handleImageChange} className="hidden" />
                            <button type="button" onClick={handleReplaceImageClick} className="text-sm font-medium text-purple-300 hover:text-purple-100 hover:underline transition-colors">
                                Upload a different image
                            </button>
                        </div>
                    )}
                </div>

                <div className="flex flex-col gap-4 justify-between">
                    <div>
                        <label htmlFor="prompt" className="text-lg font-semibold text-white">2. Describe the Scene</label>
                        <div className="relative mt-2">
                           <textarea id="prompt" value={prompt} onChange={handlePromptChange} placeholder="e.g., The girl discovers a hidden portal..." className="h-[300px] w-full h-24 p-3 pr-12 bg-gray-800 border border-purple-700 rounded-lg text-white placeholder-gray-500 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"/>
                           <button onClick={handleEnhancePromptClick} disabled={isGenerating || isEnhancingPrompt} className="absolute top-2 right-2 p-2 rounded-full bg-purple-600/50 text-purple-200 hover:bg-purple-600 hover:text-white transition-colors disabled:bg-gray-700 disabled:text-gray-400 disabled:cursor-not-allowed" title="Enhance Prompt with AI">
                              {isEnhancingPrompt ? <SpinnerIcon className="w-5 h-5 animate-spin" /> : <MagicWandIcon className="w-5 h-5" />}
                           </button>
                        </div>
                    </div>
                    <div>
                       <label className="text-lg font-semibold text-white">3. Aspect Ratio</label>
                        <div className="mt-2 flex gap-4">
                            {(['16:9', '9:16'] as AspectRatio[]).map(ratio => (
                                <button key={ratio} onClick={() => setAspectRatio(ratio)} className={`px-4 py-2 rounded-lg font-medium transition-colors ${aspectRatio === ratio ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/30' : 'bg-gray-800 text-purple-300 hover:bg-gray-700'}`}>
                                    {ratio} {ratio === '16:9' ? '(Landscape)' : '(Portrait)'}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <div className="mt-10 flex justify-end gap-2">
                         <button onClick={handleGenerateImageClick} disabled={isGenerating} className="bg-blue-600 text-white font-bold py-4 px-10 rounded-lg hover:bg-blue-700 transition-all duration-300 ease-in-out shadow-lg shadow-blue-500/30 disabled:bg-gray-600 disabled:cursor-not-allowed disabled:shadow-none flex items-center justify-center gap-3 w-64">
                           {isGeneratingImage ? <SpinnerIcon className="w-5 h-5 animate-spin" /> : <SparklesIcon className="w-5 h-5" />}
                           {isGeneratingImage ? 'Generating...' : 'Generate Image'}
                        </button>
                <button onClick={handleGenerateVideoClick} disabled={isGenerating} className="bg-purple-600 text-white font-bold py-4 px-10 rounded-lg hover:bg-purple-700 transition-all duration-300 ease-in-out shadow-lg shadow-purple-500/30 disabled:bg-gray-600 disabled:cursor-not-allowed disabled:shadow-none flex items-center justify-center gap-3 w-64">
                   {isGenerating && !isGeneratingImage ? <SpinnerIcon className="w-6 h-6 animate-spin" /> : <SparklesIcon className="w-6 h-6" />}
                   {isGenerating && !isGeneratingImage ? 'Generating...' : videoToExtend ? 'Extend Video' : 'Generate Video'}
                </button>
            </div>
            <div className="w-full flex justify-end p-2">
                {isGenerating && !isGeneratingImage && <p className="mt-4 text-purple-300 animate-pulse">{loadingMessage}</p>}
            </div>
        </div>
    );
}