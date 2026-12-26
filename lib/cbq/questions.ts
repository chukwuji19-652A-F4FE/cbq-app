import { OLD_TESTAMENT_QUESTIONS } from "./questions-old";
import { NEW_TESTAMENT_QUESTIONS } from "./questions-new";

export interface Question {
  prompt: string;
  answer: string;
  options: string[];
}

const ALL_QUESTIONS = { ...OLD_TESTAMENT_QUESTIONS, ...NEW_TESTAMENT_QUESTIONS };

export function getQuestions(bookId: string): Question[] {
  const raw = ALL_QUESTIONS[bookId] ?? [];
  return raw.map(([prompt, answer, ...wrong]) => ({
    prompt,
    answer,
    options: [answer, ...wrong],
  }));
}

// Questions use the word "blank" for fill-in gaps: shown as a line, spoken as "blank".
export const forDisplay = (text: string) => text.replace(/\bblank\b/g, "_____");

export function shuffle<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
