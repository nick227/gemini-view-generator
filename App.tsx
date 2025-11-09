import React, { useState, useEffect } from 'react';
import { useApiKey } from './hooks/useApiKey';
import { useCreationsStore } from './hooks/useVideoStore';
import { useVideoGeneration } from './hooks/useVideoGeneration';
import { useWorkspace } from './hooks/useWorkspace';
import { usePersistenceCheck } from './hooks/usePersistenceCheck';
import { AspectRatio, GeneratedVideo, ImageGenerationResult, GeneratedImage } from './types';
import { generateImage } from './services/geminiService';
import ApiKeySelector from './components/ApiKeySelector';
import WorkspaceSelector from './components/WorkspaceSelector';
import Loader from './components/Loader';
import Header from './components/Header';
import ErrorMessage from './components/ErrorMessage';
import { GenerationForm } from './components/GenerationForm';
import CreationsGallery from './components/VideoGallery';
import { FileSystemDirectoryHandle } from 'native-file-system-adapter';


export default function App() {
    const { apiKeySelected, isChecking: isCheckingApiKey, selectApiKey, resetApiKey } = useApiKey();
    const { storageMode, directoryHandle, isLoading: isLoadingWorkspace, isSupported, permissionError, selectDirectory, useIndexedDB } = useWorkspace();
    const { creations, isLoading: isLoadingCreations, addVideo, addImage } = useCreationsStore();
    const { isGenerating: isGeneratingVideo, loadingMessage, error, generateAndStore, setError, clearError } = useVideoGeneration(addVideo);
    const { isPersistent, isChecking: isCheckingPersistence } = usePersistenceCheck();
    
    const [isGeneratingImage, setIsGeneratingImage] = useState(false);
    const [videoToExtend, setVideoToExtend] = useState<GeneratedVideo | null>(null);
    const [sourceImageFromGallery, setSourceImageFromGallery] = useState<ImageGenerationResult | null>(null);

    // Reset API key state if generation fails due to an invalid key
    useEffect(() => {
        if (error?.includes("API key")) {
            resetApiKey();
        }
    }, [error, resetApiKey]);

    const handleExtendClick = (video: GeneratedVideo) => {
        setVideoToExtend(video);
        clearError(); // Clear any previous errors
    };
    
    const handleUseImageClick = (image: GeneratedImage) => {
        setSourceImageFromGallery({
            base64Image: image.base64Image,
            mimeType: image.mimeType,
        });
        setVideoToExtend(null);
    };

    const handleGenerateVideo = async (
        prompt: string,
        aspectRatio: AspectRatio,
        source: { imageFile: File } | { videoToExtend: GeneratedVideo } | { imageBase64: string, mimeType: string }
    ) => {
        if (!storageMode) return;
        clearError();
        const success = await generateAndStore(prompt, aspectRatio, source, storageMode, directoryHandle);
        if (success) {
            setVideoToExtend(null); // Reset extend mode after successful generation
        }
    };
    
    const handleGenerateImage = async (prompt: string, aspectRatio: AspectRatio): Promise<ImageGenerationResult | null> => {
        clearError();
        setIsGeneratingImage(true);
        try {
            const result = await generateImage(prompt, aspectRatio);
            if (result) {
                await addImage({
                    type: 'image',
                    prompt,
                    aspectRatio,
                    base64Image: result.base64Image,
                    mimeType: result.mimeType,
                    createdAt: Date.now(),
                });
            }
            return result;
        } catch (err) {
            const e = err as Error;
            if (e.message === "API_KEY_INVALID" || e.message === "API_KEY_MISSING") {
                setError("Your API key seems to be invalid or missing. Please select a valid key.");
            } else {
                setError(e.message || "An unknown error occurred during image generation.");
            }
            return null;
        } finally {
            setIsGeneratingImage(false);
        }
    };
    
    const renderContent = () => {
        if (isCheckingApiKey || isLoadingCreations || isLoadingWorkspace || isCheckingPersistence) {
            return <Loader message="Loading workspace..." />;
        }
        if (!apiKeySelected) {
            return <ApiKeySelector onSelectKey={selectApiKey} />;
        }
        if (!storageMode) {
            return <WorkspaceSelector isSupported={isSupported} onSelectDirectory={selectDirectory} onUseIndexedDB={useIndexedDB} permissionError={permissionError} isPersistenceSupported={isPersistent} />;
        }
        
        return (
            <div className="w-full max-w-4xl mx-auto">
                <Header />
                <ErrorMessage message={error} />
                <GenerationForm 
                    isGenerating={isGeneratingVideo || isGeneratingImage}
                    isGeneratingImage={isGeneratingImage}
                    loadingMessage={loadingMessage}
                    videoToExtend={videoToExtend}
                    onGenerateVideo={handleGenerateVideo}
                    onGenerateImage={handleGenerateImage}
                    onCancelExtend={() => setVideoToExtend(null)}
                    error={error}
                    setError={setError}
                    clearError={clearError}
                    sourceImage={sourceImageFromGallery}
                />
                <CreationsGallery creations={creations} onExtend={handleExtendClick} onUseImage={handleUseImageClick} />
            </div>
        );
    }
    
    return (
        <main className="bg-gradient-to-br from-gray-900 via-purple-900/30 to-gray-900 min-h-screen text-white p-4 sm:p-8 flex items-center justify-center">
             <div className="w-full h-full">{renderContent()}</div>
        </main>
    );
}