import React from 'react';
import { SparklesIcon } from './Icons';

const ApiKeySelector: React.FC<{ onSelectKey: () => void; }> = ({ onSelectKey }) => (
    <div className="flex flex-col items-center justify-center h-full text-center">
        <h2 className="text-2xl font-bold text-white mb-4">Welcome to Veo Video Fusion</h2>
        <p className="text-purple-300 mb-6 max-w-md">To generate videos, you need to select an API key. This app uses the Veo model, which may require billing to be enabled on your project.</p>
        <button onClick={onSelectKey} className="bg-purple-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-purple-700 transition-all duration-300 ease-in-out shadow-lg shadow-purple-500/30 flex items-center gap-2"><SparklesIcon className="w-5 h-5" />Select Your API Key</button>
        <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="mt-4 text-sm text-purple-400 hover:text-purple-300 underline">Learn more about billing</a>
    </div>
);

export default ApiKeySelector;
