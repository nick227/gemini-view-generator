import { useState, useEffect } from 'react';
import { checkStoragePersistence } from '../utils';

interface PersistenceState {
    isPersistent: boolean;
    isChecking: boolean;
}

export function usePersistenceCheck(): PersistenceState {
    const [state, setState] = useState<PersistenceState>({
        isPersistent: true,
        isChecking: true,
    });

    useEffect(() => {
        let isMounted = true;
        
        const performCheck = async () => {
            const result = await checkStoragePersistence();
            if (isMounted) {
                setState({ isPersistent: result, isChecking: false });
            }
        };

        performCheck();

        return () => {
            isMounted = false;
        };
    }, []);

    return state;
}