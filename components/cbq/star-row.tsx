import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface StarRowProps {
  count: number;
  max?: number;
  size?: number;
  className?: string;
}

export function StarRow({ count, max = 3, size = 16, className }: StarRowProps) {
  return (
    <span
      role="img"
      aria-label={`${count} of ${max} stars`}
      className={cn("inline-flex items-center gap-0.5", className)}
    >
      {Array.from({ length: max }, (_, i) => (
        <Star
          key={i}
          size={size}
          strokeWidth={2.5}
          aria-hidden="true"
          className={
            i < count
              ? "fill-sunshine text-foreground"
              : "fill-card text-foreground/25"
          }
        />
      ))}
    </span>
  );
}
