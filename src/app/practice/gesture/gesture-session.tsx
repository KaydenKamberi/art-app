"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  POSE_COUNTS,
  POSE_SECONDS,
  type SessionSettings,
  type TimerState,
  catchUp,
  formatClock,
  next,
  pause,
  remainingMs,
  resume,
  sessionMinutes,
  startSession,
} from "@/lib/gesture-timer";
import { REFERENCE_CATEGORIES, UNSPLASH_HOME, type Reference } from "@/lib/references";
import { PlaceholderPose } from "./placeholder-poses";

const STORAGE_KEY = "gesture-session-v2";
const EXTRA_PHOTOS = 10; // spares for "New photo"

type Photos = {
  assigned: (Reference | null)[]; // photo shown for each pose (null = placeholder figure)
  queue: Reference[]; // spares
  source: "unsplash" | "fallback";
  reason: string | null;
};
type Saved = { settings: SessionSettings; category: string; state: TimerState; photos: Photos; savedAt: number };

function readSaved(): Saved | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw) as Saved;
    if (!saved?.settings || !saved?.state || !saved?.photos || Date.now() - saved.savedAt > 3 * 3600_000) return null;
    return saved.state.status === "done" ? null : saved;
  } catch {
    return null;
  }
}
function writeSaved(saved: Saved | null) {
  try {
    if (saved) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    else sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage can be blocked (private mode); the session still works without it.
  }
}

function fallbackMessage(reason: string | null) {
  if (reason === "rate-limited") return "Unsplash is taking a breather (too many requests this hour). Using practice figures for now.";
  if (reason === "missing-key") return "The Unsplash key isn't set up on the server. Using practice figures for now.";
  if (reason === "no-results") return "No good poses came back for that category. Using practice figures for now.";
  return "Couldn't reach Unsplash. Using practice figures for now.";
}

// A short soft "tick" when the pose changes. Created after a click, so browsers allow it.
function useChime() {
  const ctx = useRef<AudioContext | null>(null);
  const unlock = useCallback(() => {
    try {
      ctx.current ??= new AudioContext();
      void ctx.current.resume();
    } catch {
      ctx.current = null;
    }
  }, []);
  const play = useCallback(() => {
    const c = ctx.current;
    if (!c) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = "sine";
    osc.frequency.value = 660;
    gain.gain.setValueAtTime(0.0001, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.25, c.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.35);
    osc.connect(gain).connect(c.destination);
    osc.start();
    osc.stop(c.currentTime + 0.4);
  }, []);
  return { unlock, play };
}

const chip = (selected: boolean): React.CSSProperties => ({
  minHeight: 44,
  minWidth: 64,
  padding: "0 14px",
  font: `${selected ? 800 : 700} 15px var(--font-body), sans-serif`,
  color: selected ? "var(--button-text)" : "var(--ink)",
  background: selected ? "var(--button-bg)" : "var(--paper-raised)",
  border: "2px solid var(--ink)",
  borderRadius: "var(--wobble)",
  cursor: "pointer",
});

const secondsLabel = (s: number) => (s < 60 ? `${s} sec` : `${s / 60} min`);

