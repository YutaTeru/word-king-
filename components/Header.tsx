
import React from 'react';

export const Header: React.FC = () => {
    return (
        <header className="w-full p-4 text-center">
            <h1 className="text-3xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-violet-600">
                英単語クイズジェネレーター
            </h1>
            <p className="text-gray-500 mt-1">AIがあなたのためのクイズを作成します</p>
        </header>
    );
};
