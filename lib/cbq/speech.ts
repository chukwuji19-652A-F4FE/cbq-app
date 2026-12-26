"use client";

export interface SpeechItem {
  text: string;
  id?: number;
}

let currentToken = 0;
let unlocked = false;

const isSupported = () =>
  typeof window !== "undefined" && "speechSynthesis" in window;

function pickVoice(): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices();
  const english = voices.filter((v) => v.lang.toLowerCase().startsWith("en"));
  return (
    english.find((v) =>
      /(samantha|google us english|jenny|aria|zira|karen|female)/i.test(v.name),
    ) ?? english[0]
  );
}

/** Phones only allow speech after a touch, so the first touch "wakes" it up. */
function unlockSpeech() {
  if (unlocked || !isSupported()) return;
  unlocked = true;
  try {
    const synth = window.speechSynthesis;
    synth.resume();
    const warmUp = new SpeechSynthesisUtterance(" ");
    warmUp.volume = 0;
    synth.speak(warmUp);
  } catch {
    unlocked = false;
  }
}

if (typeof window !== "undefined") {
  window.addEventListener("pointerdown", unlockSpeech, { capture: true });
  window.addEventListener("touchend", unlockSpeech, { capture: true });
  window.addEventListener("keydown", unlockSpeech, { capture: true });
  if (isSupported()) {
    // Some browsers only fill in their voice list after this event.
    window.speechSynthesis.addEventListener?.("voiceschanged", () => {
      window.speechSynthesis.getVoices();
    });
  }
}

export function cancelSpeech() {
  currentToken++;
  if (isSupported()) window.speechSynthesis.cancel();
}

/**
 * Reads items aloud one after another. `onActive` reports which item is being
 * spoken (by id) and null when finished or interrupted.
 */
export function speakItems(
  items: SpeechItem[],
  onActive?: (id: number | null) => void,
) {
  if (!isSupported() || items.length === 0) return;
  const synth = window.speechSynthesis;
  const token = ++currentToken;

  const run = () => {
    if (token !== currentToken) return;
    synth.resume();
    const voice = pickVoice();
    items.forEach((item, i) => {
      const utterance = new SpeechSynthesisUtterance(item.text);
      utterance.rate = 0.9;
      utterance.pitch = 1.1;
      utterance.volume = 1;
      utterance.lang = voice?.lang ?? "en-US";
      if (voice) utterance.voice = voice;
      utterance.onstart = () => {
        if (token === currentToken) onActive?.(item.id ?? null);
      };
      if (i === items.length - 1) {
        const done = () => {
          if (token === currentToken) onActive?.(null);
        };
        utterance.onend = done;
        utterance.onerror = done;
      }
      synth.speak(utterance);
    });
  };

  // Speak straight away (inside the tap) when nothing is queued; only wait
  // briefly after a cancel, which some browsers need.
  if (synth.speaking || synth.pending) {
    synth.cancel();
    window.setTimeout(run, 60);
  } else {
    run();
  }
}
