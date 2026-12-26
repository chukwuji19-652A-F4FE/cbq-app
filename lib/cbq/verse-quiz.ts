import type { Question } from "./questions";

export interface Verse {
  verse: number;
  text: string;
}

const STOP_WORDS = new Set(
  "that this with from they them their then there were have hath unto thou thee thy thine shall will would which when what into upon over also been your ours these those than only about after before because while where whom whose".split(
    " ",
  ),
);

const FALLBACK_WORDS = [
  "love",
  "light",
  "peace",
  "faith",
  "hope",
  "mercy",
  "grace",
  "truth",
  "heaven",
  "power",
];

const collapse = (text: string) => text.replace(/\s+/g, " ").trim();
const core = (word: string) => word.replace(/^[^A-Za-z']+|[^A-Za-z']+$/g, "");

function shuffled<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const matchCase = (word: string, like: string) =>
  like[0] === like[0].toUpperCase()
    ? word[0].toUpperCase() + word.slice(1)
    : word.toLowerCase();

const FAMOUS_REFERENCES = [
  "John 3:16",
  "Psalm 23:1",
  "Matthew 5:9",
  "Romans 8:28",
  "Philippians 4:13",
  "Proverbs 3:5",
  "Isaiah 41:10",
  "Genesis 1:1",
  "Joshua 1:9",
  "Matthew 28:19",
  "Jeremiah 29:11",
  "Psalm 119:105",
  "Romans 3:23",
  "Ephesians 2:8",
  "1 John 4:8",
  "Revelation 3:20",
  "Luke 2:11",
  "Matthew 10:8",
  "Acts 1:8",
  "Hebrews 11:1",
  "Revelation 3:16",
  "John 5:20",
  "Exodus 20:12",
  "Galatians 5:22",
];

export function buildVerseQuestions(
  bookName: string,
  chapter: number,
  verses: Verse[],
  totalChapters: number,
  max = 4,
): Question[] {
  const cleaned = verses.map((v) => ({ verse: v.verse, text: collapse(v.text) }));

  const within = (min: number, maxLen: number) =>
    cleaned.filter(
      (v) =>
        v.text.length >= min &&
        v.text.length <= maxLen &&
        v.text.split(" ").length >= 7,
    );
  let candidates = within(50, 220);
  if (candidates.length < 3) candidates = within(30, 300);

  const count = Math.min(max, candidates.length);
  const step = candidates.length / Math.max(count, 1);
  const questions: Question[] = [];

  for (let i = 0; i < count; i++) {
    const verse = candidates[Math.floor(i * step)];
    const answer = `${bookName} ${chapter}:${verse.verse}`;

    const sameBook: string[] = [];
    if (totalChapters > 1) {
      const otherChapter =
        chapter === totalChapters
          ? chapter - 1
          : chapter === 1
            ? 2
            : Math.random() < 0.5
              ? chapter - 1
              : chapter + 1;
      sameBook.push(
        `${bookName} ${otherChapter}:${1 + Math.floor(Math.random() * 20)}`,
      );
    } else {
      const other = cleaned.find((v) => v.verse !== verse.verse);
      if (other) sameBook.push(`${bookName} 1:${other.verse}`);
    }

    const distractors = [
      ...sameBook,
      ...shuffled(FAMOUS_REFERENCES.filter((r) => !r.startsWith(`${bookName} `))),
    ]
      .filter((r, idx, all) => r !== answer && all.indexOf(r) === idx)
      .slice(0, 3);

    if (distractors.length < 3) continue;

    questions.push({
      prompt: `Memory verse time! Which verse says: ${verse.text}`,
      answer,
      options: [answer, ...distractors],
    });
  }

  return questions;
}

export function weave(story: Question[], memory: Question[]): Question[] {
  const result: Question[] = [];
  const queue = [...memory];
  story.forEach((q, i) => {
    result.push(q);
    if ((i + 1) % 2 === 0 && queue.length > 0) result.push(queue.shift()!);
  });
  return result.concat(queue);
}
