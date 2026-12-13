"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { UNSPLASH_HOME, type Reference } from "@/lib/references";
import { formatClock } from "@/lib/gesture-timer";
import { VideoCard } from "@/components/video-card";
import { TUTORIALS } from "@/lib/tutorials";
import { useFocusMode } from "@/lib/focus-mode";

// A practice session with a reference photo, a step checklist and optional step timers.
// Used by portrait block-in and caricature practice.
export type StepConfig = {
  storageKey: string;
  category: string; // /api/references category
  practiceType: string; // journal practice type for "Add this sketch"
  steps: { title: string; minutes: number; tip: string }[];
  intro: string;
  startLabel: string;
  loadingLabel: string;
  doneLabel: string;
  anotherLabel: string;
  stepsHeading: string;
  noPhotoText: string;
  tutorialId?: string;
  tutorialSummary?: string;
  push?: boolean; // caricature: pick features to exaggerate
};

// Features to exaggerate in caricature practice, and how far to push them.
export const PUSH_FEATURES = ["Gums & teeth", "Neck", "Nose", "Eye bags", "Forehead", "Chin", "Ears", "Cheeks", "Wrinkles", "Lips"];
export const PUSH_LEVELS = [
  { label: "A bit", times: "×1.5" },
  { label: "Gross", times: "×3" },
  { label: "Unhinged", times: "×5" },
];
export function pickFeatures(current: string[] = []): string[] {
  const pool = PUSH_FEATURES.filter((f) => !current.includes(f));
  const out: string[] = [];
  while (out.length < 2 && pool.length) out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  return out;
}

type Session = {
  photos: Reference[];
  index: number; // which photo is shown
  done: boolean[];
  startedAt: number;
  source: "unsplash" | "none";
  reason: string | null;
  push?: { features: string[]; level: number };
};

type StepTimer = { step: number; endsAt: number | null; remainingMs: number } | null;

function readSaved(key: string): Session | null {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    const s = JSON.parse(raw) as Session;
    if (!s?.done || Date.now() - s.startedAt > 6 * 3600_000) return null;
    return s;
  } catch {
    return null;
  }
}
function writeSaved(key: string, s: Session | null) {
  try {
    if (s) sessionStorage.setItem(key, JSON.stringify(s));
    else sessionStorage.removeItem(key);
  } catch {
    // Storage blocked: the session still works, it just won't survive a refresh.
  }
}

const btn = (dark: boolean): React.CSSProperties => ({
  minHeight: 44,
  padding: "0 14px",
  font: "800 15px var(--font-body), sans-serif",
  color: dark ? "var(--button-text)" : "var(--ink)",
  background: dark ? "var(--button-bg)" : "transparent",
  border: "var(--line) solid var(--ink)",
  borderRadius: "var(--wobble)",
  cursor: "pointer",
});

