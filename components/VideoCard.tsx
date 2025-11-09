import React, { useState, useEffect } from 'react';
import { Creation, GeneratedVideo, GeneratedImage } from '../types';
import { DownloadIcon, ExtendIcon, SparklesIcon } from './Icons';
import { generateSafeFileName } from '../utils';

interface CreationCardProps {
    creation: Creation;
    onExtend: (video: GeneratedVideo) => void;
    onUseImage: (image: GeneratedImage) => void;
}

const CreationCard: React.FC<CreationCardProps> = ({ creation, onExtend, onUseImage }) => {
    const [url, setUrl] = useState('');

    useEffect(() => {
        let objectUrl: string | null = null;
        const loadUrl = async () => {
            try {
                if (creation.type === 'video') {
                    if (creation.fileHandle) {
                        const file = await creation.fileHandle.getFile();
                        objectUrl = URL.createObjectURL(file);
                    } else if (creation.videoBlob) {
                        objectUrl = URL.createObjectURL(creation.videoBlob);
                    }
                } else if (creation.type === 'image') {
                    objectUrl = `data:${creation.mimeType};base64,${creation.base64Image}`;
                }
                if (objectUrl) {
                    setUrl(objectUrl);
                }
            } catch (error) {
                console.error("Error creating object URL for creation:", error);
            }
        };

        loadUrl();

        return () => {
            if (objectUrl && objectUrl.startsWith('blob:')) {
                URL.revokeObjectURL(objectUrl);
            }
        };
    }, [creation]);

    if (!url) return null;
    
    const downloadName = creation.type === 'video'
        ? (creation.fileName || generateSafeFileName(creation.prompt, 'mp4'))
        : generateSafeFileName(creation.prompt, 'png');

    return (
        <div className="flex flex-col">
            <div className="w-full rounded-md mb-4 aspect-video bg-black flex items-center justify-center">
                {creation.type === 'video' ? (
                     <video src={url} controls loop className="w-full h-full object-contain z-50" />
                ) : (
                    <img src={url} alt={creation.prompt} className="w-full h-full object-contain z-50" />
                )}
            </div>
            <div className="flex justify-between items-start gap-4 mt-auto">
                <p className="text-sm text-purple-200 flex-1"><span className="font-semibold text-white">Prompt:</span> {creation.prompt}</p>
                <div className="flex gap-2">
                    {creation.type === 'video' ? (
                        <button onClick={() => onExtend(creation)} className="bg-blue-600 text-white p-3 rounded-full hover:bg-blue-700 transition-colors flex-shrink-0" aria-label="Extend video" title="Extend video"><ExtendIcon className="w-5 h-5" /></button>
                    ) : (
                        <button onClick={() => onUseImage(creation)} className="bg-green-600 text-white p-3 rounded-full hover:bg-green-700 transition-colors flex-shrink-0" aria-label="Use as seed" title="Use as seed"><SparklesIcon className="w-5 h-5" /></button>
                    )}
                    <a href={url} download={downloadName} className="bg-purple-600 text-white p-3 rounded-full hover:bg-purple-700 transition-colors flex-shrink-0" aria-label="Download" title="Download"><DownloadIcon className="w-5 h-5" /></a>
                </div>
            </div>
        </div>
    );
};

export default CreationCard;