// Decorative gum + crooked teeth across the top of the screen in gross mode.
const TEETH = [26, 30, 24, 28, 31, 25, 29, 27, 32, 24, 28, 30, 26, 29, 25, 31];
const LENGTHS = [30, 34, 26, 32, 36, 0, 30, 28, 35, 27, 33, 29, 31, 26, 34, 30];
const TILT = [-4, 3, -2, 5, -3, 0, 2, -5, 4, -2, 3, -4, 2, 5, -3, 1];

export function TeethStrip() {
  let x = 0;
  const teeth: React.ReactNode[] = [];
  const scallops: string[] = [];
  TEETH.forEach((w, i) => {
    const len = LENGTHS[i];
    if (len > 0) {
      const fill = i === 5 + 1 ? "var(--gross-gold)" : i % 4 === 2 ? "var(--gross-tooth-old)" : "var(--gross-tooth)";
      teeth.push(
        <path key={i} d={`M${x + 2} 14h${w - 4}v${len - 6}q0 6-${(w - 4) / 2} 6q-${(w - 4) / 2} 0-${(w - 4) / 2}-6z`}
          fill={fill} stroke="var(--gross-ink)" strokeWidth="2.5" strokeLinejoin="round"
          transform={`rotate(${TILT[i]} ${x + w / 2} 16)`} />,
      );
    }
    scallops.push(`Q${x + w / 2} 25 ${x + w} 16`);
    x += w;
  });
  const width = x;
  return (
    <div className="teeth-strip" aria-hidden="true">
      {[0, 1, 2, 3].map((n) => (
        <svg key={n} width={width} height="52" viewBox={`0 0 ${width} 52`}>
          {teeth}
          <path d={`M0 0H${width}V16H0z M0 16${scallops.join("")}V0H0z`} fill="var(--gross-gum)" />
          <path d={`M0 16${scallops.join("")}`} fill="none" stroke="var(--gross-ink)" strokeWidth="3" />
          <path d="M120 18c0 10-1 18 4 18s4-8 4-18z M322 18c0 6-1 12 3 12s3-6 3-12z" fill="var(--gross-gum)" stroke="var(--gross-ink)" strokeWidth="2" />
        </svg>
      ))}
    </div>
  );
}
