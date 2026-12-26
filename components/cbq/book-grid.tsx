"use client";

import type { CSSProperties } from "react";
import { ArrowLeft } from "lucide-react";
import { booksFor, type Book, type Testament } from "@/lib/cbq/books";
import { chapterCount, chapterKey } from "@/lib/cbq/chapters";
import type { BookProgress } from "@/hooks/use-cbq-progress";

interface BookGridProps {
  testament: Testament;
  progress: Record<string, BookProgress>;
  chapters: Record<string, BookProgress>;
  onBack: () => void;
  onPick: (book: Book) => void;
}

const FACES = ["face-coral", "face-sunshine", "face-leaf", "face-azure"];

export function BookGrid({
  testament,
  chapters,
  onBack,
  onPick,
}: BookGridProps) {
  const books = booksFor(testament);
  const title = testament === "old" ? "Old Testament" : "New Testament";
  const doneIn = (book: Book) =>
    Array.from({ length: chapterCount(book.id) }, (_, i) => i + 1).filter(
      (c) => (chapters[chapterKey(book.id, c)]?.stars ?? 0) > 0,
    ).length;
  const finished = books.reduce((sum, b) => sum + doneIn(b), 0);
  const totalChapters = books.reduce((sum, b) => sum + chapterCount(b.id), 0);

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col px-4 pb-10 pt-5">
      <header className="mb-6 flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to home"
          className="chunky face-card flex size-12 shrink-0 items-center justify-center rounded-2xl"
        >
          <ArrowLeft size={26} strokeWidth={3} aria-hidden="true" />
        </button>
        <div className="flex min-w-0 flex-col">
          <h1 className="font-display text-2xl font-bold leading-tight text-balance">
            {title}
          </h1>
          <p className="text-sm font-bold text-muted-foreground">
            {finished} of {totalChapters} chapters done - pick a book!
          </p>
        </div>
      </header>

      <ul className="grid grid-cols-3 gap-x-3 gap-y-5 sm:grid-cols-4 md:grid-cols-5">
        {books.map((book, i) => {
          const done = doneIn(book);
          const count = chapterCount(book.id);
          return (
            <li key={book.id}>
              <button
                type="button"
                onClick={() => onPick(book)}
                style={
                  { animationDelay: `${Math.min(i, 20) * 25}ms` } as CSSProperties
                }
                className={`chunky ${FACES[i % FACES.length]} relative flex min-h-32 w-full animate-pop flex-col items-center justify-between gap-1 rounded-3xl px-1.5 pb-2.5 pt-3`}
              >
                <span className="flex size-8 items-center justify-center rounded-full border-[3px] border-foreground bg-card font-display text-base font-bold">
                  {book.number}
                </span>
                <span className="font-display text-[0.95rem] font-semibold leading-tight text-balance break-words hyphens-auto">
                  {book.name}
                </span>
                <span className="rounded-full border-2 border-foreground bg-card px-2 text-xs font-bold">
                  {done}/{count} chapters
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
