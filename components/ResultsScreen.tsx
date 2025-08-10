import React from 'react';
import { QuizData } from '../types';
import { exportQuizzesToDocx } from '../services/wordExportService';

interface ResultsScreenProps {
    onReset: () => void;
    quizzes: QuizData[];
    initialWords: string[];
}

export const ResultsScreen: React.FC<ResultsScreenProps> = ({ onReset, quizzes, initialWords }) => {
    
    const message = 'お疲れ様でした！復習して完璧を目指しましょう。';

    const handleDownload = () => {
        if (quizzes && initialWords) {
            exportQuizzesToDocx(quizzes, initialWords);
        }
    };

    return (
        <div className="text-center animate-fade-in p-8 flex flex-col items-center">
            <h2 className="text-3xl font-bold text-gray-800 mb-4">クイズ完了！</h2>
            
            <p className="text-xl text-gray-600 font-semibold my-8">{message}</p>

            <div className="flex flex-col gap-4 w-full max-w-xs">
                <button
                    onClick={onReset}
                    className="w-full px-10 py-4 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-300 transform hover:scale-105"
                >
                    もう一度挑戦する
                </button>
                <button
                    onClick={handleDownload}
                    className="w-full px-10 py-4 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-all duration-300 transform hover:scale-105"
                >
                    復習用にWordをダウンロード
                </button>
            </div>
        </div>
    );
};