import { Packer, Document, Paragraph, TextRun, HeadingLevel, AlignmentType } from 'docx';
import saveAs from 'file-saver';
import { QuizData } from '../types';

export const exportQuizzesToDocx = (quizzes: QuizData[], initialWords: string[]): void => {
    if (!quizzes || quizzes.length === 0) {
        console.error("No quiz data to export.");
        return;
    }

    const docChildren: Paragraph[] = [];

    quizzes.forEach((quiz, index) => {
        const optionItems = quiz.options.map(option =>
            new Paragraph({
                text: `- ${option}`,
                style: "normal",
                indent: { left: 720 }, // 0.5 inch indent
            })
        );
        
        docChildren.push(
            new Paragraph({
                text: `問題 ${index + 1}`,
                heading: HeadingLevel.HEADING_2,
                spacing: { before: 400, after: 200 },
            }),
            new Paragraph({
                children: [ new TextRun({ text: "問題文: ", bold: true }), new TextRun(quiz.question) ],
                spacing: { after: 100 },
            }),
            new Paragraph({
                children: [ new TextRun({ text: "選択肢:", bold: true }) ],
                spacing: { after: 50 },
            }),
            ...optionItems,
            new Paragraph({
                children: [ new TextRun({ text: "正解: ", bold: true }), new TextRun(quiz.correctAnswer) ],
                spacing: { before: 200, after: 100 },
            }),
            new Paragraph({
                children: [ new TextRun({ text: "解説: ", bold: true }), new TextRun(quiz.explanation) ],
                spacing: { after: 400 },
            })
        );

        if (index < quizzes.length - 1) {
            docChildren.push(
                new Paragraph({ text: "", border: { bottom: { color: "auto", space: 1, value: "single", size: 6 } }, spacing: { after: 400, before: 400 }})
            );
        }
    });

    const doc = new Document({
        styles: {
            default: {
                heading1: {
                    run: { font: "Meiryo UI", size: 32, bold: true, color: "333333" },
                    paragraph: { alignment: AlignmentType.CENTER, spacing: { after: 240 } },
                },
                heading2: {
                    run: { font: "Meiryo UI", size: 28, bold: true },
                },
            },
            paragraphStyles: [{
                id: "normal",
                name: "Normal",
                basedOn: "Normal",
                next: "Normal",
                run: { font: "Meiryo UI", size: 22 },
            }],
        },
        sections: [{
            children: [
                new Paragraph({
                    text: "英単語クイズ - 復習シート",
                    heading: HeadingLevel.HEADING_1,
                }),
                new Paragraph({
                    alignment: AlignmentType.RIGHT,
                    style: "normal",
                    children: [
                        new TextRun({
                            text: `作成日: ${new Date().toLocaleDateString('ja-JP')}`,
                            size: 20,
                        }),
                    ],
                    spacing: { after: 200 },
                }),
                 new Paragraph({
                    style: "normal",
                    children: [
                        new TextRun({ text: "学習した単語: ", bold: true }),
                        new TextRun(initialWords.join(', ')),
                    ],
                    spacing: { after: 600 },
                }),
                ...docChildren
            ],
        }],
    });

    Packer.toBlob(doc).then(blob => {
        saveAs(blob, "english-quiz-review.docx");
    });
};