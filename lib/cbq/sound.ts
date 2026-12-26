"use client";

let audioContext: AudioContext | null = null;
let master: GainNode | null = null;

function getContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioContext) {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctor) return null;
    audioContext = new Ctor();
    const compressor = audioContext.createDynamicsCompressor();
    master = audioContext.createGain();
    master.gain.value = 1.6;
    master.connect(compressor).connect(audioContext.destination);
  }
  if (audioContext.state === "suspended") void audioContext.resume();
  return audioContext;
}

function tone(
  ctx: AudioContext,
  freq: number,
  start: number,
  duration: number,
  type: OscillatorType = "sine",
  volume = 0.18,
  slideTo?: number,
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const t0 = ctx.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + duration);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(gain).connect(master ?? ctx.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.05);
}

const HARMONICS = [
  { mult: 1, weight: 1 },
  { mult: 2, weight: 0.55 },
  { mult: 3, weight: 0.35 },
  { mult: 4, weight: 0.22 },
];

// Pipe-organ voice: stacked harmonics with a soft attack and a steady hold.
function organ(
  ctx: AudioContext,
  freqs: number[],
  start: number,
  duration: number,
  volume = 0.1,
) {
  const t0 = ctx.currentTime + start;
  const end = t0 + duration;
  for (const freq of freqs) {
    for (const { mult, weight } of HARMONICS) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq * mult, t0);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(volume * weight, t0 + 0.06);
      gain.gain.setValueAtTime(volume * weight, Math.max(t0 + 0.07, end - 0.2));
      gain.gain.linearRampToValueAtTime(0.0001, end);
      osc.connect(gain).connect(master ?? ctx.destination);
      osc.start(t0);
      osc.stop(end + 0.05);
    }
  }
}

function bell(ctx: AudioContext, freq: number, start: number, volume = 0.22) {
  tone(ctx, freq, start, 1.4, "sine", volume);
  tone(ctx, freq * 2.76, start, 0.8, "sine", volume * 0.4);
  tone(ctx, freq * 5.4, start, 0.4, "sine", volume * 0.18);
}

// Piano voice: bright percussive attack with a long natural decay.
function piano(
  ctx: AudioContext,
  freq: number,
  start: number,
  duration = 1.2,
  volume = 0.2,
) {
  const t0 = ctx.currentTime + start;
  const partials = [
    { mult: 1, weight: 1, type: "triangle" as OscillatorType },
    { mult: 2, weight: 0.4, type: "sine" as OscillatorType },
    { mult: 3, weight: 0.18, type: "sine" as OscillatorType },
    { mult: 4, weight: 0.08, type: "sine" as OscillatorType },
  ];
  for (const { mult, weight, type } of partials) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq * mult, t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(volume * weight, t0 + 0.008);
    gain.gain.exponentialRampToValueAtTime(volume * weight * 0.35, t0 + 0.25);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain).connect(master ?? ctx.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.05);
  }
}

// Trumpet voice: bright sawtooth with a filter "blat" and gentle vibrato.
function trumpet(
  ctx: AudioContext,
  freq: number,
  start: number,
  duration = 0.4,
  volume = 0.16,
) {
  const t0 = ctx.currentTime + start;
  const end = t0 + duration;
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  const vibrato = ctx.createOscillator();
  const vibratoDepth = ctx.createGain();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(freq, t0);
  vibrato.frequency.value = 5.5;
  vibratoDepth.gain.setValueAtTime(0, t0);
  vibratoDepth.gain.linearRampToValueAtTime(freq * 0.012, t0 + duration * 0.6);
  vibrato.connect(vibratoDepth).connect(osc.frequency);
  filter.type = "lowpass";
  filter.Q.value = 3;
  filter.frequency.setValueAtTime(freq * 1.5, t0);
  filter.frequency.exponentialRampToValueAtTime(freq * 6, t0 + 0.07);
  filter.frequency.exponentialRampToValueAtTime(freq * 3, end);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.linearRampToValueAtTime(volume, t0 + 0.04);
  gain.gain.setValueAtTime(volume * 0.85, Math.max(t0 + 0.05, end - 0.08));
  gain.gain.linearRampToValueAtTime(0.0001, end);
  osc.connect(filter).connect(gain).connect(master ?? ctx.destination);
  osc.start(t0);
  vibrato.start(t0);
  osc.stop(end + 0.05);
  vibrato.stop(end + 0.05);
}

