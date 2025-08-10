import React, { useState, useCallback } from 'react';
import { QuizData, QuizLevel } from './types';
import { WordInputForm } from './components/WordInputForm';
import { QuizCard } from './components/QuizCard';
import { LoadingSpinner } from './components/LoadingSpinner';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { generateQuizzes } from './services/geminiService';
import { ResultsScreen } from './components/ResultsScreen';

const App: React.FC = () => {
    // Phase management: 'initial', 'quizzing', 'results'
    const [quizPhase, setQuizPhase] = useState<'initial' | 'quizzing' | 'results'>('initial');

    // Main Quiz State
    const [quizzes, setQuizzes] = useState<QuizData[] | null>(null);
    const [currentQuizIndex, setCurrentQuizIndex] = useState<number>(0);
    const [userAnswer, setUserAnswer] = useState<string | null>(null);
    const [isAnswered, setIsAnswered] = useState<boolean>(false);
    
    // State to hold the initial words for the download feature
    const [initialWords, setInitialWords] = useState<string[]>([]);

    // General State
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    
    const handleReset = useCallback(() => {
        setQuizPhase('initial');
        setQuizzes(null);
        setCurrentQuizIndex(0);
        setUserAnswer(null);
        setIsAnswered(false);
        setInitialWords([]);
        setIsLoading(false);
        setError(null);
    }, []);

    const handleCreateQuizFromWords = useCallback(async (wordsString: string, level: QuizLevel) => {
        handleReset();
        setIsLoading(true);

        const words = wordsString.split(/\s+/).map(w => w.trim()).filter(Boolean);
        if (words.length === 0) {
            setError("クイズを作成する単語を少なくとも1つ入力してください。");
            setIsLoading(false);
            return;
        }
        setInitialWords(words);
        
        try {
            const quizzesData = await generateQuizzes(words, level);
            if (quizzesData && quizzesData.length > 0) {
                setQuizzes(quizzesData);
                setQuizPhase('quizzing');
            } else {
                 setError("クイズを生成できませんでした。もう一度お試しください。");
            }
        } catch (e: any) {
            setError(e.message || "予期せぬエラーが発生しました。");
        } finally {
            setIsLoading(false);
        }
    }, [handleReset]);

    const handleAnswerSelect = (answer: string) => {
        if (!isAnswered) {
            setUserAnswer(answer);
            setIsAnswered(true);
        }
    };
    
    const handleNext = () => {
        if (quizzes && currentQuizIndex < quizzes.length - 1) {
            setCurrentQuizIndex(prev => prev + 1);
            setUserAnswer(null);
            setIsAnswered(false);
        } else {
            setQuizPhase('results');
        }
    };

    const currentQuiz = quizzes ? quizzes[currentQuizIndex] : null;

    const renderContent = () => {
        if (isLoading) {
            return <LoadingSpinner />;
        }
        if (error) {
            return (
                 <div className="text-center">
                    <p className="text-red-500 font-semibold mb-4">{error}</p>
                    <button
                        onClick={handleReset}
                        className="px-6 py-2 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                    >
                        もう一度試す
                    </button>
                </div>
            );
        }

        switch(quizPhase) {
            case 'quizzing':
                return currentQuiz && quizzes && (
                    <QuizCard 
                        quiz={currentQuiz}
                        userAnswer={userAnswer}
                        isAnswered={isAnswered}
                        onAnswerSelect={handleAnswerSelect}
                        onNextQuiz={handleNext}
                        onReset={handleReset}
                        quizNumber={currentQuizIndex + 1}
                        totalQuizzes={quizzes.length}
                    />
                );
            case 'results':
                return quizzes && (
                    <ResultsScreen
                        onReset={handleReset}
                        quizzes={quizzes}
                        initialWords={initialWords}
                    />
                );
            case 'initial':
            default:
                return (
                    <WordInputForm 
                        onSubmit={handleCreateQuizFromWords}
                        isLoading={isLoading} 
                    />
                );
        }
    };

    return (
        <div className="flex flex-col min-h-screen bg-gradient-to-br from-indigo-50 via-white to-violet-50 font-sans text-gray-800">
            <Header />
            <main className="flex-grow container mx-auto px-4 py-8 flex flex-col items-center justify-center">
                <div className="w-full max-w-5xl bg-white rounded-2xl shadow-xl p-8 md:p-12 transition-all duration-500 ease-in-out">
                    {renderContent()}
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default App;