import { useState, useEffect, useCallback } from 'react';
import { generateVideoFromImage, extendVideo } from '../services/geminiService';
import { AspectRatio, GeneratedVideo } from '../types';
import { LOADING_MESSAGES } from '../constants';
import { fileToBase64, generateSafeFileName } from '../utils';
import { StorageMode } from './useWorkspace';
import { FileSystemDirectoryHandle } from 'native-file-system-adapter';

type AddVideoFunction = (videoData: Omit<GeneratedVideo, 'id'>) => Promise<GeneratedVideo>;

type GenerateAndStoreFunction = (
    prompt: string,
    aspectRatio: AspectRatio,
    source: { imageFile: File } | { videoToExtend: GeneratedVideo } | { imageBase64: string, mimeType: string },
    storageMode: StorageMode,
    directoryHandle?: FileSystemDirectoryHandle | null,
) => Promise<boolean>; // Returns true on success, false on failure

export function useVideoGeneration(addVideo: AddVideoFunction) {
    const [isGenerating, setIsGenerating] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState(LOADING_MESSAGES[0]);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let interval: number;
        if (isGenerating) {
            let messageIndex = 0;
            interval = window.setInterval(() => {
                setLoadingMessage(LOADING_MESSAGES[messageIndex]);
                messageIndex = (messageIndex + 1) % LOADING_MESSAGES.length;
            }, 3000);
        }
        return () => clearInterval(interval);
    }, [isGenerating]);
    
    const generateAndStore: GenerateAndStoreFunction = useCallback(async (prompt, aspectRatio, source, storageMode, directoryHandle) => {
        setIsGenerating(true);
        setError(null);
        setLoadingMessage(LOADING_MESSAGES[0]);

        try {
            let result;
            if ('videoToExtend' in source) {
                 result = await extendVideo(prompt, source.videoToExtend.veoVideoObject, aspectRatio, setLoadingMessage);
            } else {
                const imageBase64 = 'imageFile' in source ? await fileToBase64(source.imageFile) : source.imageBase64;
                const mimeType = 'imageFile' in source ? source.imageFile.type : source.mimeType;
                result = await generateVideoFromImage(prompt, imageBase64, mimeType, aspectRatio, setLoadingMessage);
            }
            
            const newVideoData: Omit<GeneratedVideo, 'id'> = {
                type: 'video',
                prompt,
                aspectRatio,
                veoVideoObject: result.videoObject,
                createdAt: Date.now(),
            };

            if (storageMode === 'fileSystem' && directoryHandle) {
                const fileName = generateSafeFileName(prompt, 'mp4');
                const fileHandle = await directoryHandle.getFileHandle(fileName, { create: true });
                const writable = await fileHandle.createWritable();
                await writable.write(result.videoBlob);
                await writable.close();
                newVideoData.fileHandle = fileHandle;
                newVideoData.fileName = fileName;
            } else {
                newVideoData.videoBlob = result.videoBlob;
            }

            await addVideo(newVideoData);
            return true;

        } catch (err) {
            const e = err as Error;
            console.error(e);
            if (e.message === "API_KEY_INVALID" || e.message === "API_KEY_MISSING") {
                setError("Your API key seems to be invalid or missing. Please select a valid key.");
            } else if (e.name === 'NotAllowedError') {
                 setError("Permission to write to the selected directory was denied. Please choose another folder or refresh and use the default storage.");
            } else {
                setError(e.message || "An unknown error occurred.");
            }
            return false;
        } finally {
            setIsGenerating(false);
        }
    }, [addVideo]);

    return { isGenerating, loadingMessage, error, generateAndStore, setError, clearError: () => setError(null) };
}