"use client";

import useSWR from "swr";
import { ArrowLeft, BookOpen, RotateCcw } from "lucide-react";
import type { Book } from "@/lib/cbq/books";
import { chapterCount } from "@/lib/cbq/chapters";
import type { Question } from "@/lib/cbq/questions";
import type { BookProgress } from "@/hooks/use-cbq-progress";
import { QuizScreen } from "./quiz-screen";

interface ChapterQuizProps {
  book: Book;
  chapter: number;
  saved: BookProgress | undefined;
  muted: boolean;
  onToggleMuted: () => void;
  onRecord: (updater: (prev: BookProgress | undefined) => BookProgress) => void;
  onBack: () => void;
  onHome: () => void;
  onNext: (chapter: number) => void;
}

const fetcher = async (url: string): Promise<{ questions: Question[] }> => {
  const res = await fetch(url);
  if (!res.ok) throw new Error("Could not load quiz");
  return res.json();
};

export function ChapterQuiz({
  book,
  chapter,
  saved,
  muted,
  onToggleMuted,
  onRecord,
  onBack,
  onHome,
  onNext,
}: ChapterQuizProps) {
  const { data, error, mutate, isLoading } = useSWR(
    `/api/chapter-quiz?book=${book.id}&chapter=${chapter}`,
    fetcher,
    {
      revalidateOnFocus: false,
      revalidateIfStale: false,
      shouldRetryOnError: false,
    },
  );

  if (data) {
    const hasNext = chapter < chapterCount(book.id);
    return (
      <QuizScreen
        key={`${book.id}-${chapter}`}
        title={`${book.name} ${chapter}`}
        subtitle={`${book.testament === "old" ? "Old" : "New"} Testament - Chapter ${chapter}`}
        questions={data.questions}
        saved={saved}
        resumable={false}
        muted={muted}
        onToggleMuted={onToggleMuted}
        onRecord={onRecord}
        onBack={onBack}
        onHome={onHome}
        backLabel="More chapters"
        onNext={hasNext ? () => onNext(chapter + 1) : undefined}
      />
    );
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-4 pb-10 pt-5">
      <button
        type="button"
        onClick={onBack}
        aria-label="Back to chapters"
        className="chunky face-card flex size-12 items-center justify-center rounded-2xl"
      >
        <ArrowLeft size={26} strokeWidth={3} aria-hidden="true" />
      </button>

      <div
        role="status"
        className="flex flex-1 flex-col items-center justify-center gap-6 text-center"
      >
        {isLoading || !error ? (
          <>
            <BookOpen
              size={80}
              strokeWidth={2.25}
              aria-hidden="true"
              className="animate-jump fill-sunshine text-foreground"
            />
            <h1 className="font-display text-3xl font-bold text-balance">
              Getting {book.name} {chapter} ready...
            </h1>
            <p className="text-lg leading-relaxed text-muted-foreground">
              We are making your questions and memory verses. This takes a few
              seconds!
            </p>
          </>
        ) : (
          <>
            <h1 className="font-display text-3xl font-bold text-balance">
              Oops! We could not get the questions.
            </h1>
            <p className="text-lg leading-relaxed text-muted-foreground">
              Check your connection and try again.
            </p>
            <button
              type="button"
              onClick={() => mutate()}
              className="chunky face-leaf flex items-center justify-center gap-2 rounded-3xl px-6 py-4 font-display text-xl font-bold"
            >
              <RotateCcw size={24} strokeWidth={3} aria-hidden="true" />
              Try again
            </button>
          </>
        )}
      </div>
    </div>
  );
}
