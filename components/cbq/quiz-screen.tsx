"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Heart,
  PartyPopper,
  Star,
  Trophy,
  Volume2,
  VolumeX,
} from "lucide-react";
import { forDisplay, shuffle, type Question } from "@/lib/cbq/questions";
import { sounds } from "@/lib/cbq/sound";
import { cancelSpeech, speakItems } from "@/lib/cbq/speech";
import type { BookProgress } from "@/hooks/use-cbq-progress";
import { cn } from "@/lib/utils";
import { Confetti } from "./confetti";
import { QuizResults } from "./quiz-results";
import { StarRow } from "./star-row";

interface QuizScreenProps {
  title: string;
  subtitle: string;
  questions: Question[];
  saved: BookProgress | undefined;
  resumable: boolean;
  muted: boolean;
  onToggleMuted: () => void;
  onRecord: (updater: (prev: BookProgress | undefined) => BookProgress) => void;
  onBack: () => void;
  onHome: () => void;
  backLabel?: string;
  onNext?: () => void;
}

const FACES = ["face-coral", "face-sunshine", "face-leaf", "face-azure"];
const LABELS = ["A", "B", "C", "D"];
const CHEERS = ["Great job!", "Hooray!", "You got it!", "Awesome!", "Super star!"];
const NUDGES = [
  "Oops! Try again, you can do it!",
  "Almost! Give it another go!",
  "Good try! Pick another one!",
  "Don't give up, friend!",
];
const CELEBRATION_ICONS = [Star, PartyPopper, Trophy];

const pick = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)];
const starsFor = (score: number, total: number) => {
  const ratio = score / (total * 10);
  return ratio >= 0.9 ? 3 : ratio >= 0.6 ? 2 : 1;
};
const withoutResume = (p: BookProgress | undefined): BookProgress => ({
  stars: p?.stars ?? 0,
  best: p?.best ?? 0,
  plays: p?.plays ?? 0,
});

