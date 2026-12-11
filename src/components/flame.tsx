import { flameTier } from "@/lib/streak";

const OUTER = "M32 3c3 11 20 18 20 40a20 20 0 0 1-40 0c0-11 6-18 10-25 1.5 7 5 11 10 11-3-10-3-17 0-26z";
const INNER = "M32 30c2 8 12 12 12 24a12 12 0 0 1-24 0c0-6 3-10 6-14 1 4 3 6 6 6-2-6-2-10 0-16z";
const CORE = "M32 46c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-5 3-6 .5 2 1.5 3 3 3-1-3-1-5 0-8z";

// The streak flame. It starts as a pencil outline and gets "colored in" as the streak grows.
export function Flame({ days, size = 80, animate = false }: { days: number; size?: number; animate?: boolean }) {
  const tier = flameTier(days);
  const label =
    days === 0 ? "Unlit flame: no current streak" : `${tier.label} flame for a ${days}-day streak`;

  if (!tier.color) {
    return (
      <svg width={size} height={size * 1.19} viewBox="0 0 64 76" role="img" aria-label={label}
        className={animate ? "flame-draw" : undefined}>
        <path d={OUTER} fill="none" stroke={days === 0 ? "var(--graphite)" : "currentColor"} strokeWidth="2.5"
          strokeLinejoin="round" strokeDasharray={days === 0 ? "6 4" : undefined} pathLength={animate ? 1 : undefined} />
        {days > 0 ? <path d={INNER} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" opacity="0.6" /> : null}
      </svg>
    );
  }

  return (
    <svg width={size} height={size * 1.19} viewBox="0 0 64 76" role="img" aria-label={label}
      className={animate ? "flame-pop" : undefined}>
      <path d={OUTER} fill={tier.color} stroke="var(--ink)" strokeWidth="2.2" strokeLinejoin="round" />
      <path d={INNER} fill="#f59a3b" opacity={tier.key === "orange" ? 0 : 0.85} stroke="var(--ink)" strokeWidth="1.2"
        strokeLinejoin="round" style={tier.key === "orange" ? { display: "none" } : undefined} />
      <path d={CORE} fill="#ffd27a" />
    </svg>
  );
}
