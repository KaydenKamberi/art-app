// Streak math. Works on plain YYYY-MM-DD drawing dates (already in LA time),
// so daylight saving changes can't shift a day.

export type StreakInfo = {
  current: number; // consecutive days ending today (or yesterday, if today isn't drawn yet)
  best: number; // longest run ever
  drewToday: boolean;
  atRisk: boolean; // streak is alive but today still needs a sketch
  totalDays: number; // distinct days with a sketch
};

const DAY = 86_400_000;
const toTime = (d: string) => Date.parse(`${d}T00:00:00Z`);
export const addDays = (d: string, n: number) => new Date(toTime(d) + n * DAY).toISOString().slice(0, 10);

export function computeStreak(dates: string[], today: string): StreakInfo {
  const days = new Set(dates.filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d) && d <= today));
  const drewToday = days.has(today);

  let current = 0;
  let cursor = drewToday ? today : addDays(today, -1);
  while (days.has(cursor)) {
    current += 1;
    cursor = addDays(cursor, -1);
  }

  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const d of [...days].sort()) {
    run = prev !== null && addDays(prev, 1) === d ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  }

  return { current, best, drewToday, atRisk: current > 0 && !drewToday, totalDays: days.size };
}

export type FlameTier = { key: "none" | "graphite" | "orange" | "red" | "purple" | "gold"; label: string; from: number; color: string | null };

export const FLAME_TIERS: FlameTier[] = [
  { key: "none", label: "Unlit", from: 0, color: null },
  { key: "graphite", label: "Graphite", from: 1, color: null },
  { key: "orange", label: "Orange", from: 7, color: "var(--flame-orange)" },
  { key: "red", label: "Red-hot", from: 30, color: "var(--flame-red)" },
  { key: "purple", label: "Purple", from: 100, color: "var(--flame-purple)" },
  { key: "gold", label: "Gold", from: 365, color: "var(--flame-gold)" },
];

export function flameTier(days: number): FlameTier {
  return [...FLAME_TIERS].reverse().find((t) => days >= t.from) ?? FLAME_TIERS[0];
}

export function nextTier(days: number): FlameTier | null {
  return FLAME_TIERS.find((t) => t.from > days) ?? null;
}

export const MILESTONES = [7, 14, 30, 50, 75, 100, 150, 200, 250, 300, 365, 500, 730, 1000];

export function isMilestone(days: number) {
  return MILESTONES.includes(days);
}

export function milestoneMessage(days: number): string {
  if (days === 7) return "A whole week. Your flame just turned orange.";
  if (days === 30) return "Thirty days straight. Your flame just went red-hot.";
  if (days === 100) return "One hundred days. Purple flame unlocked.";
  if (days === 365) return "A full year of drawing. Gold flame.";
  return `${days} straight days with a sketch in the book.`;
}
