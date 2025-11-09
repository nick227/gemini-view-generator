import { useState, useEffect } from 'react';
import { FileSystemDirectoryHandle } from 'native-file-system-adapter';

export type StorageMode = 'indexedDB' | 'fileSystem';

// Helper to check for File System Access API support
const isFileSystemApiSupported = () => 'showDirectoryPicker' in window;
const STORAGE_MODE_KEY = 'workspace-storage-mode';

export function useWorkspace() {
    const [isSupported, setIsSupported] = useState(false);
    const [storageMode, setStorageMode] = useState<StorageMode | null>(null);
    const [directoryHandle, setDirectoryHandle] = useState<FileSystemDirectoryHandle | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [permissionError, setPermissionError] = useState<string | null>(null);

    useEffect(() => {
        setIsSupported(isFileSystemApiSupported());
        const savedMode = localStorage.getItem(STORAGE_MODE_KEY) as StorageMode | null;
        
        // Only automatically load IndexedDB mode. File System mode requires user interaction every session for security.
        if (savedMode === 'indexedDB') {
            setStorageMode('indexedDB');
        }
        
        setIsLoading(false);
    }, []);

    const selectDirectory = async () => {
        if (!isSupported) return;
        try {
            // FIX: Cast window to `any` to bypass TypeScript error for `showDirectoryPicker`,
            // which is part of the File System Access API and not in default TS DOM types.
            const handle = await (window as any).showDirectoryPicker();
            // Check for write permissions
            if (await verifyPermission(handle)) {
                 setDirectoryHandle(handle);
                 setStorageMode('fileSystem');
                 setPermissionError(null);
                 // We don't persist file system choice as the handle is not persistent.
                 localStorage.removeItem(STORAGE_MODE_KEY); 
            } else {
                 setPermissionError("Write permission was not granted for the selected folder.");
            }
        } catch (err) {
            console.error("Error selecting directory:", err);
            // User likely cancelled the dialog, which is not an error state.
        }
    };

    const useIndexedDB = () => {
        setStorageMode('indexedDB');
        localStorage.setItem(STORAGE_MODE_KEY, 'indexedDB');
    };
    
    const verifyPermission = async (handle: FileSystemDirectoryHandle): Promise<boolean> => {
        // FIX: Replaced missing `FileSystemHandlePermissionDescriptor` with an inline type
        // to resolve the "Cannot find name" TypeScript error.
        const options: { mode: 'readwrite' } = { mode: 'readwrite' };
        if ((await handle.queryPermission(options)) === 'granted') {
            return true;
        }
        if ((await handle.requestPermission(options)) === 'granted') {
            return true;
        }
        return false;
    }

    return { 
        isSupported, 
        isLoading,
        storageMode, 
        directoryHandle, 
        permissionError,
        selectDirectory, 
        useIndexedDB,
        verifyPermission
    };
}