export function StepSession({ config }: { config: StepConfig }) {
  const STEPS = config.steps;
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState<StepTimer>(null);
  const [now, setNow] = useState(() => Date.now());
  const [imgError, setImgError] = useState(false);
  const tracked = useRef<Set<string>>(new Set());
  useFocusMode(Boolean(session && !session.done.every(Boolean)));
  const tutorial = config.tutorialId ? TUTORIALS.find((t) => t.id === config.tutorialId) : undefined;

  useEffect(() => {
    const saved = readSaved(config.storageKey);
    if (saved) setSession(saved);
  }, [config.storageKey]);
  useEffect(() => {
    writeSaved(config.storageKey, session);
  }, [session, config.storageKey]);

  // Step timer ticks off real timestamps (accurate in background tabs).
  useEffect(() => {
    if (!timer?.endsAt) return;
    const id = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [timer]);

  const current = session?.photos[session.index] ?? null;

  // Tell Unsplash when a photo is actually used (their guideline).
  useEffect(() => {
    if (!current || tracked.current.has(current.id)) return;
    tracked.current.add(current.id);
    void fetch("/api/references/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ downloadLocation: current.downloadLocation }),
    }).catch(() => {});
  }, [current]);

  async function start() {
    setLoading(true);
    let photos: Reference[] = [];
    let reason: string | null = null;
    try {
      const res = await fetch(`/api/references?category=${encodeURIComponent(config.category)}&count=10`);
      const body = await res.json();
      photos = res.ok ? body.photos ?? [] : [];
      reason = photos.length ? null : body?.reason ?? "unavailable";
    } catch {
      reason = "unavailable";
    }
    setSession({ photos, index: 0, done: STEPS.map(() => false), startedAt: Date.now(), source: photos.length ? "unsplash" : "none", reason, push: config.push ? { features: pickFeatures(), level: 1 } : undefined });
    setTimer(null);
    setImgError(false);
    setLoading(false);
  }

  const toggleStep = (i: number) =>
    setSession((s) => (s ? { ...s, done: s.done.map((d, j) => (j === i ? !d : d)) } : s));

  const remaining = timer ? (timer.endsAt ? Math.max(0, timer.endsAt - now) : timer.remainingMs) : 0;
  const timerDone = Boolean(timer && timer.endsAt && remaining === 0);

  // ---------- Start screen ----------
  if (!session) {
    return (
      <div style={{ display: "grid", gap: 18, maxWidth: 620 }}>
        <p style={{ margin: 0, fontSize: 17 }}>
          {config.intro}
        </p>
        <ol style={{ margin: 0, paddingLeft: 22, lineHeight: 1.6 }}>
          {STEPS.map((s) => <li key={s.title}><strong>{s.title}</strong> <span style={{ color: "var(--graphite)" }}>· ~{s.minutes} min</span></li>)}
        </ol>
        <button className="gross-drip" type="button" onClick={start} disabled={loading}
          style={{ ...btn(true), minHeight: 56, fontSize: 18, opacity: loading ? 0.7 : 1, cursor: loading ? "wait" : "pointer" }}>
          {loading ? config.loadingLabel : config.startLabel}
        </button>
        {tutorial ? <VideoCard tutorial={tutorial} /> : null}
      </div>
    );
  }

  const allDone = session.done.every(Boolean);
  const minutes = Math.min(1440, Math.max(1, Math.round((Date.now() - session.startedAt) / 60000)));
  const nextStep = session.done.findIndex((d) => !d);

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 24, alignItems: "flex-start" }}>
      <div style={{ flex: "999 1 420px", minWidth: 0, display: "grid", gap: 8 }}>
        {session.source === "none" ? (
          <div role="status" style={{ padding: 16, border: "2px dashed var(--graphite)", borderRadius: "var(--wobble-alt)" }}>
            <strong>{session.reason === "rate-limited" ? "Unsplash is taking a breather this hour." : "Couldn't load photos right now."}</strong>{" "}
            {config.noPhotoText}
          </div>
        ) : (
          <>
            <div className="gesture-stage" style={{ background: "#2a2926", border: "var(--line) solid var(--ink)", overflow: "hidden", color: "#d9d2c5" }}>
              {current && !imgError ? (
                // eslint-disable-next-line @next/next/no-img-element -- Unsplash requires hotlinked image URLs
                <img key={current.id} src={current.imageUrl} alt={current.alt} onError={() => setImgError(true)}
                  style={{ width: "100%", height: "100%", objectFit: "contain", display: "block" }} />
              ) : (
                <div style={{ height: "100%", display: "grid", placeItems: "center" }}>That photo didn&apos;t load. Try New photo.</div>
              )}
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap", fontSize: 13, color: "var(--graphite)" }}>
              {current ? (
                <span>
                  Photo by <a href={current.photographerUrl} target="_blank" rel="noopener noreferrer">{current.photographerName}</a> on{" "}
                  <a href={UNSPLASH_HOME} target="_blank" rel="noopener noreferrer">Unsplash</a>
                </span>
              ) : <span />}
              <button type="button" disabled={session.index >= session.photos.length - 1}
                onClick={() => { setImgError(false); setSession({ ...session, index: session.index + 1 }); }}
                style={{ ...btn(false), minHeight: 40, fontSize: 14, opacity: session.index >= session.photos.length - 1 ? 0.5 : 1 }}>
                {session.index >= session.photos.length - 1 ? "No more photos" : "New photo"}
              </button>
            </div>
          </>
        )}
      </div>

      <aside style={{ flex: "1 1 320px", display: "grid", gap: 12 }}>
        {session.push ? <PushPanel push={session.push} onChange={(push) => setSession({ ...session, push })} /> : null}
        <h2 style={{ fontSize: 30, margin: 0 }}>{config.stepsHeading}</h2>
        <ol style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 10 }}>
          {STEPS.map((s, i) => {
            const done = session.done[i];
            const active = i === nextStep;
            const timing = timer?.step === i;
            return (
              <li key={s.title} style={{ padding: 12, background: "var(--paper-raised)", border: `2px ${active ? "solid" : "dashed"} ${active ? "var(--ink)" : "var(--graphite)"}`, borderRadius: "var(--wobble-alt)", opacity: done ? 0.7 : 1 }}>
                <label style={{ display: "flex", gap: 10, alignItems: "flex-start", cursor: "pointer", minHeight: 44 }}>
                  <input type="checkbox" checked={done} onChange={() => toggleStep(i)} style={{ width: 24, height: 24, marginTop: 2, flex: "none" }} />
                  <span style={{ display: "grid", gap: 4 }}>
                    <span style={{ fontWeight: 800, textDecoration: done ? "line-through" : "none" }}>{i + 1}. {s.title}</span>
                    <span style={{ fontSize: 14, color: "var(--graphite)", lineHeight: 1.4 }}>{s.tip}</span>
                  </span>
                </label>
                {!done ? (
                  <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", marginTop: 8, paddingLeft: 34 }}>
                    {timing ? (
                      <>
                        <span role="timer" aria-live="off" style={{ fontFamily: "var(--font-hand), cursive", fontWeight: 700, fontSize: 28, minWidth: 64 }}>
                          {formatClock(remaining)}
                        </span>
                        {timerDone ? (
                          <span role="status" style={{ fontWeight: 800 }}>Time! Tick it off when you&apos;re ready.</span>
                        ) : timer?.endsAt ? (
                          <button type="button" style={{ ...btn(false), minHeight: 38, fontSize: 14 }}
                            onClick={() => setTimer({ step: i, endsAt: null, remainingMs: remaining })}>Pause</button>
                        ) : (
                          <button type="button" style={{ ...btn(true), minHeight: 38, fontSize: 14 }}
                            onClick={() => { const t = Date.now(); setNow(t); setTimer({ step: i, endsAt: t + (timer?.remainingMs ?? 0), remainingMs: 0 }); }}>Resume</button>
                        )}
                        <button type="button" style={{ ...btn(false), minHeight: 38, fontSize: 14, border: 0, textDecoration: "underline" }}
                          onClick={() => setTimer(null)}>Stop</button>
                      </>
                    ) : (
                      <button type="button" style={{ ...btn(false), minHeight: 38, fontSize: 14 }}
                        onClick={() => { const t = Date.now(); setNow(t); setTimer({ step: i, endsAt: t + s.minutes * 60_000, remainingMs: 0 }); }}>
                        Start {s.minutes}-min timer
                      </button>
                    )}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ol>

        {allDone ? (
          <div style={{ display: "grid", gap: 10, textAlign: "center", padding: "8px 0" }}>
            <p style={{ margin: 0, fontFamily: "var(--font-hand), cursive", fontSize: 30, fontWeight: 700 }}>{config.doneLabel}</p>
            <Link className="gross-drip" href={`/journal/new?type=${config.practiceType}&minutes=${minutes}`}
              style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: 52, fontWeight: 800, textDecoration: "none", color: "var(--button-text)", background: "var(--button-bg)", borderRadius: "var(--wobble)" }}>
              Add this sketch
            </Link>
          </div>
        ) : null}
        <button type="button" onClick={() => { writeSaved(config.storageKey, null); setSession(null); setTimer(null); }}
          style={{ ...btn(false), border: 0, textDecoration: "underline", color: "var(--graphite)", justifySelf: "center" }}>
          {allDone ? config.anotherLabel : "Start over"}
        </button>
        {tutorial ? (
          <details>
            <summary style={{ minHeight: 44, display: "flex", alignItems: "center", fontWeight: 800, cursor: "pointer" }}>{config.tutorialSummary ?? "Watch a tutorial"}</summary>
            <VideoCard tutorial={tutorial} />
          </details>
        ) : null}
      </aside>
    </div>
  );
}

function PushPanel({ push, onChange }: { push: { features: string[]; level: number }; onChange: (p: { features: string[]; level: number }) => void }) {
  const times = PUSH_LEVELS[push.level]?.times ?? "×3";
  return (
    <section aria-labelledby="push-heading" className="push-panel" style={{ background: "var(--paper-raised)", border: "var(--line) solid var(--ink)", borderRadius: "var(--wobble)", overflow: "hidden" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 8px 6px 14px", background: "var(--ink)", color: "var(--paper)" }}>
        <h2 id="push-heading" style={{ margin: 0, font: "900 13px var(--font-body), sans-serif", letterSpacing: ".12em", textTransform: "uppercase" }}>Push these</h2>
        <button type="button" onClick={() => onChange({ ...push, features: pickFeatures(push.features) })}
          style={{ minHeight: 36, padding: "0 10px", font: "800 14px var(--font-body), sans-serif", color: "inherit", background: "transparent", border: 0, cursor: "pointer" }}>
          ↻ Reroll
        </button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, padding: "12px 12px 0" }}>
        {push.features.map((f, i) => (
          <div key={f} style={{ padding: "6px 10px 8px", color: "#1a0f0c", background: i === 0 ? "var(--gross-gum, #e8b4a4)" : "var(--gross-bile, #b9c98f)", border: "var(--line) solid var(--ink)", borderRadius: "10px 10px 18px 18px" }}>
            <div style={{ fontFamily: "var(--font-title, var(--font-hand)), cursive", fontSize: 32, lineHeight: 1 }}>{times}</div>
            <strong>{f}</strong>
          </div>
        ))}
      </div>
      <div role="group" aria-label="How far to push" style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap", padding: 12, fontWeight: 800, fontSize: 14 }}>
        How far:
        {PUSH_LEVELS.map((l, i) => (
          <button key={l.label} type="button" aria-pressed={push.level === i} onClick={() => onChange({ ...push, level: i })}
            style={{ minHeight: 40, padding: "0 12px", font: "800 14px var(--font-body), sans-serif", cursor: "pointer", color: push.level === i ? "var(--button-text)" : "var(--ink)", background: push.level === i ? "var(--button-bg)" : "transparent", border: "var(--line) solid var(--ink)", borderRadius: "10px 10px 18px 18px" }}>
            {l.label}
          </button>
        ))}
      </div>
    </section>
  );
}
