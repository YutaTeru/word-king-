import { GoogleGenAI, Type } from "@google/genai";
import { QuizData, QuizLevel } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

// Utility function to handle API calls with retry logic for rate limiting
const retryWithBackoff = async <T>(
    apiCall: () => Promise<T>,
    maxRetries = 3,
    initialDelay = 2000 // Start with a 2-second delay
): Promise<T> => {
    let lastError: Error | undefined;
    for (let i = 0; i < maxRetries; i++) {
        try {
            return await apiCall();
        } catch (error: any) {
            lastError = error;
            const errorString = String(error);
            // Check for rate limit error codes
            if (errorString.includes("429") || errorString.includes("RESOURCE_EXHAUSTED")) {
                const delayTime = initialDelay * Math.pow(2, i) + Math.random() * 1000; // Add jitter
                console.warn(`Rate limit hit. Retrying in ${Math.round(delayTime / 1000)}s... (Attempt ${i + 1}/${maxRetries})`);
                await delay(delayTime);
            } else {
                // For other errors (e.g., bad request, server error), fail immediately
                throw error;
            }
        }
    }
    // If all retries fail, throw the last captured error
    console.error("API call failed after multiple retries.", lastError);
    throw lastError;
};


const levelDisplayNames: Record<QuizLevel, string> = {
    'eiken-pre-2': 'EIKEN Grade Pre-2',
    'eiken-2': 'EIKEN Grade 2',
    'eiken-pre-1': 'EIKEN Grade Pre-1',
    'common-test': 'the Japanese Common Test for University Admissions',
};

const baseQuizProperties = {
    options: {
        type: Type.ARRAY,
        description: "An array of 4 English words for the quiz options. This array MUST include the original user-provided word. The other three words should be plausible distractors suitable for the specified difficulty level.",
        items: { type: Type.STRING },
    },
    correctAnswer: {
        type: Type.STRING,
        description: "The correct word for the quiz, chosen randomly from the 'options' array. It does not have to be the user's original word.",
    },
    question: {
        type: Type.STRING,
        description: "An English sentence with a blank (____) where the correct word should go. The sentence must provide strong context for the correct answer and match the specified difficulty level.",
    },
    explanation: {
        type: Type.STRING,
        description: "A brief and simple explanation in Japanese about why the correct word fits the context and what it means.",
    },
    translation: {
        type: Type.STRING,
        description: "A full and natural Japanese translation of the 'question' sentence.",
    },
};

const quizWithEmojiSchema = {
    type: Type.OBJECT,
    properties: {
        emoji: {
            type: Type.STRING,
            description: "A single string containing 2 to 3 emojis that visually represent the theme or context of the question sentence. For example: '🌍✈️🗺️' for a travel-themed question.",
        },
        ...baseQuizProperties,
    },
    required: ["emoji", "options", "correctAnswer", "question", "explanation", "translation"],
};

const createQuiz = async (userWord: string, level: QuizLevel): Promise<QuizData> => {
    const levelDescription = levelDisplayNames[level];

    const visualElementDescription = "- **emoji**: A short string of 2-3 emojis that visually represent the question's context.";

    const prompt = `You are an expert English teacher creating a high-quality vocabulary quiz for Japanese learners.
The user has provided the word: "${userWord}".
The quiz difficulty must be suitable for a learner at the ${levelDescription} level.

Your task is to create a single, complete quiz item based on this word. Follow these steps:
1.  Generate three other plausible English words (distractors) that are thematically or difficulty-wise similar to "${userWord}" and appropriate for the specified level.
2.  Combine "${userWord}" and the three distractors to form the four quiz options.
3.  Randomly select one of these four words to be the correct answer. The user's word does not have to be the correct answer.
4.  Based on the chosen correct answer, create the following:
    ${visualElementDescription}
    - **question**: An English sentence with a blank (____) where the correct word fits perfectly. The sentence's complexity must match the difficulty level.
    - **explanation**: A brief and simple explanation in Japanese for the correct answer.
    - **translation**: A full and natural Japanese translation of the question sentence.
5.  **This is the most important rule:** The question and options must be designed so that only ONE of the four words can be the correct answer. The other three words (distractors) must be clearly and unambiguously incorrect in the sentence's context. There should be absolutely no possibility of multiple correct answers.

Please provide the output as a single JSON object that adheres to the provided schema. The 'options' array must contain the original word "${userWord}".`;

    const textResponse = await retryWithBackoff(() => ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: quizWithEmojiSchema,
        },
    }));

    const quizContent = JSON.parse(textResponse.text);

    if (!quizContent.options.includes(userWord)) {
        quizContent.options.pop();
        quizContent.options.push(userWord);
    }

    return {
        question: quizContent.question,
        options: [...quizContent.options].sort(() => Math.random() - 0.5),
        correctAnswer: quizContent.correctAnswer,
        explanation: quizContent.explanation,
        emoji: quizContent.emoji,
        translation: quizContent.translation,
    };
};

export const generateQuizzes = async (userWords: string[], level: QuizLevel): Promise<QuizData[]> => {
    if (userWords.length === 0) {
        return [];
    }
    
    const quizzes: QuizData[] = [];
    try {
        for (const [index, word] of userWords.entries()) {
            const quiz = await createQuiz(word, level);
            quizzes.push(quiz);

            if (index < userWords.length - 1) {
                await delay(1000); 
            }
        }
        return quizzes;
    } catch (error) {
        console.error("Error generating quizzes:", error);
        const errorString = (error instanceof Error) ? error.message : String(error);
        if (errorString.includes("429") || errorString.includes("RESOURCE_EXHAUSTED") || errorString.includes("exceeded your current quota")) {
            throw new Error("APIの利用が一時的に制限されています。一度に生成するクイズの数を減らすか、時間を置いてから再度お試しください。");
        }
        throw new Error("クイズの生成中にエラーが発生しました。入力内容を確認し、もう一度お試しください。");
    }
};