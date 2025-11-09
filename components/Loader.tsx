import React from 'react';

const Loader: React.FC<{ message: string; }> = ({ message }) => (
    <div className="flex flex-col items-center justify-center text-center h-full">
        <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-purple-500"></div>
        <p className="mt-6 text-lg text-white font-semibold">{message}</p>
    </div>
);

export default Loader;