// Acoustic guitar voice: plucked string whose brightness fades quickly.
function guitar(
  ctx: AudioContext,
  freq: number,
  start: number,
  duration = 1.4,
  volume = 0.22,
) {
  const t0 = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const body = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  const bodyGain = ctx.createGain();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(freq, t0);
  body.type = "sine";
  body.frequency.setValueAtTime(freq * 2, t0);
  bodyGain.gain.value = 0.35;
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(freq * 8, t0);
  filter.frequency.exponentialRampToValueAtTime(freq * 1.2, t0 + duration * 0.6);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(filter);
  body.connect(bodyGain).connect(filter);
  filter.connect(gain).connect(master ?? ctx.destination);
  osc.start(t0);
  body.start(t0);
  osc.stop(t0 + duration + 0.05);
  body.stop(t0 + duration + 0.05);
}

function strum(
  ctx: AudioContext,
  freqs: number[],
  start: number,
  duration = 1.6,
  volume = 0.18,
  spread = 0.035,
) {
  freqs.forEach((f, i) => guitar(ctx, f, start + i * spread, duration, volume));
}

function pianoChord(
  ctx: AudioContext,
  freqs: number[],
  start: number,
  duration = 1.6,
  volume = 0.16,
) {
  freqs.forEach((f) => piano(ctx, f, start, duration, volume));
}

function trumpetHarmony(
  ctx: AudioContext,
  freqs: number[],
  start: number,
  duration = 0.4,
  volume = 0.12,
) {
  freqs.forEach((f) => trumpet(ctx, f, start, duration, volume));
}

const CHORDS = {
  C: [130.81, 261.63, 329.63, 392, 523.25],
  F: [174.61, 261.63, 349.23, 440, 523.25],
  G: [196, 246.94, 293.66, 392, 493.88],
  Am: [220, 261.63, 329.63, 440, 523.25],
};

const C_SCALE = [261.63, 293.66, 329.63, 349.23, 392, 440, 493.88, 523.25];
const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1318.5, 1568];

