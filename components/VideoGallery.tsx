import React from 'react';
import { Creation, GeneratedVideo, GeneratedImage } from '../types';
import CreationCard from './VideoCard';

interface CreationsGalleryProps {
    creations: Creation[];
    onExtend: (video: GeneratedVideo) => void;
    onUseImage: (image: GeneratedImage) => void;
}

const CreationsGallery: React.FC<CreationsGalleryProps> = ({ creations, onExtend, onUseImage }) => {
    if (creations.length === 0) {
        return null;
    }

    return (
        <div className="mt-12">
            <h2 className="text-3xl font-bold text-white mb-6 text-center">Your Creations</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {creations.map(creation => <CreationCard key={`${creation.type}-${creation.id}`} creation={creation} onExtend={onExtend} onUseImage={onUseImage} />)}
            </div>
        </div>
    );
};

export default CreationsGallery;