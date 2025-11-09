import { GoogleGenAI, GeneratedVideo as VeoGeneratedVideo } from "@google/genai";
import { AspectRatio, ImageGenerationResult } from '../types';

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

interface VideoGenerationResult {
    videoObject: VeoGeneratedVideo;
    videoBlob: Blob;
}

export const enhancePrompt = async (
    currentPrompt: string
): Promise<string> => {
    if (!process.env.API_KEY) throw new Error("API_KEY_MISSING");
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    const systemInstruction = `You are an expert prompt engineer for an advanced text-to-video AI model. 
    Your task is to take a user's simple idea and rewrite it into a single, rich, detailed, and cinematic paragraph.
    Analyze the user's input to identify the core subject. Invent and add compelling details about the subject, the tone (e.g., epic, whimsical, mysterious), the lighting (e.g., golden hour, neon glow, cinematic), and the location.
    Do NOT use lists or headings like 'Subject:' or 'Tone:'. Your entire output must be a single, flowing paragraph ready to be used as a prompt.
    For example, if the user provides 'a girl at a party', you should return something like: 'A cinematic shot of a futuristic girl at a vibrant rave party, dancing with wild energy. The lighting is a mix of pulsating neon strobes and soft, glowing lasers, casting dynamic shadows. She is in a vast, underground warehouse, surrounded by a crowd of ecstatic dancers. She wears iridescent clothing that shimmers with every movement.'`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: currentPrompt,
            config: {
                systemInstruction: systemInstruction,
            }
        });
        return response.text;
    } catch (e) {
        console.error("Prompt enhancement failed:", e);
        if (e instanceof Error && e.message.includes("API key not valid")) {
             throw new Error("API_KEY_INVALID");
        }
        throw new Error("Failed to enhance prompt.");
    }
}

export const generateImage = async (
    prompt: string,
    aspectRatio: AspectRatio
): Promise<ImageGenerationResult> => {
    if (!process.env.API_KEY) throw new Error("API_KEY_MISSING");
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    try {
        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: prompt,
            config: {
                numberOfImages: 1,
                aspectRatio: aspectRatio,
                outputMimeType: 'image/png',
            },
        });

        const base64ImageBytes = response.generatedImages[0].image.imageBytes;
        if (!base64ImageBytes) {
            throw new Error("Image generation succeeded but no image data was returned.");
        }
        return { base64Image: base64ImageBytes, mimeType: 'image/png' };
    } catch(e) {
        console.error("Image generation failed:", e);
        if (e instanceof Error && e.message.includes("API key not valid")) {
             throw new Error("API_KEY_INVALID");
        }
        throw new Error("Failed to generate image from prompt.");
    }
}

const pollForVideo = async (
    operation: any,
    onProgress: (message: string) => void
): Promise<VeoGeneratedVideo> => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
    let currentOperation = operation;
    
    onProgress("AI is crafting your video... this can take a few minutes.");
    while (!currentOperation.done) {
        await sleep(10000);
        onProgress("Checking on the video's progress...");
        try {
            currentOperation = await ai.operations.getVideosOperation({ operation: currentOperation });
        } catch (error) {
            console.error("Polling failed:", error);
            if (error instanceof Error && error.message.includes("Requested entity was not found.")) {
                throw new Error("API_KEY_INVALID");
            }
            throw new Error("Failed to check video status. Please try again.");
        }
    }

    onProgress("Finalizing your video...");
    
    // Enhanced Error Handling: Check for an error payload in the completed operation
    if (currentOperation.error) {
        console.error("Video generation operation failed:", JSON.stringify(currentOperation.error, null, 2));
        const errorMessage = `Video generation failed. Code: ${currentOperation.error.code}. Message: ${currentOperation.error.message}`;
        throw new Error(errorMessage);
    }

    const video = currentOperation.response?.generatedVideos?.[0];
    if (!video) {
        // If there's no video AND no error, something unexpected happened. Log the whole object for debugging.
        console.error("Video generation completed but no video data was found. Full operation response:", JSON.stringify(currentOperation, null, 2));
        throw new Error("Video generation completed, but the API response did not contain video data. Please check the console for details.");
    }
    return video;
};

const fetchVideoBlob = async (videoObject: VeoGeneratedVideo): Promise<Blob> => {
    const downloadLink = videoObject?.video?.uri;
    if (!downloadLink) {
        throw new Error("No download link was found in the video object.");
    }

    const videoResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY!}`);
    if (!videoResponse.ok) {
        const errorText = await videoResponse.text();
        console.error("Failed to download video:", errorText);
        throw new Error("Failed to download the generated video.");
    }
    return videoResponse.blob();
}


export const generateVideoFromImage = async (
    prompt: string,
    imageBase64: string,
    mimeType: string,
    aspectRatio: AspectRatio,
    onProgress: (message: string) => void
): Promise<VideoGenerationResult> => {
    if (!process.env.API_KEY) throw new Error("API_KEY_MISSING");
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    onProgress("Initiating video generation...");
    let operation;
    try {
        operation = await ai.models.generateVideos({
            model: 'veo-3.1-fast-generate-preview',
            prompt: prompt,
            image: { imageBytes: imageBase64, mimeType: mimeType },
            config: { numberOfVideos: 1, resolution: '720p', aspectRatio: aspectRatio }
        });
    } catch(e) {
        if (e instanceof Error && e.message.includes("API key not valid")) {
             throw new Error("API_KEY_INVALID");
        }
        throw e;
    }
    
    const videoObject = await pollForVideo(operation, onProgress);
    const videoBlob = await fetchVideoBlob(videoObject);
    
    return { videoObject, videoBlob };
};

export const extendVideo = async (
    prompt: string,
    previousVideo: VeoGeneratedVideo,
    aspectRatio: AspectRatio,
    onProgress: (message: string) => void
): Promise<VideoGenerationResult> => {
    if (!process.env.API_KEY) throw new Error("API_KEY_MISSING");
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    onProgress("Initiating video extension...");
    let operation;
    try {
        operation = await ai.models.generateVideos({
            model: 'veo-3.1-generate-preview',
            prompt: prompt,
            video: previousVideo.video,
            config: {
                numberOfVideos: 1,
                resolution: '720p',
                aspectRatio: aspectRatio,
            }
        });
    } catch(e) {
        if (e instanceof Error && e.message.includes("API key not valid")) {
             throw new Error("API_KEY_INVALID");
        }
        throw e;
    }

    const videoObject = await pollForVideo(operation, onProgress);
    const videoBlob = await fetchVideoBlob(videoObject);
    
    return { videoObject, videoBlob };
};