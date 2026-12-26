"use client";

import type { CSSProperties } from "react";
import { ArrowLeft, Zap } from "lucide-react";
import type { Book } from "@/lib/cbq/books";
import { chapterCount, chapterKey } from "@/lib/cbq/chapters";
import { getQuestions } from "@/lib/cbq/questions";
import type { BookProgress } from "@/hooks/use-cbq-progress";
import { StarRow } from "./star-row";

interface ChapterGridProps {
  book: Book;
  chapters: Record<string, BookProgress>;
  quick: BookProgress | undefined;
  onBack: () => void;
  onQuick: () => void;
  onPick: (chapter: number) => void;
}

const FACES = ["face-coral", "face-sunshine", "face-leaf", "face-azure"];

export function ChapterGrid({
  book,
  chapters,
  quick,
  onBack,
  onQuick,
  onPick,
}: ChapterGridProps) {
  const count = chapterCount(book.id);
  const list = Array.from({ length: count }, (_, i) => i + 1);
  const finished = list.filter(
    (c) => (chapters[chapterKey(book.id, c)]?.stars ?? 0) > 0,
  ).length;
  const hasQuick = getQuestions(book.id).length > 0;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col px-4 pb-10 pt-5">
      <header className="mb-6 flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to books"
          className="chunky face-card flex size-12 shrink-0 items-center justify-center rounded-2xl"
        >
          <ArrowLeft size={26} strokeWidth={3} aria-hidden="true" />
        </button>
        <div className="flex min-w-0 flex-col">
          <h1 className="font-display text-2xl font-bold leading-tight text-balance">
            {book.name}
          </h1>
          <p className="text-sm font-bold text-muted-foreground">
            {finished} of {count} chapters done - pick a chapter!
          </p>
        </div>
      </header>

      {hasQuick && (
        <button
          type="button"
          onClick={onQuick}
          className="chunky face-sunshine mb-6 flex w-full items-center gap-3 rounded-3xl px-4 py-3 text-left"
        >
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full border-[3px] border-foreground bg-card">
            <Zap size={24} strokeWidth={2.75} aria-hidden="true" />
          </span>
          <span className="flex flex-1 flex-col">
            <span className="font-display text-xl font-bold leading-tight">
              Quick quiz
            </span>
            <span className="text-sm font-bold">
              A short quiz about the whole book
            </span>
          </span>
          <StarRow count={quick?.stars ?? 0} size={16} />
        </button>
      )}

      <ul className="grid grid-cols-4 gap-x-3 gap-y-4 sm:grid-cols-5 md:grid-cols-6">
        {list.map((chapter) => {
          const saved = chapters[chapterKey(book.id, chapter)];
          return (
            <li key={chapter}>
              <button
                type="button"
                onClick={() => onPick(chapter)}
                aria-label={`Chapter ${chapter}, ${saved?.stars ?? 0} of 3 stars`}
                style={
                  {
                    animationDelay: `${Math.min(chapter, 24) * 20}ms`,
                  } as CSSProperties
                }
                className={`chunky ${FACES[(chapter - 1) % FACES.length]} flex min-h-24 w-full animate-pop flex-col items-center justify-center gap-1.5 rounded-3xl px-1 py-2`}
              >
                <span className="font-display text-2xl font-bold leading-none">
                  {chapter}
                </span>
                <StarRow count={saved?.stars ?? 0} size={13} />
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
