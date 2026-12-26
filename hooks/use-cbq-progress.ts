"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { pi } from "@/lib/pi";
import { BOOK_IDS } from "@/lib/cbq/books";
import { parseChapterKey } from "@/lib/cbq/chapters";

export interface BookProgress {
  stars: number;
  best: number;
  plays: number;
  resumeIndex?: number;
  resumeScore?: number;
}

export interface ProgressState {
  books: Record<string, BookProgress>;
  chapters: Record<string, BookProgress>;
  muted: boolean;
}

const STATE_KEY = "cbq-progress";
const SAVE_DELAY_MS = 2500;
const RETRY_BASE_MS = 5000;
const MAX_SAVE_RETRIES = 6;
const MAX_LOAD_RETRIES = 4;

const EMPTY: ProgressState = { books: {}, chapters: {}, muted: false };

const num = (value: unknown, max: number): number | undefined =>
  typeof value === "number" && Number.isFinite(value)
    ? Math.min(Math.max(Math.round(value), 0), max)
    : undefined;

function sanitizeEntries(
  source: unknown,
  isValidId: (id: string) => boolean,
): Record<string, BookProgress> {
  const entries: Record<string, BookProgress> = {};
  if (!source || typeof source !== "object") return entries;
  for (const [id, value] of Object.entries(source)) {
    if (!isValidId(id) || !value || typeof value !== "object") continue;
    const v = value as Record<string, unknown>;
    const entry: BookProgress = {
      stars: num(v.stars, 3) ?? 0,
      best: num(v.best, 1000) ?? 0,
      plays: num(v.plays, 100000) ?? 0,
    };
    const resumeIndex = num(v.resumeIndex, 100);
    const resumeScore = num(v.resumeScore, 1000);
    if (resumeIndex !== undefined && resumeScore !== undefined) {
      entry.resumeIndex = resumeIndex;
      entry.resumeScore = resumeScore;
    }
    entries[id] = entry;
  }
  return entries;
}

function sanitize(blob: unknown): ProgressState {
  if (!blob || typeof blob !== "object") return EMPTY;
  const raw = blob as { books?: unknown; chapters?: unknown; muted?: unknown };
  return {
    books: sanitizeEntries(raw.books, (id) => BOOK_IDS.has(id)),
    chapters: sanitizeEntries(raw.chapters, (id) => parseChapterKey(id) !== null),
    muted: raw.muted === true,
  };
}

function mergeEntries(
  saved: Record<string, BookProgress>,
  local: Record<string, BookProgress>,
): Record<string, BookProgress> {
  const result: Record<string, BookProgress> = { ...saved };
  for (const [id, mine] of Object.entries(local)) {
    const theirs = result[id];
    if (!theirs) {
      result[id] = mine;
      continue;
    }
    const merged: BookProgress = {
      stars: Math.max(theirs.stars, mine.stars),
      best: Math.max(theirs.best, mine.best),
      plays: Math.max(theirs.plays, mine.plays),
    };
    const resumeFrom = mine.resumeIndex !== undefined ? mine : theirs;
    if (resumeFrom.resumeIndex !== undefined) {
      merged.resumeIndex = resumeFrom.resumeIndex;
      merged.resumeScore = resumeFrom.resumeScore;
    }
    result[id] = merged;
  }
  return result;
}

function mergeStates(saved: ProgressState, local: ProgressState): ProgressState {
  return {
    books: mergeEntries(saved.books, local.books),
    chapters: mergeEntries(saved.chapters, local.chapters),
    muted: local.muted,
  };
}

export function useCbqProgress() {
  const [state, setState] = useState<ProgressState>(EMPTY);
  const [loaded, setLoaded] = useState(false);
  const [saveError, setSaveError] = useState(false);

  const stateRef = useRef(state);
  const loadedRef = useRef(false);
  const dirtyRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const attemptsRef = useRef(0);

  const scheduleSave = useCallback((delay: number = SAVE_DELAY_MS) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(async () => {
      if (!loadedRef.current) {
        scheduleSave(3000);
        return;
      }
      try {
        await pi.userState.set(
          STATE_KEY,
          stateRef.current as unknown as Record<string, unknown>,
        );
        attemptsRef.current = 0;
        dirtyRef.current = false;
        setSaveError(false);
      } catch {
        attemptsRef.current += 1;
        setSaveError(true);
        if (attemptsRef.current <= MAX_SAVE_RETRIES) {
          scheduleSave(RETRY_BASE_MS * 2 ** (attemptsRef.current - 1));
        }
      }
    }, delay);
  }, []);

  const update = useCallback(
    (updater: (prev: ProgressState) => ProgressState) => {
      const next = updater(stateRef.current);
      stateRef.current = next;
      dirtyRef.current = true;
      setState(next);
      attemptsRef.current = 0;
      scheduleSave();
    },
    [scheduleSave],
  );

  useEffect(() => {
    let cancelled = false;
    let retryTimer: ReturnType<typeof setTimeout> | null = null;

    const load = async (attempt: number) => {
      try {
        const record = await pi.userState.get(STATE_KEY);
        if (cancelled) return;
        const saved = sanitize(record?.blob);
        const merged = dirtyRef.current
          ? mergeStates(saved, stateRef.current)
          : saved;
        stateRef.current = merged;
        setState(merged);
        loadedRef.current = true;
        setLoaded(true);
        setSaveError(false);
        if (dirtyRef.current) scheduleSave();
      } catch {
        if (cancelled) return;
        if (attempt < MAX_LOAD_RETRIES) {
          setSaveError(true);
          retryTimer = setTimeout(() => load(attempt + 1), 3000 * (attempt + 1));
        } else {
          // Give up waiting: play with a fresh start but never overwrite saved progress.
          setSaveError(true);
        }
      }
    };

    load(0);
    return () => {
      cancelled = true;
      if (retryTimer) clearTimeout(retryTimer);
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [scheduleSave]);

  const recordBook = useCallback(
    (id: string, updater: (prev: BookProgress | undefined) => BookProgress) => {
      update((prev) => ({
        ...prev,
        books: { ...prev.books, [id]: updater(prev.books[id]) },
      }));
    },
    [update],
  );

  const recordChapter = useCallback(
    (key: string, updater: (prev: BookProgress | undefined) => BookProgress) => {
      update((prev) => ({
        ...prev,
        chapters: { ...prev.chapters, [key]: updater(prev.chapters[key]) },
      }));
    },
    [update],
  );

  const setMuted = useCallback(
    (muted: boolean) => update((prev) => ({ ...prev, muted })),
    [update],
  );

  return { state, loaded, saveError, recordBook, recordChapter, setMuted };
}