export function QuizScreen({
  title,
  subtitle,
  questions,
  saved,
  resumable,
  muted,
  onToggleMuted,
  onRecord,
  onBack,
  onHome,
  backLabel,
  onNext,
}: QuizScreenProps) {
  const total = questions.length;
  const resumeAt = resumable ? saved?.resumeIndex : undefined;
  const canResume = resumeAt !== undefined && resumeAt > 0 && resumeAt < total;

  const [phase, setPhase] = useState<"intro" | "playing" | "done">(
    canResume ? "intro" : "playing",
  );
  const [runKey, setRunKey] = useState(0);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [wrong, setWrong] = useState<number[]>([]);
  const [solved, setSolved] = useState(false);
  const [message, setMessage] = useState("");
  const [burst, setBurst] = useState(0);
  const [speakingIdx, setSpeakingIdx] = useState<number | null>(null);
  const [result, setResult] = useState<{
    stars: number;
    score: number;
    newBest: boolean;
  } | null>(null);

  const mutedRef = useRef(muted);
  mutedRef.current = muted;

  const shuffledOptions = useMemo(
    () => questions.map((q) => shuffle(q.options)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [questions, runKey],
  );

  const question = questions[index];
  const options = shuffledOptions[index] ?? [];
  const correctIdx = question ? options.indexOf(question.answer) : -1;

  const readAloud = useCallback(() => {
    if (!question) return;
    speakItems(
      [
        { text: question.prompt },
        ...options.map((opt, i) => ({ text: `${LABELS[i]}. ${opt}`, id: i })),
      ],
      setSpeakingIdx,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question, shuffledOptions, index]);

  useEffect(() => {
    if (phase !== "playing") return;
    if (!mutedRef.current) readAloud();
    return () => {
      cancelSpeech();
      setSpeakingIdx(null);
    };
  }, [phase, index, runKey, readAloud]);

  const say = (text: string) => {
    if (!mutedRef.current) speakItems([{ text }]);
  };

  const resetRun = () => {
    setIndex(0);
    setScore(0);
    setWrong([]);
    setSolved(false);
    setMessage("");
    setResult(null);
    setRunKey((k) => k + 1);
  };

  const continueSaved = () => {
    setIndex(resumeAt ?? 0);
    setScore(saved?.resumeScore ?? 0);
    setPhase("playing");
  };

  const startOver = () => {
    onRecord(withoutResume);
    resetRun();
    setPhase("playing");
  };

  const choose = (i: number) => {
    if (solved || wrong.includes(i) || phase !== "playing") return;

    if (i === correctIdx) {
      const earned = wrong.length === 0 ? 10 : 5;
      const newScore = score + earned;
      const cheer = pick(CHEERS);
      setScore(newScore);
      setSolved(true);
      setMessage(cheer);
      setBurst((b) => b + 1);
      if (!muted) sounds.correct();
      say(cheer);

      if (index + 1 < total) {
        if (resumable) {
          onRecord((p) => ({
            ...withoutResume(p),
            resumeIndex: index + 1,
            resumeScore: newScore,
          }));
        }
      } else {
        const stars = starsFor(newScore, total);
        setResult({ stars, score: newScore, newBest: newScore > (saved?.best ?? 0) });
        onRecord((p) => ({
          stars: Math.max(p?.stars ?? 0, stars),
          best: Math.max(p?.best ?? 0, newScore),
          plays: (p?.plays ?? 0) + 1,
        }));
      }
    } else {
      const nudge = pick(NUDGES);
      setWrong((w) => [...w, i]);
      setMessage(nudge);
      if (!muted) sounds.wrong();
      say("Oops! Try again!");
    }
  };

  const next = () => {
    if (index + 1 < total) {
      setIndex(index + 1);
      setWrong([]);
      setSolved(false);
      setMessage("");
      return;
    }
    setPhase("done");
    setBurst((b) => b + 1);
    if (!muted) sounds.win();
    setTimeout(() => say(`You finished ${title}! Amazing work!`), 1800);
  };

  const playAgain = () => {
    resetRun();
    setPhase("playing");
  };

  if (!question) {
    return (
      <div className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-4 px-5 text-center">
        <p className="font-display text-2xl font-semibold">
          Questions for this book are coming soon!
        </p>
        <button
          type="button"
          onClick={onBack}
          className="chunky face-azure rounded-2xl px-6 py-3 font-display text-xl font-semibold"
        >
          Pick another book
        </button>
      </div>
    );
  }

  const header = (
    <header className="flex items-center gap-3">
      <button
        type="button"
        onClick={onBack}
        aria-label="Go back"
        className="chunky face-card flex size-12 shrink-0 items-center justify-center rounded-2xl"
      >
        <ArrowLeft size={26} strokeWidth={3} aria-hidden="true" />
      </button>
      <div className="flex min-w-0 flex-1 flex-col">
        <h1 className="truncate font-display text-xl font-bold leading-tight">
          {title}
        </h1>
        <p className="truncate text-sm font-bold text-muted-foreground">
          {subtitle}
        </p>
      </div>
      <button
        type="button"
        onClick={() => {
          if (!muted) cancelSpeech();
          onToggleMuted();
        }}
        aria-pressed={muted}
        aria-label={muted ? "Turn sounds on" : "Turn sounds off"}
        className="chunky face-card flex size-12 shrink-0 items-center justify-center rounded-2xl"
      >
        {muted ? (
          <VolumeX size={24} strokeWidth={2.75} aria-hidden="true" />
        ) : (
          <Volume2 size={24} strokeWidth={2.75} aria-hidden="true" />
        )}
      </button>
    </header>
  );

  if (phase === "intro") {
    return (
      <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-6 px-4 pb-10 pt-5">
        {header}
        <div className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
          <Heart
            size={72}
            strokeWidth={2.5}
            aria-hidden="true"
            className="animate-jump fill-coral text-foreground"
          />
          <h2 className="font-display text-3xl font-bold text-balance">
            Welcome back!
          </h2>
          <p className="text-lg leading-relaxed text-muted-foreground">
            You stopped at question {resumeAt! + 1} of {total}. Want to keep going?
          </p>
          <div className="flex w-full flex-col gap-5">
            <button
              type="button"
              onClick={continueSaved}
              className="chunky face-leaf rounded-3xl px-6 py-5 font-display text-2xl font-bold"
            >
              Keep going
            </button>
            <button
              type="button"
              onClick={startOver}
              className="chunky face-card rounded-3xl px-6 py-4 font-display text-xl font-semibold"
            >
              Start over
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (phase === "done" && result) {
    return (
      <>
        <Confetti burstId={burst} big />
        <QuizResults
          title={title}
          stars={result.stars}
          score={result.score}
          maxScore={total * 10}
          newBest={result.newBest}
          onPlayAgain={playAgain}
          onNext={onNext}
          backLabel={backLabel}
          onBooks={onBack}
          onHome={onHome}
        />
      </>
    );
  }

  const lastQuestion = index + 1 === total;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col gap-5 px-4 pb-6 pt-5">
      <Confetti burstId={burst} />
      {header}

      <div className="flex items-center gap-3">
        <ol
          className="flex flex-1 gap-1.5"
          aria-label={`Question ${index + 1} of ${total}`}
        >
          {questions.map((_, i) => (
            <li
              key={i}
              className={cn(
                "h-3 flex-1 rounded-full border-2 border-foreground",
                i < index || (i === index && solved)
                  ? "bg-leaf"
                  : i === index
                    ? "bg-sunshine"
                    : "bg-card",
              )}
            />
          ))}
        </ol>
        <div
          className="flex items-center gap-1.5 rounded-full border-[3px] border-foreground bg-card px-3 py-1 font-display text-lg font-semibold"
          aria-label={`Score ${score}`}
        >
          <Star
            size={18}
            strokeWidth={2.5}
            aria-hidden="true"
            className="fill-sunshine text-foreground"
          />
          {score}
        </div>
      </div>

      <section
        key={`q-${runKey}-${index}`}
        className="flex animate-slide-in items-start gap-3 rounded-3xl border-[3px] border-foreground bg-card p-5 shadow-[0_6px_0_var(--foreground)]"
      >
        <div className="flex-1">
          <p className="text-sm font-bold text-muted-foreground">
            Question {index + 1} of {total}
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold leading-snug text-balance">
            {forDisplay(question.prompt)}
          </h2>
        </div>
        <button
          type="button"
          onClick={readAloud}
          aria-label="Hear the question and answers again"
          className={cn(
            "chunky face-sunshine flex size-14 shrink-0 items-center justify-center rounded-full",
            speakingIdx !== null && "animate-pulse-ring",
          )}
        >
          <Volume2 size={28} strokeWidth={2.75} aria-hidden="true" />
        </button>
      </section>

      <ul
        key={`a-${runKey}-${index}`}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
      >
        {options.map((opt, i) => {
          const isWrong = wrong.includes(i);
          const isCorrect = solved && i === correctIdx;
          const dimmed = isWrong || (solved && !isCorrect);
          return (
            <li key={opt}>
              <button
                type="button"
                onClick={() => choose(i)}
                disabled={solved || isWrong}
                className={cn(
                  "chunky flex min-h-[4.75rem] w-full items-center gap-3 rounded-3xl px-4 py-3 text-left font-display text-xl font-semibold leading-snug disabled:cursor-default",
                  isCorrect ? "face-leaf animate-pop" : FACES[i],
                  isWrong && "animate-wobble",
                  dimmed && "opacity-45",
                  speakingIdx === i && "scale-[1.03]",
                )}
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full border-[3px] border-foreground bg-card font-display text-lg font-bold">
                  {isCorrect ? (
                    <Check size={22} strokeWidth={3.5} aria-hidden="true" />
                  ) : (
                    LABELS[i]
                  )}
                </span>
                <span className="text-balance">{forDisplay(opt)}</span>
                {isWrong && <span className="sr-only">(not this one)</span>}
              </button>
            </li>
          );
        })}
      </ul>

      <div aria-live="polite" className="min-h-20">
        {message && (
          <div
            key={message + wrong.length + String(solved)}
            className={cn(
              "flex animate-pop items-center justify-center gap-3 rounded-3xl border-[3px] border-foreground px-4 py-3 text-center font-display text-xl font-semibold",
              solved ? "bg-sunshine" : "bg-card",
            )}
          >
            {solved ? (
              <>
                {CELEBRATION_ICONS.map((Icon, i) => (
                  <Icon
                    key={i}
                    size={30}
                    strokeWidth={2.5}
                    aria-hidden="true"
                    style={{ animationDelay: `${i * 0.15}s` }}
                    className="animate-jump fill-card text-foreground"
                  />
                ))}
                <span>{message}</span>
              </>
            ) : (
              <>
                <Heart
                  size={26}
                  strokeWidth={2.5}
                  aria-hidden="true"
                  className="shrink-0 fill-coral text-foreground"
                />
                <span className="text-balance">{message}</span>
              </>
            )}
          </div>
        )}
      </div>

      <div className="mt-auto flex flex-col gap-2 pb-[env(safe-area-inset-bottom)]">
        {solved && (
          <button
            type="button"
            onClick={next}
            className="chunky face-azure flex w-full animate-pop items-center justify-center gap-2 rounded-3xl px-6 py-4 font-display text-2xl font-bold"
          >
            {lastQuestion ? "See my stars!" : "Next question"}
            <ArrowRight size={26} strokeWidth={3} aria-hidden="true" />
          </button>
        )}
        <div className="flex justify-center">
          <StarRow count={saved?.stars ?? 0} size={18} />
        </div>
      </div>
    </div>
  );
}
