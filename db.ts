import { Dexie, type Table } from 'dexie';
import { GeneratedVideo, GeneratedImage } from './types';

export class CreationsDB extends Dexie {
  videos!: Table<GeneratedVideo>; 
  images!: Table<GeneratedImage>;

  constructor() {
    super('veo-creations-db');
    this.version(1).stores({
      videos: '++id, prompt, aspectRatio, fileName, createdAt',
      images: '++id, prompt, aspectRatio, createdAt'
    });
  }
}

export const db = new CreationsDB();

export const addVideoToDB = async (video: Omit<GeneratedVideo, 'id'>) => {
    return db.videos.add(video as GeneratedVideo);
};

export const addImageToDB = async (image: Omit<GeneratedImage, 'id'>) => {
    return db.images.add(image as GeneratedImage);
};

export const getAllVideosFromDB = async (): Promise<GeneratedVideo[]> => {
    return db.videos.toArray();
};

export const getAllImagesFromDB = async (): Promise<GeneratedImage[]> => {
    return db.images.toArray();
};