const correctVariants: Array<(ctx: AudioContext) => void> = [
  // Rising fanfare, sparkly run and a held chord.
  (ctx) => {
    [523, 659, 784, 1047, 1319].forEach((f, i) =>
      tone(ctx, f, i * 0.11, 0.35, "triangle", 0.34),
    );
    [1047, 1319, 1568, 2093, 1568, 2093, 2637].forEach((f, i) =>
      tone(ctx, f, 0.7 + i * 0.1, 0.25, "sine", 0.2),
    );
    [523, 659, 784, 1047].forEach((f) => tone(ctx, f, 1.5, 1.6, "triangle", 0.3));
    tone(ctx, 300, 0.05, 0.6, "sawtooth", 0.1, 1800);
  },
  // Church-organ hymn: C - F - G - C.
  (ctx) => {
    organ(ctx, CHORDS.C, 0, 0.8);
    organ(ctx, CHORDS.F, 0.7, 0.8);
    organ(ctx, CHORDS.G, 1.4, 0.8);
    organ(ctx, CHORDS.C, 2.1, 2.4, 0.13);
    [1046.5, 1318.5, 1568].forEach((f, i) => bell(ctx, f, 2.2 + i * 0.15));
  },
  // Organ "Amen" ending.
  (ctx) => {
    organ(ctx, CHORDS.F, 0, 1.2, 0.12);
    organ(ctx, CHORDS.C, 1.1, 3, 0.14);
    [880, 1046.5].forEach((f, i) => bell(ctx, f, 1.2 + i * 0.2, 0.18));
  },
  // Organ scale run into a big chord.
  (ctx) => {
    C_SCALE.forEach((f, i) => organ(ctx, [f], i * 0.13, 0.35, 0.12));
    organ(ctx, [...CHORDS.C, 659.25], 1.1, 2.6, 0.14);
    tone(ctx, 400, 1.0, 0.7, "sawtooth", 0.06, 2000);
  },
  // Cascading bells.
  (ctx) => {
    PENTATONIC.forEach((f, i) => bell(ctx, f, i * 0.14));
    [...PENTATONIC].reverse().forEach((f, i) => bell(ctx, f, 1.3 + i * 0.12, 0.16));
    organ(ctx, CHORDS.C, 1.2, 2.2, 0.08);
  },
  // Bouncy skipping arpeggio.
  (ctx) => {
    const notes = [523, 659, 784, 659, 784, 1047, 784, 1047, 1319, 1047, 1319, 1568];
    notes.forEach((f, i) => tone(ctx, f, i * 0.12, 0.22, "triangle", 0.3));
    [523, 659, 784, 1047].forEach((f) => tone(ctx, f, 1.55, 1.5, "triangle", 0.26));
    organ(ctx, CHORDS.C, 1.5, 1.8, 0.09);
  },
  // Piano sparkle run into a full chord.
  (ctx) => {
    [523.25, 659.25, 783.99, 1046.5, 1318.5, 1568].forEach((f, i) =>
      piano(ctx, f, i * 0.1, 0.9, 0.22),
    );
    pianoChord(ctx, [261.63, 329.63, 392, 523.25, 659.25], 0.75, 2, 0.14);
  },
  // Trumpet call in harmony (thirds), with a piano chord underneath.
  (ctx) => {
    trumpetHarmony(ctx, [523.25, 659.25], 0, 0.22);
    trumpetHarmony(ctx, [523.25, 659.25], 0.25, 0.22);
    trumpetHarmony(ctx, [659.25, 783.99], 0.5, 0.22);
    trumpetHarmony(ctx, [783.99, 1046.5], 0.75, 1.2, 0.14);
    pianoChord(ctx, [261.63, 392, 523.25], 0.75, 1.6, 0.1);
  },
  // Guitar strum, picked arpeggio, and a closing strum.
  (ctx) => {
    strum(ctx, [196, 261.63, 329.63, 392, 523.25], 0, 1.2);
    [392, 523.25, 659.25, 783.99, 659.25, 783.99, 1046.5].forEach((f, i) =>
      guitar(ctx, f, 0.5 + i * 0.12, 0.9, 0.18),
    );
    strum(ctx, [196, 261.63, 329.63, 392, 523.25, 659.25], 1.5, 1.8, 0.2);
  },
  // Organ and piano together: a hymn-like answer.
  (ctx) => {
    organ(ctx, CHORDS.F, 0, 0.9, 0.08);
    pianoChord(ctx, [349.23, 440, 523.25], 0, 1, 0.12);
    organ(ctx, CHORDS.C, 0.8, 2, 0.1);
    pianoChord(ctx, [261.63, 329.63, 392, 523.25], 0.8, 2, 0.14);
    [1046.5, 1318.5].forEach((f, i) => bell(ctx, f, 1 + i * 0.15, 0.14));
  },
];

