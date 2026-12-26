"use client";

import { ArrowLeft, BookOpen, Music, Star, Volume2 } from "lucide-react";

interface AboutScreenProps {
  onBack: () => void;
}

const FEATURES = [
  {
    icon: BookOpen,
    title: "All 66 books",
    text: "Pick the Old or New Testament, choose a book, then play its chapters.",
  },
  {
    icon: Volume2,
    title: "Read aloud",
    text: "Every question and answer is spoken, so early readers can play too.",
  },
  {
    icon: Music,
    title: "Joyful sounds",
    text: "Correct answers bring confetti and happy music. Wrong answers get a gentle try-again tune.",
  },
  {
    icon: Star,
    title: "Earn stars",
    text: "Collect up to three stars on every quiz and watch your total grow.",
  },
];

export function AboutScreen({ onBack }: AboutScreenProps) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-6 px-5 pb-10 pt-6">
      <button
        type="button"
        onClick={onBack}
        className="chunky face-sunshine flex w-fit items-center gap-2 rounded-full px-4 py-2 font-display text-lg font-semibold"
      >
        <ArrowLeft size={22} strokeWidth={2.5} aria-hidden="true" />
        Back
      </button>

      <header className="flex flex-col gap-2">
        <h1 className="font-display text-4xl font-bold text-balance">
          About CBQ
        </h1>
        <p className="font-display text-xl font-semibold text-balance">
          Children&apos;s Bible Quiz
        </p>
        <p className="text-lg leading-relaxed text-pretty text-muted-foreground">
          A cheerful quiz that helps kids explore the stories of the Bible, one
          book and one chapter at a time.
        </p>
      </header>

      <ul className="flex flex-col gap-4">
        {FEATURES.map(({ icon: Icon, title, text }) => (
          <li
            key={title}
            className="flex items-start gap-4 rounded-3xl border-[3px] border-foreground bg-card p-4"
          >
            <Icon size={32} strokeWidth={2.5} aria-hidden="true" className="mt-1 shrink-0" />
            <div className="flex flex-col">
              <h2 className="font-display text-xl font-semibold">{title}</h2>
              <p className="text-base leading-relaxed text-muted-foreground">{text}</p>
            </div>
          </li>
        ))}
      </ul>

      <p className="text-center text-sm leading-relaxed text-muted-foreground">
        Your stars are saved to your Pi account. The optional support button on
        the home screen helps keep CBQ growing.
      </p>
    </div>
  );
}
