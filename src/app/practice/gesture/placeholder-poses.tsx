// Placeholder reference poses until real photos arrive (Checkpoint 10).
// Simple figures with a highlighted line of action, so the timer can be practiced with now.

type Pose = { name: string; head: [number, number]; lines: string; action: string };

export const PLACEHOLDER_POSES: Pose[] = [
  { name: "Reaching up", head: [100, 34], action: "M100 48 C 104 90, 96 120, 100 150",
    lines: "M100 48 L100 150 M100 70 L70 20 M100 70 L136 40 M100 150 L78 230 M100 150 L124 228" },
  { name: "Mid-stride", head: [96, 34], action: "M96 48 C 108 90, 100 120, 92 148",
    lines: "M96 48 L94 148 M96 72 L60 110 M96 72 L132 104 M94 148 L54 222 M94 148 L136 216" },
  { name: "Sitting", head: [82, 50], action: "M84 64 C 96 100, 96 130, 90 150",
    lines: "M84 64 L92 150 M86 86 L120 120 M86 86 L60 124 M92 150 L150 150 L156 224 M92 150 L130 160 L126 226" },
  { name: "Leaning", head: [128, 40], action: "M122 54 C 104 90, 92 120, 88 150",
    lines: "M122 54 L88 150 M112 78 L150 120 M112 78 L80 96 M88 150 L64 226 M88 150 L118 224" },
  { name: "Crouching", head: [104, 86], action: "M100 100 C 84 120, 82 140, 92 162",
    lines: "M100 100 L92 162 M98 118 L134 150 M98 118 L64 148 M92 162 L136 178 L120 226 M92 162 L66 188 L74 226" },
  { name: "Twisting", head: [104, 32], action: "M104 46 C 88 84, 118 116, 98 150",
    lines: "M104 46 L98 150 M102 70 L142 86 M102 70 L72 46 M98 150 L120 226 M98 150 L70 220" },
  { name: "Kicking", head: [84, 40], action: "M86 54 C 96 92, 98 120, 94 146",
    lines: "M86 54 L94 146 M88 76 L50 64 M88 76 L120 54 M94 146 L90 226 M94 146 L166 118" },
  { name: "Resting", head: [56, 128], action: "M70 132 C 100 140, 130 140, 150 150",
    lines: "M70 132 L150 150 M86 136 L94 104 M86 136 L66 170 M150 150 L176 196 M150 150 L190 170" },
];

export function PlaceholderPose({ index }: { index: number }) {
  const pose = PLACEHOLDER_POSES[index % PLACEHOLDER_POSES.length];
  return (
    <svg viewBox="0 0 200 240" preserveAspectRatio="xMidYMid meet" role="img" aria-label={`Placeholder pose: ${pose.name}`}
      style={{ width: "100%", height: "100%", display: "block" }}>
      <rect width="200" height="240" fill="#2a2926" />
      <path d={pose.lines} fill="none" stroke="#d9d2c5" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={pose.head[0]} cy={pose.head[1]} r="13" fill="#d9d2c5" />
      <path d={pose.action} fill="none" stroke="#e0482f" strokeWidth="2.5" strokeDasharray="2 5" strokeLinecap="round" />
    </svg>
  );
}
