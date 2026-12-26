"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { PartyPopper, Star, Trophy } from "lucide-react";

const COLORS = [
  "var(--coral)",
  "var(--sunshine)",
  "var(--leaf)",
  "var(--azure)",
  "var(--card)",
];
const ORIGINS = ["18%", "50%", "82%", "34%", "66%"];
const HERO_ICONS = [Star, PartyPopper, Trophy, PartyPopper, Star];

interface ConfettiProps {
  burstId: number;
  big?: boolean;
}

export function Confetti({ burstId, big = false }: ConfettiProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (burstId === 0) return;
    setVisible(true);
    const timer = setTimeout(() => setVisible(false), big ? 9500 : 7000);
    return () => clearTimeout(timer);
  }, [burstId, big]);

  const pieces = useMemo(() => {
    if (burstId === 0) return [];
    const count = big ? 320 : 220;
    return Array.from({ length: count }, (_, i) => {
      const angle = Math.random() * Math.PI * 2;
      const force = 120 + Math.random() * (big ? 320 : 260);
      const round = i % 3 === 0;
      const wave = Math.floor(i / (count / 5));
      return {
        id: i,
        origin: ORIGINS[wave % ORIGINS.length],
        color: COLORS[i % COLORS.length],
        dx: Math.cos(angle) * force,
        up: Math.sin(angle) * force - 180,
        down: 420 + Math.random() * 520,
        rot: (Math.random() - 0.5) * 1440,
        delay: wave * 0.7 + Math.random() * 0.25,
        dur: 3 + Math.random() * 1.6,
        w: 5 + Math.random() * 5,
        h: round ? 0 : 4 + Math.random() * 7,
        round,
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [burstId]);

  if (!visible || pieces.length === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
    >
      <div
        key={`hero-${burstId}`}
        className="absolute inset-x-0 top-[28%] flex animate-pop items-center justify-center gap-3 sm:gap-6"
      >
        {HERO_ICONS.map((Icon, i) => (
          <Icon
            key={i}
            size={i === 2 ? 52 : 36}
            strokeWidth={2.5}
            style={{ animationDelay: `${i * 0.12}s` }}
            className="animate-jump fill-sunshine text-foreground drop-shadow-[0_4px_0_var(--foreground)]"
          />
        ))}
      </div>

      <div key={burstId}>
        {pieces.map((p) => (
          <span
            key={p.id}
            className="confetti-piece"
            style={
              {
                left: p.origin,
                top: "42%",
                background: p.color,
                width: p.w,
                height: p.round ? p.w : p.h,
                borderRadius: p.round ? "9999px" : "2px",
                "--dx": `${p.dx}px`,
                "--up": `${p.up}px`,
                "--down": `${p.down}px`,
                "--rot": `${p.rot}deg`,
                "--delay": `${p.delay}s`,
                "--dur": `${p.dur}s`,
              } as CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
}