const winVariants: Array<(ctx: AudioContext) => void> = [
  // Grand organ hymn: C - G - Am - F - C.
  (ctx) => {
    organ(ctx, CHORDS.C, 0, 0.9);
    organ(ctx, CHORDS.G, 0.8, 0.9);
    organ(ctx, CHORDS.Am, 1.6, 0.9);
    organ(ctx, CHORDS.F, 2.4, 0.9);
    organ(ctx, [...CHORDS.C, 659.25, 1046.5], 3.2, 3.2, 0.15);
    PENTATONIC.forEach((f, i) => bell(ctx, f, 3.3 + i * 0.12, 0.16));
  },
  // Triumphant fanfare melody.
  (ctx) => {
    const melody = [523, 523, 659, 784, 659, 784, 1047, 1047, 1319, 1568, 2093];
    melody.forEach((f, i) => tone(ctx, f, i * 0.16, 0.34, "triangle", 0.34));
    [523, 659, 784, 1047].forEach((f) => tone(ctx, f, 1.9, 2.4, "triangle", 0.3));
    [1047, 1319, 1568, 2093].forEach((f) => tone(ctx, f, 1.9, 2.6, "sine", 0.18));
    tone(ctx, 300, 0.1, 1.2, "sawtooth", 0.1, 2400);
  },
  // Marching "ta-ta-ta-daa" with organ finish.
  (ctx) => {
    const g = [392, 392, 392];
    g.forEach((f, i) => tone(ctx, f, i * 0.2, 0.18, "square", 0.14));
    tone(ctx, 523, 0.6, 0.7, "square", 0.16);
    [523, 523, 523].forEach((f, i) => tone(ctx, f, 1.4 + i * 0.2, 0.18, "square", 0.14));
    tone(ctx, 784, 2.0, 0.7, "square", 0.16);
    organ(ctx, [...CHORDS.C, 659.25], 2.8, 3, 0.15);
    [1046.5, 1568].forEach((f, i) => bell(ctx, f, 2.9 + i * 0.2));
  },
  // Bells over a warm organ pad.
  (ctx) => {
    organ(ctx, CHORDS.F, 0, 1.6, 0.09);
    organ(ctx, CHORDS.G, 1.5, 1.6, 0.09);
    organ(ctx, [...CHORDS.C, 659.25], 3, 3.2, 0.14);
    [523, 659, 784, 1047, 784, 1047, 1319, 1568, 2093].forEach((f, i) =>
      bell(ctx, f, i * 0.3, 0.2),
    );
  },
  // Full band: trumpet fanfare in harmony over piano, guitar and organ.
  (ctx) => {
    const melody: Array<[number, number, number]> = [
      [523.25, 0, 0.25],
      [523.25, 0.3, 0.25],
      [659.25, 0.6, 0.25],
      [783.99, 0.9, 0.25],
      [1046.5, 1.2, 1.6],
    ];
    melody.forEach(([f, t, d]) => {
      trumpetHarmony(ctx, [f, f * 1.25], t, d, 0.13);
      piano(ctx, f / 2, t, d + 0.4, 0.2);
    });
    strum(ctx, [196, 261.63, 329.63, 392, 523.25], 1.2, 2.2, 0.2);
    organ(ctx, [...CHORDS.C, 659.25], 1.2, 3, 0.1);
    PENTATONIC.forEach((f, i) => bell(ctx, f, 1.9 + i * 0.1, 0.12));
  },
  // Piano ballad: rolling arpeggios C - G - Am - F - C.
  (ctx) => {
    const progression: number[][] = [
      [261.63, 329.63, 392, 523.25],
      [196, 246.94, 293.66, 392],
      [220, 261.63, 329.63, 440],
      [174.61, 261.63, 349.23, 440],
    ];
    progression.forEach((chord, bar) => {
      chord.forEach((f, i) => piano(ctx, f, bar * 0.8 + i * 0.12, 1.4, 0.2));
    });
    pianoChord(ctx, [261.63, 329.63, 392, 523.25, 659.25, 1046.5], 3.3, 3, 0.15);
    organ(ctx, CHORDS.C, 3.3, 3, 0.08);
  },
  // Guitar-led celebration with a trumpet answer.
  (ctx) => {
    strum(ctx, [196, 261.63, 329.63, 392, 523.25], 0, 1.4);
    strum(ctx, [174.61, 261.63, 349.23, 440, 523.25], 0.7, 1.4);
    strum(ctx, [196, 246.94, 293.66, 392, 493.88], 1.4, 1.4);
    strum(ctx, [196, 261.63, 329.63, 392, 523.25, 659.25], 2.1, 2.4, 0.22);
    trumpetHarmony(ctx, [784, 1046.5], 2.1, 0.3);
    trumpetHarmony(ctx, [1046.5, 1318.5], 2.5, 1.6, 0.14);
    organ(ctx, CHORDS.C, 2.1, 2.5, 0.08);
  },
  // Trumpet, piano and organ hymn finale.
  (ctx) => {
    const steps: Array<[number[], number[], number]> = [
      [[392, 493.88], CHORDS.G, 0],
      [[440, 523.25], CHORDS.Am, 0.8],
      [[523.25, 698.46], CHORDS.F, 1.6],
      [[659.25, 783.99, 1046.5], CHORDS.C, 2.4],
    ];
    steps.forEach(([lead, chord, t], i) => {
      const last = i === steps.length - 1;
      trumpetHarmony(ctx, lead, t, last ? 2.4 : 0.7, last ? 0.14 : 0.12);
      organ(ctx, chord, t, last ? 2.8 : 0.9, last ? 0.12 : 0.09);
      pianoChord(ctx, chord.slice(1, 4), t, last ? 2.8 : 1, 0.12);
    });
    PENTATONIC.forEach((f, i) => bell(ctx, f, 2.5 + i * 0.1, 0.12));
  },
];

