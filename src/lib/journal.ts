// Shared journal options and validation (used by the browser and the server).

export const PRACTICE_TYPES = [
  { value: "free", label: "Free drawing" },
  { value: "gesture", label: "Gesture" },
  { value: "portrait", label: "Portrait" },
  { value: "caricature", label: "Caricature" },
  { value: "feature", label: "Feature study" },
] as const;
export type PracticeType = (typeof PRACTICE_TYPES)[number]["value"];

export const SUBJECT_TAGS = [
  "figure",
  "hands",
  "faces",
  "portrait",
  "animals",
  "objects",
  "places",
  "from imagination",
  "teeth",
  "eye bags",
  "wrinkles",
  "noses",
  "necks",
] as const;

export const MINUTE_PRESETS = [5, 15, 30, 60] as const;
export const NOTE_MAX = 1000;

export type SketchDetails = {
  drawing_date: string; // YYYY-MM-DD
  practice_type: PracticeType;
  tags: string[];
  minutes_spent: number | null;
  note: string;
};

// Today's date in Los Angeles as YYYY-MM-DD (the app's "drawing day").
export function todayInLA(now: Date = new Date()): string {
  return now.toLocaleDateString("en-CA", { timeZone: "America/Los_Angeles" });
}

export function defaultDetails(): SketchDetails {
  return { drawing_date: todayInLA(), practice_type: "free", tags: [], minutes_spent: null, note: "" };
}

// Checks and cleans details before saving. Returns an error message or the cleaned values.
export function validateDetails(
  input: Partial<SketchDetails>,
  today: string = todayInLA(),
): { ok: true; value: SketchDetails } | { ok: false; error: string } {
  const date = String(input.drawing_date ?? "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(`${date}T00:00:00Z`))) {
    return { ok: false, error: "Pick the day you drew this." };
  }
  if (date > today) return { ok: false, error: "The drawing date can't be in the future." };
  if (date < "2000-01-01") return { ok: false, error: "That drawing date looks too far back." };

  const practice = input.practice_type ?? "free";
  if (!PRACTICE_TYPES.some((p) => p.value === practice)) {
    return { ok: false, error: "Pick a practice type." };
  }

  const allowed = new Set<string>(SUBJECT_TAGS);
  const tags = Array.from(new Set((input.tags ?? []).filter((t) => allowed.has(t))));

  let minutes: number | null = null;
  if (input.minutes_spent !== null && input.minutes_spent !== undefined && String(input.minutes_spent) !== "") {
    minutes = Number(input.minutes_spent);
    if (!Number.isInteger(minutes) || minutes < 0 || minutes > 1440) {
      return { ok: false, error: "Time spent should be whole minutes, up to 24 hours." };
    }
  }

  const note = String(input.note ?? "").trim();
  if (note.length > NOTE_MAX) return { ok: false, error: `Keep the note under ${NOTE_MAX} characters.` };

  return {
    ok: true,
    value: { drawing_date: date, practice_type: practice as PracticeType, tags, minutes_spent: minutes, note },
  };
}

export function practiceLabel(value: string | null | undefined) {
  return PRACTICE_TYPES.find((p) => p.value === value)?.label ?? "Free drawing";
}

// Formats a plain YYYY-MM-DD date without shifting it across time zones.
export function formatDrawingDate(isoDate: string, style: "short" | "long" = "short") {
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", {
    weekday: style === "long" ? "long" : "short",
    month: style === "long" ? "long" : "short",
    day: "numeric",
    year: style === "long" ? "numeric" : undefined,
    timeZone: "UTC",
  });
}

export function formatMinutes(minutes: number | null | undefined) {
  if (minutes === null || minutes === undefined) return null;
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h} hr ${m} min` : `${h} hr`;
}
