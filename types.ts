export type QuizLevel = 'eiken-pre-2' | 'eiken-2' | 'eiken-pre-1' | 'common-test';

export const quizLevels: Record<QuizLevel, string> = {
    'eiken-pre-2': '英検準2級',
    'eiken-2': '英検2級',
    'eiken-pre-1': '英検準1級',
    'common-test': '共通テスト',
};

export interface QuizData {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  emoji?: string;
  translation: string;
}

export interface ReviewQuizItem {
  word: string;
  options: string[];
  correctAnswer: string;
}