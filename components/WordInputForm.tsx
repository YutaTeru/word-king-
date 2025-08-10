import React, { useState } from 'react';
import { QuizLevel, quizLevels } from '../types';

interface WordInputFormProps {
    onSubmit: (words: string, level: QuizLevel) => void;
    isLoading: boolean;
}

export const WordInputForm: React.FC<WordInputFormProps> = ({ onSubmit, isLoading }) => {
    const [words, setWords] = useState('');
    const [selectedLevel, setSelectedLevel] = useState<QuizLevel>('eiken-2');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(words, selectedLevel);
    };

    return (
        <div className="text-center animate-fade-in">
            <form onSubmit={handleSubmit} className="flex flex-col gap-6 justify-center">
                <div>
                     <h2 className="text-xl font-semibold mb-2 text-gray-700">クイズにする英単語を入力</h2>
                    <p className="text-sm text-gray-500 mb-4">クイズにしたい英単語を、スペースや改行で区切って入力してください。<br/>単語ごとに、その単語が選択肢の一つとして含まれるクイズが1問作成されます。</p>
                    <textarea
                        value={words}
                        onChange={(e) => setWords(e.target.value)}
                        placeholder="例:&#10;ephemeral ubiquitous benevolent garrulous"
                        className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-lg focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors resize-none"
                        rows={4}
                        disabled={isLoading}
                        autoFocus
                    />
                </div>

                <div>
                    <h3 className="text-lg font-semibold mb-3 text-gray-700">レベル選択</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {(Object.keys(quizLevels) as QuizLevel[]).map((level) => (
                            <label key={level} className={`flex items-center justify-center p-3 border-2 rounded-lg cursor-pointer transition-colors ${selectedLevel === level ? 'bg-indigo-100 border-indigo-500 text-indigo-800 font-bold' : 'bg-white border-gray-200 hover:border-gray-300 hover:bg-gray-50'}`}>
                                <input
                                    type="radio"
                                    name="level"
                                    value={level}
                                    checked={selectedLevel === level}
                                    onChange={() => setSelectedLevel(level)}
                                    className="sr-only"
                                    disabled={isLoading}
                                />
                                {quizLevels[level]}
                            </label>
                        ))}
                    </div>
                </div>
                
                <button
                    type="submit"
                    className="w-full px-8 py-3 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-300 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105"
                    disabled={isLoading || !words.trim()}
                >
                    クイズ作成！
                </button>
            </form>
        </div>
    );
};