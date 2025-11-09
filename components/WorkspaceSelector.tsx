import React from 'react';
import { SparklesIcon } from './Icons';
import PersistenceWarning from './PersistenceWarning';

interface WorkspaceSelectorProps {
    isSupported: boolean;
    onSelectDirectory: () => void;
    onUseIndexedDB: () => void;
    permissionError: string | null;
    isPersistenceSupported: boolean;
}

const WorkspaceSelector: React.FC<WorkspaceSelectorProps> = ({ isSupported, onSelectDirectory, onUseIndexedDB, permissionError, isPersistenceSupported }) => (
    <div className="flex flex-col items-center justify-center h-full text-center">
        <h2 className="text-2xl font-bold text-white mb-4">Choose Your Workspace</h2>

        {!isPersistenceSupported && <PersistenceWarning />}

        <p className="text-purple-300 mb-6 max-w-lg">
            How would you like to store your generated videos?
        </p>
        
        {permissionError && (
             <div className="bg-red-500/20 border border-red-500 text-red-300 px-4 py-3 rounded-lg relative mb-6" role="alert">
                <strong className="font-bold">Permission Denied: </strong>
                <span className="block sm:inline">{permissionError}</span>
            </div>
        )}
        <div className="flex flex-col sm:flex-row gap-4">
            {isSupported && (
                <button 
                    onClick={onSelectDirectory} 
                    className="bg-purple-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-purple-700 transition-all duration-300 ease-in-out shadow-lg shadow-purple-500/30 flex flex-col items-center gap-2"
                >
                    <span className="flex items-center gap-2"><SparklesIcon className="w-5 h-5" /> Connect to Local Folder</span>
                    <span className="text-xs font-normal text-purple-200">(Recommended)</span>
                </button>
            )}
            <button 
                onClick={onUseIndexedDB} 
                className="bg-gray-700 text-white font-bold py-3 px-6 rounded-lg hover:bg-gray-600 transition-colors"
            >
                <span className="flex items-center gap-2">Use Browser Storage</span>
                <span className="text-xs font-normal text-gray-400">
                    ({isSupported ? 'Fallback' : 'Default for this browser'})
                </span>
            </button>
        </div>
         <p className="text-sm text-purple-400 mt-6 max-w-md">
            Connecting to a local folder saves videos directly to your computer, avoiding browser storage limits.
            Browser storage is private to this website and works great for smaller projects.
        </p>
    </div>
);

export default WorkspaceSelector;