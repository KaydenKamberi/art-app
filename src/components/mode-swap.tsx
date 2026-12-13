// Shows one thing in cozy mode and another in gross mode (pure CSS, no flash).
export function ModeSwap({ cozy, gross }: { cozy: React.ReactNode; gross: React.ReactNode }) {
  return (
    <>
      <span className="cozy-only">{cozy}</span>
      <span className="gross-only">{gross}</span>
    </>
  );
}

// Chattering mouth used for gross loading and empty states.
export function GrossMouth({ size = 72, still = false }: { size?: number; still?: boolean }) {
  return (
    <svg className={still ? undefined : "gross-chatter"} width={size} height={size * 0.8} viewBox="0 0 100 80" aria-hidden="true">
      <path d="M6 36C10 14 36 6 52 6s40 8 42 30c2 20-14 38-44 38S2 56 6 36z" fill="var(--gross-gum)" stroke="var(--gross-ink)" strokeWidth="4" />
      <g className="gross-jaw-top">
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <path key={i} d={`M${16 + i * 10} 30l1 ${10 + (i % 3) * 3}c1 3 6 3 7 0l1-${10 + (i % 2) * 3}z`} fill={i === 4 ? "var(--gross-gold)" : "var(--gross-tooth)"} stroke="var(--gross-ink)" strokeWidth="2.2" />
        ))}
      </g>
      <g className="gross-jaw-bottom">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path key={i} d={`M${22 + i * 10} 62l1-${9 + (i % 2) * 3}c1-3 6-3 7 0l1 ${9 + (i % 3) * 2}z`} fill="var(--gross-tooth-old)" stroke="var(--gross-ink)" strokeWidth="2.2" />
        ))}
      </g>
      <path d="M84 60c2 6 0 10 3 14" stroke="#9fd3e0" strokeWidth="4" strokeLinecap="round" fill="none" />
    </svg>
  );
}
