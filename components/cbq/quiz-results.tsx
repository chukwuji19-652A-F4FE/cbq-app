"use client";

import {
  ArrowRight,
  Home,
  LayoutGrid,
  RotateCcw,
  Star,
  Trophy,
} from "lucide-react";

interface QuizResultsProps {
  title: string;
  stars: number;
  score: number;
  maxScore: number;
  newBest: boolean;
  onPlayAgain: () => void;
  onBooks: () => void;
  onHome: () => void;
  onNext?: () => void;
  backLabel?: string;
}

const MESSAGES = ["Nice try!", "Great work!", "Perfect! You are a Bible star!"];

export function QuizResults({
  title,
  stars,
  score,
  maxScore,
  newBest,
  onPlayAgain,
  onBooks,
  onHome,
  onNext,
  backLabel = "More books",
}: QuizResultsProps) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-center gap-6 px-5 py-10 text-center">
      <Trophy
        size={96}
        strokeWidth={2.25}
        aria-hidden="true"
        className="animate-jump fill-sunshine text-foreground"
      />
      <div>
        <h1 className="font-display text-4xl font-bold text-balance">
          You finished {title}!
        </h1>
        <p className="mt-2 text-xl font-bold text-muted-foreground">
          {MESSAGES[stars - 1]}
        </p>
      </div>

      <div
        role="img"
        aria-label={`You earned ${stars} out of 3 stars`}
        className="flex gap-2"
      >
        {[0, 1, 2].map((i) => (
          <Star
            key={i}
            size={72}
            strokeWidth={2.25}
            aria-hidden="true"
            style={{ animationDelay: `${0.3 + i * 0.35}s` }}
            className={
              i < stars
                ? "animate-pop fill-sunshine text-foreground"
                : "fill-card text-foreground/25"
            }
          />
        ))}
      </div>

      <p className="font-display text-2xl font-semibold">
        Score: {score} / {maxScore}
        {newBest && <span className="block text-lg text-muted-foreground">New best score!</span>}
      </p>

      <div className="flex w-full flex-col gap-5">
        {onNext && (
          <button
            type="button"
            onClick={onNext}
            className="chunky face-sunshine flex items-center justify-center gap-2 rounded-3xl px-6 py-5 font-display text-2xl font-bold"
          >
            Next chapter
            <ArrowRight size={26} strokeWidth={3} aria-hidden="true" />
          </button>
        )}
        <button
          type="button"
          onClick={onPlayAgain}
          className="chunky face-leaf flex items-center justify-center gap-2 rounded-3xl px-6 py-5 font-display text-2xl font-bold"
        >
          <RotateCcw size={26} strokeWidth={3} aria-hidden="true" />
          Play again
        </button>
        <button
          type="button"
          onClick={onBooks}
          className="chunky face-azure flex items-center justify-center gap-2 rounded-3xl px-6 py-4 font-display text-xl font-semibold"
        >
          <LayoutGrid size={24} strokeWidth={2.75} aria-hidden="true" />
          {backLabel}
        </button>
        <button
          type="button"
          onClick={onHome}
          className="chunky face-card flex items-center justify-center gap-2 rounded-3xl px-6 py-4 font-display text-xl font-semibold"
        >
          <Home size={24} strokeWidth={2.75} aria-hidden="true" />
          Home
        </button>
      </div>
    </div>
  );
}
