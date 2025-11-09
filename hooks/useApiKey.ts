import { useState, useEffect } from 'react';

export function useApiKey() {
    const [apiKeySelected, setApiKeySelected] = useState(false);
    const [isChecking, setIsChecking] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const checkApiKey = async () => {
            setIsChecking(true);
            if (typeof window.aistudio?.hasSelectedApiKey === 'function') {
                const hasKey = await window.aistudio.hasSelectedApiKey();
                setApiKeySelected(hasKey);
            } else {
                // In environments without the SDK, assume key is handled elsewhere.
                setApiKeySelected(true); 
            }
            setIsChecking(false);
        };
        checkApiKey();
    }, []);

    const selectApiKey = async () => {
        if (typeof window.aistudio?.openSelectKey === 'function') {
            await window.aistudio.openSelectKey();
            // Assume selection was successful to provide immediate UI feedback.
            setApiKeySelected(true); 
        } else {
            setError("API key selection is not available in this environment.");
        }
    };

    const resetApiKey = () => {
        setApiKeySelected(false);
    }

    return { apiKeySelected, isChecking, error, selectApiKey, resetApiKey };
}