export function GestureSession() {
  const [settings, setSettings] = useState<SessionSettings>({ poses: 5, secondsPerPose: 60 });
  const [category, setCategory] = useState<string>("mixed");
  const [state, setState] = useState<TimerState | null>(null);
  const [photos, setPhotos] = useState<Photos | null>(null);
  const [loading, setLoading] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [sound, setSound] = useState(true);
  const [resumable, setResumable] = useState<Saved | null>(null);
  const [imgError, setImgError] = useState(false);
  const chime = useChime();
  const lastIndex = useRef<number | null>(null);
  const tracked = useRef<Set<string>>(new Set());

  useEffect(() => {
    setResumable(readSaved());
  }, []);

  // Tick a few times a second while running; recheck when the tab comes back into view.
  useEffect(() => {
    if (!state || state.status !== "running") return;
    const tick = () => {
      const t = Date.now();
      setNow(t);
      setState((s) => (s ? catchUp(s, t, settings) : s));
    };
    const id = window.setInterval(tick, 250);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [state, settings]);

  // Save progress; chime when the pose changes.
  useEffect(() => {
    if (!state || !photos) return;
    writeSaved(state.status === "done" ? null : { settings, category, state, photos, savedAt: Date.now() });
    if (lastIndex.current !== null && lastIndex.current !== state.index && sound) chime.play();
    if (lastIndex.current !== state.index) setImgError(false);
    lastIndex.current = state.index;
  }, [state, photos, settings, category, sound, chime]);

  const current = state && photos && state.status !== "done" ? photos.assigned[state.index] ?? null : null;

  // Tell Unsplash when a photo is actually used for a pose (their guideline), once per photo.
  useEffect(() => {
    if (!current || tracked.current.has(current.id)) return;
    tracked.current.add(current.id);
    void fetch("/api/references/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ downloadLocation: current.downloadLocation }),
    }).catch(() => {});
  }, [current]);

  // Preload the next pose's photo so it appears instantly.
  useEffect(() => {
    if (!state || !photos) return;
    const upcoming = photos.assigned[state.index + 1];
    if (upcoming) {
      const img = new Image();
      img.src = upcoming.imageUrl;
    }
  }, [state, photos]);

  async function begin() {
    chime.unlock();
    setLoading(true);
    let batch: Photos;
    try {
      const res = await fetch(`/api/references?category=${encodeURIComponent(category)}&count=${settings.poses + EXTRA_PHOTOS}`);
      const body = await res.json();
      const list: Reference[] = res.ok ? body.photos ?? [] : [];
      batch = {
        assigned: Array.from({ length: settings.poses }, (_, i) => list[i] ?? null),
        queue: list.slice(settings.poses),
        source: list.length ? "unsplash" : "fallback",
        reason: list.length ? null : body?.reason ?? "unavailable",
      };
    } catch {
      batch = { assigned: Array.from({ length: settings.poses }, () => null), queue: [], source: "fallback", reason: "unavailable" };
    }
    const t = Date.now();
    setPhotos(batch);
    setNow(t);
    lastIndex.current = null;
    setState(startSession(t, settings));
    setResumable(null);
    setLoading(false);
  }

  function resumeSaved(saved: Saved) {
    chime.unlock();
    const t = Date.now();
    setSettings(saved.settings);
    setCategory(saved.category);
    setPhotos(saved.photos);
    setNow(t);
    lastIndex.current = null;
    setState(catchUp(saved.state, t, saved.settings));
    setResumable(null);
  }

  const togglePause = useCallback(() => {
    const t = Date.now();
    setNow(t);
    setState((s) => (!s ? s : s.status === "running" ? pause(s, t) : resume(s, t)));
  }, []);
  const skip = useCallback(() => {
    const t = Date.now();
    setNow(t);
    setState((s) => (s ? next(s, t, settings) : s));
  }, [settings]);
  const end = () => {
    writeSaved(null);
    setState({ status: "done", index: state?.index ?? 0 });
  };
  // Swap the current pose's photo for a spare (keeps the timer going).
  const newPhoto = () => {
    if (!state || !photos || photos.queue.length === 0) return;
    const [replacement, ...rest] = photos.queue;
    const assigned = [...photos.assigned];
    assigned[state.index] = replacement;
    setPhotos({ ...photos, assigned, queue: rest });
    setImgError(false);
  };

  useEffect(() => {
    if (!state || state.status === "done") return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest("input, textarea, select")) return;
      if (e.code === "Space") { e.preventDefault(); togglePause(); }
      if (e.code === "ArrowRight") { e.preventDefault(); skip(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [state, togglePause, skip]);

  // ---------- Setup ----------
  if (!state) {
    return (
      <div style={{ display: "grid", gap: 22, maxWidth: 560 }}>
        {resumable ? (
          <div role="status" style={{ padding: 14, background: "var(--paper-raised)", border: "2px solid var(--ink)", borderRadius: "var(--wobble-alt)", display: "grid", gap: 10 }}>
            <strong>You left a session in progress: pose {resumable.state.index + 1} of {resumable.settings.poses}.</strong>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button type="button" style={chip(true)} onClick={() => resumeSaved(resumable)}>Resume it</button>
              <button type="button" style={chip(false)} onClick={() => { writeSaved(null); setResumable(null); }}>Start fresh</button>
            </div>
          </div>
        ) : null}

        <div style={{ display: "grid", gap: 8 }}>
          <span style={{ fontWeight: 800 }} id="cat-label">What kind of poses?</span>
          <div role="group" aria-labelledby="cat-label" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {REFERENCE_CATEGORIES.map((c) => (
              <button key={c.value} type="button" aria-pressed={category === c.value} style={chip(category === c.value)}
                onClick={() => setCategory(c.value)}>{c.label}</button>
            ))}
          </div>
        </div>
        <div style={{ display: "grid", gap: 8 }}>
          <span style={{ fontWeight: 800 }} id="poses-label">How many poses?</span>
          <div role="group" aria-labelledby="poses-label" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {POSE_COUNTS.map((n) => (
              <button key={n} type="button" aria-pressed={settings.poses === n} style={chip(settings.poses === n)}
                onClick={() => setSettings((s) => ({ ...s, poses: n }))}>{n}</button>
            ))}
          </div>
        </div>
        <div style={{ display: "grid", gap: 8 }}>
          <span style={{ fontWeight: 800 }} id="secs-label">Time per pose</span>
          <div role="group" aria-labelledby="secs-label" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {POSE_SECONDS.map((n) => (
              <button key={n} type="button" aria-pressed={settings.secondsPerPose === n} style={chip(settings.secondsPerPose === n)}
                onClick={() => setSettings((s) => ({ ...s, secondsPerPose: n }))}>{secondsLabel(n)}</button>
            ))}
          </div>
        </div>
        <label style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 700, minHeight: 44 }}>
          <input type="checkbox" checked={sound} onChange={(e) => setSound(e.target.checked)} style={{ width: 22, height: 22 }} />
          Play a soft chime when the pose changes
        </label>
        <p style={{ margin: 0, color: "var(--graphite)" }}>
          About {sessionMinutes(settings)} min total. Tip: line of action first, then rough shapes. No details.
        </p>
        <button type="button" onClick={begin} disabled={loading}
          style={{ minHeight: 56, font: "800 18px var(--font-body), sans-serif", color: "var(--button-text)", background: "var(--button-bg)", border: 0, borderRadius: "var(--wobble)", cursor: loading ? "wait" : "pointer", opacity: loading ? 0.7 : 1 }}>
          {loading ? "Finding poses…" : "Start practice"}
        </button>
      </div>
    );
  }

  // ---------- Finished ----------
  if (state.status === "done") {
    const minutes = sessionMinutes(settings);
    return (
      <div style={{ display: "grid", gap: 16, maxWidth: 560, textAlign: "center", justifyItems: "center", padding: "20px 0" }}>
        <h2 style={{ fontSize: 44, margin: 0 }}>Session done</h2>
        <p style={{ margin: 0, fontSize: 18 }}>
          {Math.min(state.index, settings.poses)} of {settings.poses} poses · {secondsLabel(settings.secondsPerPose)} each
        </p>
        <p style={{ margin: 0, color: "var(--graphite)" }}>Snap your page to log it and keep the flame lit.</p>
        <Link href={`/journal/new?type=gesture&minutes=${minutes}`}
          style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: 56, width: "100%", fontWeight: 800, fontSize: 17, textDecoration: "none", color: "var(--button-text)", background: "var(--button-bg)", borderRadius: "var(--wobble)" }}>
          Add this sketch
        </Link>
        <button type="button" onClick={() => { setState(null); setPhotos(null); }} style={{ ...chip(false), width: "100%" }}>Practice again</button>
      </div>
    );
  }

  // ---------- Running / paused ----------
  const left = remainingMs(state, now);
  const total = settings.secondsPerPose * 1000;
  const fraction = Math.min(1, Math.max(0, left / total));
  const R = 50;
  const C = 2 * Math.PI * R;
  const paused = state.status === "paused";
  const showPhoto = current && !imgError;

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 24, alignItems: "flex-start" }}>
      <div style={{ flex: "999 1 420px", minWidth: 0, display: "grid", gap: 8 }}>
        {photos?.source === "fallback" ? (
          <p role="status" style={{ margin: 0, fontWeight: 700, color: "var(--graphite)" }}>{fallbackMessage(photos.reason)}</p>
        ) : null}
        <div className="gesture-stage" style={{ background: "#2a2926", border: "2px solid var(--ink)", overflow: "hidden" }}>
          {showPhoto ? (
            // eslint-disable-next-line @next/next/no-img-element -- Unsplash requires hotlinked image URLs
            <img
              key={current.id}
              src={current.imageUrl}
              alt={current.alt}
              onError={() => setImgError(true)}
              style={{ width: "100%", height: "100%", objectFit: "contain", display: "block" }}
            />
          ) : (
            <PlaceholderPose index={state.index} />
          )}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap", fontSize: 13, color: "var(--graphite)" }}>
          {showPhoto ? (
            <span>
              Photo by{" "}
              <a href={current.photographerUrl} target="_blank" rel="noopener noreferrer">{current.photographerName}</a>{" "}
              on <a href={UNSPLASH_HOME} target="_blank" rel="noopener noreferrer">Unsplash</a>
            </span>
          ) : (
            <span>{imgError ? "That photo didn't load, so here's a practice figure. " : ""}Red dashes show the line of action.</span>
          )}
          {photos && photos.source === "unsplash" ? (
            <button type="button" onClick={newPhoto} disabled={photos.queue.length === 0}
              style={{ minHeight: 40, padding: "0 12px", font: "700 14px var(--font-body), sans-serif", color: "var(--ink)", background: "transparent", border: "2px solid var(--ink)", borderRadius: "var(--wobble-alt)", cursor: photos.queue.length ? "pointer" : "default", opacity: photos.queue.length ? 1 : 0.5 }}>
              {photos.queue.length ? "New photo" : "No more spares"}
            </button>
          ) : null}
        </div>
      </div>

      <aside className="gesture-controls" style={{ flex: "1 1 280px", display: "grid", gap: 16, justifyItems: "center" }}>
        <div style={{ fontWeight: 800 }} aria-live="polite">Pose {state.index + 1} of {settings.poses}</div>
        <svg className="gesture-ring" viewBox="0 0 120 120" role="timer" aria-label={`${formatClock(left)} left${paused ? ", paused" : ""}`}>
          <circle cx="60" cy="60" r={R} fill="none" stroke="var(--rule)" strokeWidth="10" />
          <circle cx="60" cy="60" r={R} fill="none" stroke="var(--ink)" strokeWidth="10" strokeLinecap="round"
            strokeDasharray={`${C * fraction} ${C}`} transform="rotate(-90 60 60)" />
          <text x="60" y="70" textAnchor="middle" fontFamily="var(--font-hand), cursive" fontWeight="700" fontSize="34" fill="var(--ink)">
            {formatClock(left)}
          </text>
        </svg>
        {paused ? <div style={{ fontWeight: 800, color: "var(--graphite)" }}>Paused</div> : null}
        <div style={{ display: "flex", gap: 10 }}>
          <button type="button" onClick={togglePause} style={{ ...chip(true), minWidth: 110 }}>{paused ? "Resume" : "Pause"}</button>
          <button type="button" onClick={skip} style={{ ...chip(false), minWidth: 110 }}>Skip pose</button>
        </div>
        <button type="button" onClick={end} style={{ minHeight: 44, background: "transparent", border: 0, color: "var(--graphite)", fontWeight: 700, textDecoration: "underline", cursor: "pointer" }}>
          End session
        </button>
        <p style={{ margin: 0, fontSize: 13, color: "var(--graphite)", textAlign: "center" }}>On a computer: Space pauses, → skips.</p>
      </aside>
    </div>
  );
}
