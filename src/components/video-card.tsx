"use client";

import { useState } from "react";
import { type Tutorial, tutorialEmbed, tutorialThumb, tutorialUrl } from "@/lib/tutorials";

// Shows a thumbnail first; the YouTube player only loads when you tap play.
export function VideoCard({
  tutorial,
  pinned,
  onTogglePin,
  pinBusy,
}: {
  tutorial: Tutorial;
  pinned?: boolean;
  onTogglePin?: () => void;
  pinBusy?: boolean;
}) {
  const [playing, setPlaying] = useState(false);

  return (
    <article style={{ background: "var(--paper-raised)", border: "var(--line) solid var(--ink)", borderRadius: "var(--wobble-alt)", overflow: "hidden", display: "grid" }}>
      <div style={{ position: "relative", aspectRatio: "16 / 9", background: "#1e1d1b" }}>
        {playing ? (
          <iframe
            src={tutorialEmbed(tutorial.id)}
            title={tutorial.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0 }}
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={`Play ${tutorial.title}`}
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", padding: 0, border: 0, cursor: "pointer", background: "#1e1d1b" }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- YouTube thumbnail */}
            <img src={tutorialThumb(tutorial.id)} alt="" loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", opacity: 0.9 }} />
            <span aria-hidden="true" style={{ position: "absolute", left: "50%", top: "50%", width: 64, height: 64, marginLeft: -32, marginTop: -32, borderRadius: "50%", background: "rgba(30,29,27,0.85)", border: "2px solid #ede6d8", display: "grid", placeItems: "center" }}>
              <svg width="26" height="26" viewBox="0 0 24 24" fill="#ede6d8"><path d="M8 5l11 7-11 7z" /></svg>
            </span>
          </button>
        )}
      </div>
      <div style={{ padding: "12px 14px 14px", display: "grid", gap: 6 }}>
        <h3 style={{ fontFamily: "var(--font-body), sans-serif", fontSize: 17, fontWeight: 800, lineHeight: 1.25, margin: 0 }}>{tutorial.title}</h3>
        <div style={{ fontSize: 13, fontWeight: 700, color: "var(--graphite)" }}>{tutorial.creator}</div>
        <p style={{ margin: 0, fontSize: 14, lineHeight: 1.4 }}>{tutorial.why}</p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 4 }}>
          <a href={tutorialUrl(tutorial.id)} target="_blank" rel="noopener noreferrer"
            style={{ display: "inline-flex", alignItems: "center", minHeight: 40, padding: "0 12px", fontSize: 14, fontWeight: 700, color: "var(--ink)", border: "var(--line) solid var(--ink)", borderRadius: "var(--wobble)", textDecoration: "none" }}>
            Open on YouTube
          </a>
          {onTogglePin ? (
            <button type="button" onClick={onTogglePin} disabled={pinBusy} aria-pressed={pinned}
              style={{ minHeight: 40, padding: "0 12px", font: "700 14px var(--font-body), sans-serif", color: pinned ? "var(--button-text)" : "var(--ink)", background: pinned ? "var(--button-bg)" : "transparent", border: "var(--line) solid var(--ink)", borderRadius: "var(--wobble-alt)", cursor: "pointer" }}>
              {pinned ? "Pinned" : "Pin"}
            </button>
          ) : null}
        </div>
      </div>
    </article>
  );
}
