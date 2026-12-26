import { generateText } from "ai";
import { z } from "zod";
import { ALL_BOOKS } from "@/lib/cbq/books";
import { chapterCount } from "@/lib/cbq/chapters";
import type { Question } from "@/lib/cbq/questions";
import {
  buildVerseQuestions,
  weave,
  type Verse,
} from "@/lib/cbq/verse-quiz";

export const maxDuration = 60;

const MODEL = "openai/gpt-5-mini";
const MAX_CHAPTER_CHARS = 7000;
const QUIZ_SIZE = 10;

const cache = new Map<string, Question[]>();

const aiSchema = z.object({
  questions: z.array(
    z.object({
      prompt: z.string().min(5),
      answer: z.string().min(1),
      wrong: z.array(z.string().min(1)).min(3),
    }),
  ),
});

async function fetchVerses(bookName: string, chapter: number, single: boolean) {
  const ref = single ? `${bookName} 1:1-200` : `${bookName} ${chapter}`;
  try {
    const res = await fetch(
      `https://bible-api.com/${ref.replace(/ /g, "+")}?translation=web`,
      { signal: AbortSignal.timeout(8000), next: { revalidate: 86400 } },
    );
    if (!res.ok) return [];
    const data = (await res.json()) as {
      verses?: { verse: number; text: string }[];
    };
    return (data.verses ?? []).map<Verse>((v) => ({
      verse: v.verse,
      text: v.text,
    }));
  } catch {
    return [];
  }
}

async function generateStoryQuestions(
  bookName: string,
  chapter: number,
  verses: Verse[],
): Promise<Question[]> {
  const chapterText = verses
    .map((v) => `${v.verse} ${v.text.replace(/\s+/g, " ").trim()}`)
    .join("\n")
    .slice(0, MAX_CHAPTER_CHARS);

  const source = chapterText
    ? `Here is the text of ${bookName} chapter ${chapter}:\n\n${chapterText}\n\nBase every question strictly on this text.`
    : `Base every question on what you know for certain about ${bookName} chapter ${chapter}.`;

  const { text } = await generateText({
    model: MODEL,
    providerOptions: { openai: { reasoningEffort: "low" } },
    prompt: `You write Bible quiz questions for children aged 6 to 12.

${source}

Write 10 multiple-choice questions that cover the whole chapter in order: people, places, events, what God did or said, and the lesson. Use short, simple, kid-friendly words because the questions are read aloud. Each correct answer must be 8 words or fewer and clearly correct. Give exactly 3 wrong answers that sound believable but are clearly wrong for this chapter. Never use the word "blank". Do not mention verse numbers in the question.

Reply with JSON only, in this exact shape:
{"questions":[{"prompt":"...","answer":"...","wrong":["...","...","..."]}]}`,
  });

  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end === -1) return [];
  const parsed = aiSchema.safeParse(JSON.parse(text.slice(start, end + 1)));
  if (!parsed.success) return [];

  const questions: Question[] = [];
  for (const q of parsed.data.questions) {
    const answer = q.answer.trim();
    const seen = new Set([answer.toLowerCase()]);
    const wrong: string[] = [];
    for (const w of q.wrong) {
      const trimmed = w.trim();
      if (!seen.has(trimmed.toLowerCase())) {
        seen.add(trimmed.toLowerCase());
        wrong.push(trimmed);
      }
    }
    if (wrong.length < 3) continue;
    questions.push({
      prompt: q.prompt.trim(),
      answer,
      options: [answer, ...wrong.slice(0, 3)],
    });
  }
  return questions;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const bookId = searchParams.get("book") ?? "";
  const chapter = Number(searchParams.get("chapter"));
  const book = ALL_BOOKS.find((b) => b.id === bookId);
  const total = chapterCount(bookId);

  if (!book || !Number.isInteger(chapter) || chapter < 1 || chapter > total) {
    return Response.json({ error: "Unknown chapter" }, { status: 400 });
  }

  const key = `v3-web:${bookId}:${chapter}`;
  const cached = cache.get(key);
  if (cached) return Response.json({ questions: cached });

  const verses = await fetchVerses(book.name, chapter, total === 1);
  const memory = buildVerseQuestions(book.name, chapter, verses, total);

  let story: Question[] = [];
  try {
    story = await generateStoryQuestions(book.name, chapter, verses);
  } catch (error) {
    console.log("[v0] Story questions failed:", (error as Error).message);
  }

  const questions = weave(
    story.slice(0, QUIZ_SIZE - memory.length),
    memory,
  ).slice(0, QUIZ_SIZE);
  if (questions.length < 3) {
    return Response.json(
      { error: "Could not prepare this chapter" },
      { status: 502 },
    );
  }

  cache.set(key, questions);
  return Response.json({ questions });
}
