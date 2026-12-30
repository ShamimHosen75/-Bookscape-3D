import { Star } from "lucide-react";

export const Rating = ({ value, size = 12 }: { value: number; size?: number }) => (
  <span className="inline-flex items-center gap-1" aria-label={`Rated ${value} out of 5`}>
    {Array.from({ length: 5 }, (_, i) => {
      const fill = Math.max(0, Math.min(1, value - i));
      return (
        <span key={i} className="relative inline-block" style={{ width: size, height: size }}>
          <Star size={size} strokeWidth={1.5} className="absolute inset-0 text-charcoal/25" />
          <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
            <Star size={size} strokeWidth={1.5} className="fill-bronze text-bronze" />
          </span>
        </span>
      );
    })}
    <span className="ml-1 text-[11px] font-medium tabular-nums text-charcoal/70">{value.toFixed(1)}</span>
  </span>
);
