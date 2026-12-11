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
import { PlaceholderPose } from "./placeholder-poses";

const STORAGE_KEY = "gesture-session-v1";
type Saved = { settings: SessionSettings; state: TimerState; savedAt: number };

function readSaved(): Saved | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw) as Saved;
    // Forget sessions older than 3 hours.
    if (!saved?.settings || !saved?.state || Date.now() - saved.savedAt > 3 * 3600_000) return null;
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

// A short soft "tick" when the pose changes. Created on demand after a click, so browsers allow it.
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
  const [state, setState] = useState<TimerState | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [sound, setSound] = useState(true);
  const [resumable, setResumable] = useState<Saved | null>(null);
  const chime = useChime();
  const lastIndex = useRef<number | null>(null);

  // Offer to resume a session that was interrupted by a refresh.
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

  // Save progress and chime when the pose changes.
  useEffect(() => {
    if (!state) return;
    writeSaved(state.status === "done" ? null : { settings, state, savedAt: Date.now() });
    if (lastIndex.current !== null && lastIndex.current !== state.index && sound) chime.play();
    lastIndex.current = state.index;
  }, [state, settings, sound, chime]);

  const begin = (s: SessionSettings, st?: TimerState) => {
    chime.unlock();
    const t = Date.now();
    setSettings(s);
    setNow(t);
    lastIndex.current = null;
    setState(st ? catchUp(st, t, s) : startSession(t, s));
    setResumable(null);
  };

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

  // Keyboard on a computer: Space pauses, right arrow skips.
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
              <button type="button" style={chip(true)} onClick={() => begin(resumable.settings, resumable.state)}>Resume it</button>
              <button type="button" style={chip(false)} onClick={() => { writeSaved(null); setResumable(null); }}>Start fresh</button>
            </div>
          </div>
        ) : null}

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
        <button type="button" onClick={() => begin(settings)}
          style={{ minHeight: 56, font: "800 18px var(--font-body), sans-serif", color: "var(--button-text)", background: "var(--button-bg)", border: 0, borderRadius: "var(--wobble)", cursor: "pointer" }}>
          Start practice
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
        <button type="button" onClick={() => setState(null)} style={{ ...chip(false), width: "100%" }}>Practice again</button>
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

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 24, alignItems: "flex-start" }}>
      <div style={{ flex: "999 1 420px", minWidth: 0, display: "grid", gap: 8 }}>
        <div className="gesture-stage" style={{ background: "#2a2926", border: "2px solid var(--ink)", overflow: "hidden" }}>
          <PlaceholderPose index={state.index} />
        </div>
        <p style={{ margin: 0, fontSize: 13, color: "var(--graphite)" }}>
          Placeholder poses for now. Real reference photos arrive in the next update. Red dashes show the line of action.
        </p>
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
