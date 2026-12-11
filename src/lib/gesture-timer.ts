// Gesture session timer. Time is based on real timestamps (not counting ticks),
// so a one-minute pose lasts one minute even if the tab sleeps in the background.

export type SessionSettings = { poses: number; secondsPerPose: number };

export type TimerState =
  | { status: "running"; index: number; endsAt: number }
  | { status: "paused"; index: number; remainingMs: number }
  | { status: "done"; index: number };

export const POSE_COUNTS = [5, 10, 15, 20] as const;
export const POSE_SECONDS = [30, 60, 120, 300] as const;

export function startSession(now: number, settings: SessionSettings): TimerState {
  return { status: "running", index: 0, endsAt: now + settings.secondsPerPose * 1000 };
}

export function remainingMs(state: TimerState, now: number): number {
  if (state.status === "running") return Math.max(0, state.endsAt - now);
  if (state.status === "paused") return state.remainingMs;
  return 0;
}

export function pause(state: TimerState, now: number): TimerState {
  if (state.status !== "running") return state;
  return { status: "paused", index: state.index, remainingMs: remainingMs(state, now) };
}

export function resume(state: TimerState, now: number): TimerState {
  if (state.status !== "paused") return state;
  return { status: "running", index: state.index, endsAt: now + state.remainingMs };
}

// Move to the next pose (skip, or the timer ran out). Keeps paused sessions paused.
export function next(state: TimerState, now: number, settings: SessionSettings): TimerState {
  if (state.status === "done") return state;
  const index = state.index + 1;
  if (index >= settings.poses) return { status: "done", index: settings.poses };
  const full = settings.secondsPerPose * 1000;
  return state.status === "paused"
    ? { status: "paused", index, remainingMs: full }
    : { status: "running", index, endsAt: now + full };
}

// Catch up after time passes (including after the computer slept): skips every pose whose
// time ran out. Each pose starts when the previous one ended, so total time stays honest.
export function catchUp(state: TimerState, now: number, settings: SessionSettings): TimerState {
  let s = state;
  const full = settings.secondsPerPose * 1000;
  while (s.status === "running" && s.endsAt <= now) {
    const index = s.index + 1;
    s = index >= settings.poses ? { status: "done", index: settings.poses } : { status: "running", index, endsAt: s.endsAt + full };
  }
  return s;
}

export function formatClock(ms: number) {
  const total = Math.ceil(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function sessionMinutes(settings: SessionSettings) {
  return Math.max(1, Math.round((settings.poses * settings.secondsPerPose) / 60));
}
