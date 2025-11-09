import { GeneratedVideo as VeoGeneratedVideo } from "@google/genai";
import { FileSystemFileHandle } from 'native-file-system-adapter'; // For type safety

export type AspectRatio = '16:9' | '9:16';

export interface GeneratedImage {
  id?: number;
  type: 'image';
  prompt: string;
  aspectRatio: AspectRatio;
  base64Image: string;
  mimeType: 'image/png';
  createdAt: number;
}

export interface GeneratedVideo {
  id?: number;
  type: 'video';
  prompt: string;
  aspectRatio: AspectRatio;
  veoVideoObject: VeoGeneratedVideo;
  videoBlob?: Blob;
  fileHandle?: FileSystemFileHandle;
  fileName?: string;
  createdAt: number;
}

export type Creation = GeneratedVideo | GeneratedImage;

export interface ImageGenerationResult {
    base64Image: string;
    mimeType: 'image/png';
}