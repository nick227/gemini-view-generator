import { useState, useEffect } from 'react';
import { addVideoToDB, getAllVideosFromDB, addImageToDB, getAllImagesFromDB } from '../db';
import { GeneratedVideo, GeneratedImage, Creation } from '../types';

export function useCreationsStore() {
    const [creations, setCreations] = useState<Creation[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const loadCreations = async () => {
            setIsLoading(true);
            const videosFromDB = await getAllVideosFromDB();
            const imagesFromDB = await getAllImagesFromDB();
            const allCreations = [...videosFromDB, ...imagesFromDB];
            allCreations.sort((a, b) => b.createdAt - a.createdAt);
            setCreations(allCreations);
            setIsLoading(false);
        };
        loadCreations();
    }, []);

    const addVideo = async (videoData: Omit<GeneratedVideo, 'id'>) => {
        const newId = await addVideoToDB(videoData);
        const newVideoForState: GeneratedVideo = {
            ...videoData,
            id: newId,
        };
        setCreations(prev => [newVideoForState, ...prev]);
        return newVideoForState;
    };
    
    const addImage = async (imageData: Omit<GeneratedImage, 'id'>) => {
        const newId = await addImageToDB(imageData);
        const newImageForState: GeneratedImage = {
            ...imageData,
            id: newId,
        };
        setCreations(prev => [newImageForState, ...prev]);
        return newImageForState;
    };

    return { creations, isLoading, addVideo, addImage };
}