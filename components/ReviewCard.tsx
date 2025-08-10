import React from 'react';
import { ReviewQuizItem } from '../types';

const CheckIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
  </svg>
);

const XIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
  </svg>
);

interface ReviewCardProps {
    quiz: ReviewQuizItem;
    userAnswer: string | null;
    isAnswered: boolean;
    onAnswerSelect: (answer: string) => void;
    onNextQuiz: () => void;
    onReset: () => void;
    quizNumber: number;
    totalQuizzes: number;
}

export const ReviewCard: React.FC<ReviewCardProps> = ({ quiz, userAnswer, isAnswered, onAnswerSelect, onNextQuiz, onReset, quizNumber, totalQuizzes }) => {
    
    const getButtonClass = (option: string) => {
        if (!isAnswered) {
            return "bg-white hover:bg-indigo-50 border-gray-300";
        }
        if (option === quiz.correctAnswer) {
            return "bg-green-100 border-green-500 text-green-800 ring-2 ring-green-500";
        }
        if (option === userAnswer) {
            return "bg-red-100 border-red-500 text-red-800";
        }
        return "bg-gray-100 border-gray-300 text-gray-500";
    };

    const isCorrect = userAnswer === quiz.correctAnswer;
    const isLastQuiz = quizNumber === totalQuizzes;

    return (
        <div className="text-center animate-fade-in">
            <div className="mb-4 text-sm font-semibold text-gray-500">
                最終確認テスト {quizNumber} / {totalQuizzes}
            </div>

            <p className="text-gray-600 mb-4">この単語の正しい意味を選んでください:</p>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-8">{quiz.word}</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                {quiz.options.map((option) => (
                    <button
                        key={option}
                        onClick={() => onAnswerSelect(option)}
                        disabled={isAnswered}
                        className={`w-full p-4 font-semibold text-center border rounded-lg transition-all duration-200 focus:outline-none ${getButtonClass(option)} disabled:cursor-not-allowed flex items-center justify-center text-lg`}
                    >
                        {option}
                    </button>
                ))}
            </div>

            {isAnswered && (
                <div className={`mt-6 p-4 rounded-lg text-left font-semibold text-lg animate-fade-in flex items-start ${isCorrect ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {isCorrect ? <CheckIcon /> : <XIcon />}
                    <div>
                        <p className="font-bold">{isCorrect ? "正解！" : "残念！"}</p>
                        <p className="mt-2 font-normal text-base">正解は「{quiz.correctAnswer}」です。</p>
                    </div>
                </div>
            )}

            <div className="mt-8 text-center">
                {isAnswered && (
                    <button
                        onClick={onNextQuiz}
                        className="px-10 py-4 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-300 transform hover:scale-105"
                    >
                        {isLastQuiz ? '結果を見る' : '次の問題へ'}
                    </button>
                )}
                 <div className={isAnswered ? 'mt-4' : ''}>
                    <button
                        onClick={onReset}
                        className="text-sm text-gray-500 hover:text-indigo-600 transition-colors font-semibold"
                    >
                        タイトルに戻る
                    </button>
                </div>
            </div>
        </div>
    );
};
