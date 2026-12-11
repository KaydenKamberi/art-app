// Daily drawing prompts. One per day (Los Angeles date), rotating through the list.
// Each prompt links to the practice that fits it. Edit freely.

export type Prompt = {
  text: string;
  detail: string;
  kind: "gesture" | "portrait" | "free";
  // gesture presets
  category?: string;
  poses?: number;
  seconds?: number;
};

export const PROMPTS: Prompt[] = [
  { kind: "gesture", text: "Draw five people sitting down", detail: "Gesture · 5 poses · 1 min each", category: "sitting", poses: 5, seconds: 60 },
  { kind: "portrait", text: "A portrait using only shadow shapes", detail: "Portrait block-in · skip the outlines, find the darks" },
  { kind: "free", text: "Draw your own hand, three ways", detail: "Free drawing · open, fist, pointing" },
  { kind: "gesture", text: "Ten 30-second dancers", detail: "Gesture · 10 poses · 30 sec · just the line of action", category: "dance", poses: 10, seconds: 30 },
  { kind: "free", text: "Something on your desk", detail: "Free drawing · 15 minutes, look more than you draw" },
  { kind: "gesture", text: "Athletes mid-action", detail: "Gesture · 5 poses · 2 min each", category: "sport", poses: 5, seconds: 120 },
  { kind: "portrait", text: "One face, four steps", detail: "Portrait block-in · outline, heavy shadows, complex shadows, blend" },
  { kind: "gesture", text: "Yoga poses: find the curve", detail: "Gesture · 5 poses · 1 min · one C or S curve each", category: "yoga", poses: 5, seconds: 60 },
  { kind: "free", text: "A shoe, from below", detail: "Free drawing · tricky angle on purpose" },
  { kind: "gesture", text: "Fifteen quick ones", detail: "Gesture · 15 mixed poses · 30 sec", category: "mixed", poses: 15, seconds: 30 },
  { kind: "free", text: "Your guitar, or anything with strings", detail: "Free drawing · big shapes first, strings last" },
  { kind: "gesture", text: "People walking", detail: "Gesture · 5 poses · 1 min · show the weight shift", category: "street", poses: 5, seconds: 60 },
  { kind: "portrait", text: "Light from one side", detail: "Portrait block-in · keep the shadow side simple" },
  { kind: "gesture", text: "Kicks and punches", detail: "Gesture · 5 poses · 1 min · push the action", category: "martial", poses: 5, seconds: 60 },
  { kind: "free", text: "A character from a game you play", detail: "Free drawing · from memory, then check a reference" },
  { kind: "gesture", text: "Two-minute figures", detail: "Gesture · 5 poses · 2 min · add rough shapes after the line", category: "mixed", poses: 5, seconds: 120 },
  { kind: "free", text: "Draw a cup three times", detail: "Free drawing · 1 min, 5 min, 15 min" },
  { kind: "portrait", text: "Just the eyes and nose", detail: "Portrait block-in · the shadow under the brow and nose" },
  { kind: "gesture", text: "Sitting, but in five minutes each", detail: "Gesture · 5 poses · 5 min · slow down and look", category: "sitting", poses: 5, seconds: 300 },
  { kind: "free", text: "A view out a window", detail: "Free drawing · three values only: light, mid, dark" },
  { kind: "gesture", text: "Dancers, ten at a minute", detail: "Gesture · 10 poses · 1 min", category: "dance", poses: 10, seconds: 60 },
];

const DAY_MS = 86_400_000;

// Same prompt all day; a new one each LA day. `today` is YYYY-MM-DD in LA time.
export function promptForDay(today: string): Prompt {
  const days = Math.floor(Date.parse(`${today}T00:00:00Z`) / DAY_MS);
  return PROMPTS[((days % PROMPTS.length) + PROMPTS.length) % PROMPTS.length];
}

export function promptHref(p: Prompt): string {
  if (p.kind === "gesture") {
    const q = new URLSearchParams();
    if (p.category) q.set("category", p.category);
    if (p.poses) q.set("poses", String(p.poses));
    if (p.seconds) q.set("seconds", String(p.seconds));
    return `/practice/gesture?${q.toString()}`;
  }
  if (p.kind === "portrait") return "/journal/new?type=portrait";
  return "/journal/new";
}

export function promptAction(p: Prompt): string {
  if (p.kind === "gesture") return "Start practice";
  return "I drew it, add my sketch";
}
