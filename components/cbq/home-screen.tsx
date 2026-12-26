"use client";

import type { CSSProperties } from "react";
import { BookOpen, Info, ScrollText, Star } from "lucide-react";
import type { Testament } from "@/lib/cbq/books";
import { PurchaseButton } from "@/components/cbq/purchase-button";
import { usePiAuth } from "@/contexts/pi-auth-context";

interface HomeScreenProps {
  totalStars: number;
  maxStars: number;
  loaded: boolean;
  onPick: (testament: Testament) => void;
  onAbout: () => void;
}

const LETTERS = [
  { char: "C", face: "face-coral", tilt: "-6deg", delay: "0s" },
  { char: "B", face: "face-sunshine", tilt: "4deg", delay: "0.25s" },
  { char: "Q", face: "face-leaf", tilt: "-3deg", delay: "0.5s" },
];

export function HomeScreen({ totalStars, maxStars, loaded, onPick, onAbout }: HomeScreenProps) {
  const { user } = usePiAuth();
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pb-10 pt-6">
      <div className="flex items-center justify-between">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/logo.svg"
          alt="CBQ logo"
          width={56}
          height={56}
          className="size-14 rounded-2xl"
        />
        <div className="flex items-center gap-2">
          <div
            className="flex items-center gap-1.5 rounded-full border-[3px] border-foreground bg-card px-3 py-1.5 font-display text-lg font-semibold"
            aria-label={`${totalStars} of ${maxStars} stars earned`}
          >
            <Star
              size={20}
              strokeWidth={2.5}
              aria-hidden="true"
              className="fill-sunshine text-foreground"
            />
            <span>{loaded ? totalStars : "..."}</span>
          </div>
          <button
            type="button"
            onClick={onAbout}
            aria-label="About CBQ"
            className="flex size-11 items-center justify-center rounded-full border-[3px] border-foreground bg-card"
          >
            <Info size={22} strokeWidth={2.5} aria-hidden="true" />
          </button>
        </div>
      </div>

      <header className="flex flex-1 flex-col items-center justify-center gap-5 py-8 text-center">
        <h1 className="flex gap-3" aria-label="CBQ">
          {LETTERS.map((l) => (
            <span
              key={l.char}
              aria-hidden="true"
              style={
                { "--tilt": l.tilt, animationDelay: l.delay } as CSSProperties
              }
              className={`chunky ${l.face} flex size-24 animate-bob items-center justify-center rounded-3xl font-display text-6xl font-bold`}
            >
              {l.char}
            </span>
          ))}
        </h1>
        <p className="font-display text-2xl font-semibold text-balance">
          Children&apos;s Bible Quiz
        </p>
        <p className="max-w-xs text-pretty text-lg leading-relaxed text-muted-foreground">
          Pick a side of the Bible and play! Questions are read out loud for you.
        </p>
      </header>

      {user?.username && (
        <p className="mb-4 text-center text-base font-bold text-muted-foreground">
          Signed in with Pi as <span className="text-foreground">@{user.username}</span>
        </p>
      )}

      <PurchaseButton />

      <nav aria-label="Choose a testament" className="flex flex-col gap-6 pb-2">
        <button
          type="button"
          onClick={() => onPick("old")}
          style={{ animationDelay: "0.1s" }}
          className="chunky face-coral flex animate-bob items-center gap-4 rounded-[2rem] px-6 py-6 text-left"
        >
          <ScrollText size={44} strokeWidth={2.5} aria-hidden="true" />
          <span className="flex flex-col">
            <span className="font-display text-3xl font-bold leading-tight">
              Old Testament
            </span>
            <span className="text-base font-bold">39 books</span>
          </span>
        </button>
        <button
          type="button"
          onClick={() => onPick("new")}
          style={{ animationDelay: "0.6s" }}
          className="chunky face-azure flex animate-bob items-center gap-4 rounded-[2rem] px-6 py-6 text-left"
        >
          <BookOpen size={44} strokeWidth={2.5} aria-hidden="true" />
          <span className="flex flex-col">
            <span className="font-display text-3xl font-bold leading-tight">
              New Testament
            </span>
            <span className="text-base font-bold">27 books</span>
          </span>
        </button>
      </nav>
    </div>
  );
}
