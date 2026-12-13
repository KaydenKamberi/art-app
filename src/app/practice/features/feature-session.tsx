"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { UNSPLASH_HOME, type Reference } from "@/lib/references";
import { FEATURE_STUDIES, type FeatureStudy } from "@/lib/features";
import { formatClock } from "@/lib/gesture-timer";
import { TUTORIALS } from "@/lib/tutorials";
import { VideoCard } from "@/components/video-card";
import { useFocusMode } from "@/lib/focus-mode";

type Photos = { list: Reference[]; index: number; failed: string | null };
type Timer = { endsAt: number | null; remainingMs: number; startedAt: number } | null;

const btn = (dark: boolean): React.CSSProperties => ({
  minHeight: 44, padding: "0 14px", font: "800 15px var(--font-body), sans-serif", cursor: "pointer",
  color: dark ? "var(--button-text)" : "var(--ink)", background: dark ? "var(--button-bg)" : "transparent",
  border: "var(--line) solid var(--ink)", borderRadius: "var(--wobble)",
});

// A row of teeth that fill in as time passes.
function TeethTimer({ total, left }: { total: number; left: number }) {
  const n = 10;
  const filled = Math.min(n, Math.floor(((total - left) / total) * n + 1e-9));
  return (
    <div aria-hidden="true" style={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
      {Array.from({ length: n }, (_, i) => (
        <svg key={i} width="24" height="31" viewBox="0 0 26 34">
          <path d="M3 4c4-4 8 0 10 0s6-4 10 0c3 4 1 12 0 18-1 5-2 10-5 10s-2-8-5-8-2 8-5 8-4-5-5-10C2 16 0 8 3 4z"
            fill={i < filled ? "var(--gross-gum, var(--flame-orange))" : "var(--gross-tooth, var(--paper-raised))"} stroke="var(--ink)" strokeWidth="2.4" strokeLinejoin="round" />
        </svg>
      ))}
    </div>
  );
}

export function FeatureStudySession({ initial }: { initial?: string }) {
  const [feature, setFeature] = useState<FeatureStudy>(() => FEATURE_STUDIES.find((f) => f.value === initial) ?? FEATURE_STUDIES[0]);
  const [photos, setPhotos] = useState<Record<string, Photos>>({});
  const [loading, setLoading] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [timer, setTimer] = useState<Timer>(null);
  const [now, setNow] = useState(() => Date.now());
  const tracked = useRef<Set<string>>(new Set());
  useFocusMode(Boolean(timer?.endsAt));

  const current = photos[feature.value];
  const photo = current?.list[current.index] ?? null;
  const total = feature.minutes * 60_000;
  const left = timer ? (timer.endsAt ? Math.max(0, timer.endsAt - now) : timer.remainingMs) : total;
  const timeUp = Boolean(timer?.endsAt && left === 0);
  const tutorial = feature.tutorialId ? TUTORIALS.find((t) => t.id === feature.tutorialId) : undefined;

  useEffect(() => {
    if (photos[feature.value]) return;
    let cancelled = false;
    setLoading(true);
    fetch(`/api/references?category=${feature.value}&count=10`)
      .then(async (res) => {
        const body = await res.json().catch(() => ({}));
        const list: Reference[] = res.ok ? body.photos ?? [] : [];
        if (!cancelled) setPhotos((p) => ({ ...p, [feature.value]: { list, index: 0, failed: list.length ? null : body?.reason ?? "unavailable" } }));
      })
      .catch(() => { if (!cancelled) setPhotos((p) => ({ ...p, [feature.value]: { list: [], index: 0, failed: "unavailable" } })); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [feature.value, photos]);

  useEffect(() => {
    if (!photo || tracked.current.has(photo.id)) return;
    tracked.current.add(photo.id);
    void fetch("/api/references/track", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ downloadLocation: photo.downloadLocation }) }).catch(() => {});
  }, [photo]);

  useEffect(() => {
    if (!timer?.endsAt) return;
    const id = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [timer]);

  const pick = (f: FeatureStudy) => { setFeature(f); setTimer(null); setImgError(false); };
  const start = () => { const t = Date.now(); setNow(t); setTimer({ endsAt: t + (timer?.remainingMs || total), remainingMs: 0, startedAt: timer?.startedAt ?? t }); };
  const minutes = timer ? Math.min(1440, Math.max(1, Math.round((now - timer.startedAt) / 60000))) : feature.minutes;

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div role="tablist" aria-label="Feature" style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 6 }}>
        {FEATURE_STUDIES.map((f) => (
          <button key={f.value} role="tab" type="button" aria-selected={f.value === feature.value} onClick={() => pick(f)}
            style={{ flex: "none", minHeight: 44, padding: "0 14px", font: "800 15px var(--font-body), sans-serif", cursor: "pointer",
              color: "var(--ink)", background: f.value === feature.value ? "var(--paper-raised)" : "transparent",
              border: "var(--line) solid var(--ink)", borderRadius: "10px 10px 18px 18px" }}>
            {f.label}
          </button>
        ))}
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 24, alignItems: "flex-start" }}>
        <div style={{ flex: "999 1 420px", minWidth: 0, display: "grid", gap: 8 }}>
          {current?.failed ? (
            <div role="status" style={{ padding: 16, border: "2px dashed var(--graphite)", borderRadius: "var(--wobble-alt)" }}>
              <strong>{current.failed === "rate-limited" ? "Unsplash is taking a breather this hour." : "Couldn't load photos right now."}</strong>{" "}
              Use a mirror and study your own {feature.label.toLowerCase()}.
            </div>
          ) : (
            <>
              <div className="gesture-stage" style={{ position: "relative", background: "#2a2926", border: "var(--line) solid var(--ink)", overflow: "hidden", color: "#d9d2c5" }}>
                <span className="tape gross-only" aria-hidden="true" style={{ position: "absolute", top: 6, left: -10, width: 62, transform: "rotate(-35deg)", zIndex: 1 }} />
                {photo && !imgError ? (
                  // eslint-disable-next-line @next/next/no-img-element -- Unsplash requires hotlinked image URLs
                  <img key={photo.id} src={photo.imageUrl} alt={photo.alt} onError={() => setImgError(true)} style={{ width: "100%", height: "100%", objectFit: "contain", display: "block" }} />
                ) : (
                  <div role="status" style={{ height: "100%", display: "grid", placeItems: "center" }}>{loading || !current ? "Finding a close-up…" : "That photo didn't load. Try New photo."}</div>
                )}
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap", fontSize: 13, color: "var(--graphite)" }}>
                {photo ? (
                  <span>Photo by <a href={photo.photographerUrl} target="_blank" rel="noopener noreferrer">{photo.photographerName}</a> on <a href={UNSPLASH_HOME} target="_blank" rel="noopener noreferrer">Unsplash</a></span>
                ) : <span />}
                {current && current.list.length > 0 ? (
                  <button type="button" disabled={current.index >= current.list.length - 1}
                    onClick={() => { setImgError(false); setPhotos((p) => ({ ...p, [feature.value]: { ...current, index: current.index + 1 } })); }}
                    style={{ ...btn(false), minHeight: 40, fontSize: 14, opacity: current.index >= current.list.length - 1 ? 0.5 : 1 }}>
                    {current.index >= current.list.length - 1 ? "No more photos" : "New photo"}
                  </button>
                ) : null}
              </div>
            </>
          )}
        </div>

        <aside style={{ flex: "1 1 320px", display: "grid", gap: 14 }}>
          <div style={{ padding: 14, background: "var(--paper-raised)", border: "var(--line) solid var(--ink)", borderRadius: "var(--wobble-alt)", display: "grid", gap: 8 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
              <span role="timer" aria-live="off" style={{ fontFamily: "var(--font-hand), cursive", fontSize: 40, lineHeight: 1 }}>{formatClock(left)}</span>
              <span style={{ fontSize: 13, fontWeight: 800 }}>{timeUp ? "Time!" : `${feature.minutes}-min study`}</span>
            </div>
            <TeethTimer total={total} left={left} />
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {timer?.endsAt && !timeUp ? (
                <button type="button" style={btn(false)} onClick={() => setTimer({ ...timer, endsAt: null, remainingMs: left })}>Pause</button>
              ) : !timeUp ? (
                <button type="button" style={btn(true)} onClick={start}>{timer ? "Resume" : "Start timer"}</button>
              ) : null}
              {timer ? <button type="button" style={{ ...btn(false), border: 0, textDecoration: "underline" }} onClick={() => setTimer(null)}>Reset</button> : null}
            </div>
          </div>

          <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 10 }}>
            {feature.tips.map((tip) => (
              <li key={tip} style={{ display: "flex", gap: 10, alignItems: "flex-start", lineHeight: 1.4 }}>
                <svg width="26" height="26" viewBox="0 0 30 30" aria-hidden="true" style={{ flex: "none" }}>
                  <circle cx="15" cy="15" r="13" fill="var(--gross-tooth, var(--paper-raised))" stroke="var(--ink)" strokeWidth="2.4" />
                  <path className="gross-only" d="M3 13c4 1 6 0 8 2M4 20c3-1 5 0 7-2M27 11c-3 1-5 0-7 3M26 21c-3 0-4-1-6-3" stroke="var(--gross-vein, #b3263a)" strokeWidth="1.3" fill="none" />
                  <circle cx="16" cy="15" r="6" fill="var(--gross-bile, var(--graphite))" stroke="var(--ink)" strokeWidth="2" />
                  <circle cx="16" cy="15" r="2.8" fill="#1a0f0c" />
                </svg>
                <span>{tip}</span>
              </li>
            ))}
          </ul>

          <Link className="gross-drip" href={`/journal/new?type=feature&minutes=${minutes}&tag=${encodeURIComponent(feature.tag)}`}
            style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: 52, fontWeight: 800, textDecoration: "none", color: "var(--button-text)", background: "var(--button-bg)", border: "var(--line) solid var(--ink)", borderRadius: "var(--wobble)" }}>
            Add this sketch
          </Link>
          {tutorial ? (
            <details>
              <summary style={{ minHeight: 44, display: "flex", alignItems: "center", fontWeight: 800, cursor: "pointer" }}>Watch: {feature.label.toLowerCase()}</summary>
              <VideoCard tutorial={tutorial} />
            </details>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
