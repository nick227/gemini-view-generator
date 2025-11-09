import React from 'react';

interface ImagePreviewModalProps {
    imageUrl: string;
    onClose: () => void;
}

const ImagePreviewModal: React.FC<ImagePreviewModalProps> = ({ imageUrl, onClose }) => {
    return (
        <div 
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 cursor-pointer"
            onClick={onClose}
            aria-modal="true"
            role="dialog"
            title="Close preview"
        >
            <img 
                src={imageUrl} 
                alt="Enlarged preview" 
                className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
            />
        </div>
    );
};

export default ImagePreviewModal;