// Gentle "try again" sounds: descending and soft, never harsh for kids.
const wrongVariants: Array<(ctx: AudioContext) => void> = [
  // Sad trombone: sliding, wobbly brass notes.
  (ctx) => {
    [
      [392, 0, 0.35],
      [370, 0.35, 0.35],
      [349, 0.7, 0.35],
      [294, 1.05, 0.9],
    ].forEach(([f, t, d]) => {
      tone(ctx, f, t, d, "sawtooth", 0.1, f * 0.93);
      tone(ctx, f / 2, t, d, "triangle", 0.12, (f / 2) * 0.93);
    });
  },
  // Descending piano notes in a minor feel.
  (ctx) => {
    [392, 349.23, 311.13, 261.63].forEach((f, i) =>
      piano(ctx, f, i * 0.28, 1.1, 0.24),
    );
    pianoChord(ctx, [130.81, 155.56, 196], 1.0, 1.4, 0.12);
  },
  // Guitar plucks sliding downward with a low organ note.
  (ctx) => {
    [330, 294, 262, 220].forEach((f, i) => guitar(ctx, f, i * 0.25, 1, 0.22));
    organ(ctx, [110, 130.81], 0.8, 1.2, 0.08);
  },
  // Muted trumpet "wah-wah".
  (ctx) => {
    trumpet(ctx, 330, 0, 0.3, 0.12);
    trumpet(ctx, 311, 0.35, 0.3, 0.12);
    trumpet(ctx, 294, 0.7, 0.3, 0.12);
    trumpet(ctx, 247, 1.05, 0.8, 0.12);
  },
];

let lastCorrect = -1;
let lastWin = -1;
let lastWrong = -1;

function pickVariant(count: number, last: number) {
  let next = Math.floor(Math.random() * count);
  if (next === last) next = (next + 1) % count;
  return next;
}

export const sounds = {
  tap() {
    const ctx = getContext();
    if (!ctx) return;
    tone(ctx, 520, 0, 0.1, "triangle", 0.2, 780);
  },
  correct() {
    const ctx = getContext();
    if (!ctx) return;
    lastCorrect = pickVariant(correctVariants.length, lastCorrect);
    correctVariants[lastCorrect](ctx);
  },
  wrong() {
    const ctx = getContext();
    if (!ctx) return;
    lastWrong = pickVariant(wrongVariants.length, lastWrong);
    wrongVariants[lastWrong](ctx);
  },
  win() {
    const ctx = getContext();
    if (!ctx) return;
    lastWin = pickVariant(winVariants.length, lastWin);
    winVariants[lastWin](ctx);
  },
};
