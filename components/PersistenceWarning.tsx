import React from 'react';

const PersistenceWarning: React.FC = () => (
    <div className="bg-yellow-500/20 border border-yellow-500 text-yellow-200 px-4 py-3 rounded-lg relative mb-6 text-left" role="alert">
        <strong className="font-bold">Heads up!</strong>
        <p className="text-sm">
            Your browser's privacy settings may prevent your workspace choice and creations from being saved.
        </p>
        <p className="text-xs mt-2 text-yellow-300">
            This is common in Firefox with "Strict" tracking protection or if "Delete cookies and site data when Firefox is closed" is enabled. Your work will be saved for this session only.
        </p>
    </div>
);

export default PersistenceWarning;