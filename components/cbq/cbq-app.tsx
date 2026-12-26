"use client";

import { useEffect, useState } from "react";
import { ALL_BOOKS, type Book, type Testament } from "@/lib/cbq/books";
import { TOTAL_CHAPTERS, chapterKey } from "@/lib/cbq/chapters";
import { getQuestions } from "@/lib/cbq/questions";
import { sounds } from "@/lib/cbq/sound";
import { useCbqProgress } from "@/hooks/use-cbq-progress";
import { AboutScreen } from "./about-screen";
import { BookGrid } from "./book-grid";
import { ChapterGrid } from "./chapter-grid";
import { ChapterQuiz } from "./chapter-quiz";
import { HomeScreen } from "./home-screen";
import { QuizScreen } from "./quiz-screen";

type Screen =
  | { name: "home" }
  | { name: "about" }
  | { name: "books"; testament: Testament }
  | { name: "chapters"; book: Book }
  | { name: "quick"; book: Book }
  | { name: "chapter"; book: Book; chapter: number };

export function CbqApp() {
  const [screen, setScreen] = useState<Screen>({ name: "home" });
  const { state, loaded, saveError, recordBook, recordChapter, setMuted } =
    useCbqProgress();

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [screen]);

  const bookStars = ALL_BOOKS.reduce(
    (sum, b) => sum + (state.books[b.id]?.stars ?? 0),
    0,
  );
  const chapterStars = Object.values(state.chapters).reduce(
    (sum, c) => sum + c.stars,
    0,
  );

  const go = (next: Screen) => {
    if (!state.muted) sounds.tap();
    setScreen(next);
  };

  const screenKey =
    screen.name === "chapter"
      ? `chapter-${screen.book.id}-${screen.chapter}`
      : screen.name;

  return (
    <div key={screenKey} className="animate-slide-in">
      {screen.name === "home" && (
        <HomeScreen
          totalStars={bookStars + chapterStars}
          maxStars={(ALL_BOOKS.length + TOTAL_CHAPTERS) * 3}
          loaded={loaded}
          onPick={(testament) => go({ name: "books", testament })}
          onAbout={() => go({ name: "about" })}
        />
      )}
      {screen.name === "about" && <AboutScreen onBack={() => go({ name: "home" })} />}
      {screen.name === "books" && (
        <BookGrid
          testament={screen.testament}
          progress={state.books}
          chapters={state.chapters}
          onBack={() => go({ name: "home" })}
          onPick={(book) => go({ name: "chapters", book })}
        />
      )}
      {screen.name === "chapters" && (
        <ChapterGrid
          book={screen.book}
          chapters={state.chapters}
          quick={state.books[screen.book.id]}
          onBack={() => go({ name: "books", testament: screen.book.testament })}
          onQuick={() => go({ name: "quick", book: screen.book })}
          onPick={(chapter) => go({ name: "chapter", book: screen.book, chapter })}
        />
      )}
      {screen.name === "quick" && (
        <QuizScreen
          key={screen.book.id}
          title={screen.book.name}
          subtitle={`${screen.book.testament === "old" ? "Old" : "New"} Testament - Quick quiz`}
          questions={getQuestions(screen.book.id)}
          saved={state.books[screen.book.id]}
          resumable
          muted={state.muted}
          onToggleMuted={() => setMuted(!state.muted)}
          onRecord={(updater) => recordBook(screen.book.id, updater)}
          onBack={() => go({ name: "chapters", book: screen.book })}
          onHome={() => go({ name: "home" })}
          backLabel="More chapters"
        />
      )}
      {screen.name === "chapter" && (
        <ChapterQuiz
          book={screen.book}
          chapter={screen.chapter}
          saved={state.chapters[chapterKey(screen.book.id, screen.chapter)]}
          muted={state.muted}
          onToggleMuted={() => setMuted(!state.muted)}
          onRecord={(updater) =>
            recordChapter(chapterKey(screen.book.id, screen.chapter), updater)
          }
          onBack={() => go({ name: "chapters", book: screen.book })}
          onHome={() => go({ name: "home" })}
          onNext={(chapter) => go({ name: "chapter", book: screen.book, chapter })}
        />
      )}

      {saveError && (
        <p
          role="status"
          className="fixed inset-x-4 bottom-4 z-40 mx-auto max-w-sm rounded-2xl border-[3px] border-foreground bg-card px-4 py-2 text-center text-sm font-bold"
        >
          Having trouble saving your stars. We will keep trying!
        </p>
      )}
    </div>
  );
}
