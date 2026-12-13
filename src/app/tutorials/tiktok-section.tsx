"use client";

import { useActionState, useState } from "react";
import { addTikTok, removeTikTok, type AddTikTokResult } from "./actions";
import { tiktokPageUrl, tiktokPlayerUrl } from "@/lib/tiktok";

export type TikTokItem = { id: string; title: string };

function TikTokCard({ item }: { item: TikTokItem }) {
  const [playing, setPlaying] = useState(false);
  return (
    <article style={{ background: "var(--paper-raised)", border: "var(--line) solid var(--ink)", borderRadius: "var(--wobble-alt)", overflow: "hidden", display: "grid" }}>
      <div style={{ position: "relative", aspectRatio: "9 / 16", maxHeight: "70vh", background: "#1e1d1b" }}>
        {playing ? (
          <iframe
            src={tiktokPlayerUrl(item.id)}
            title={item.title}
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
            allowFullScreen
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0 }}
          />
        ) : (
          <button type="button" onClick={() => setPlaying(true)} aria-label={`Play ${item.title}`}
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0, cursor: "pointer", color: "#ede6d8", display: "grid", placeItems: "center", alignContent: "center", gap: 12, padding: 16,
              background: "repeating-linear-gradient(135deg, #262522 0 14px, #2a2926 14px 28px)" }}>
            <span aria-hidden="true" style={{ width: 64, height: 64, borderRadius: "50%", background: "rgba(30,29,27,0.85)", border: "2px solid #ede6d8", display: "grid", placeItems: "center" }}>
              <svg width="26" height="26" viewBox="0 0 24 24" fill="#ede6d8"><path d="M8 5l11 7-11 7z" /></svg>
            </span>
            <span style={{ fontFamily: "var(--font-hand), cursive", fontSize: 24 }}>TikTok</span>
          </button>
        )}
      </div>
      <div style={{ padding: "12px 14px 14px", display: "grid", gap: 8 }}>
        <h3 style={{ fontFamily: "var(--font-body), sans-serif", fontSize: 16, fontWeight: 800, lineHeight: 1.3, margin: 0 }}>{item.title}</h3>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <a href={tiktokPageUrl(item.id)} target="_blank" rel="noopener noreferrer"
            style={{ display: "inline-flex", alignItems: "center", minHeight: 40, padding: "0 12px", fontSize: 14, fontWeight: 700, color: "var(--ink)", border: "var(--line) solid var(--ink)", borderRadius: "var(--wobble)", textDecoration: "none" }}>
            Open on TikTok
          </a>
          <form action={removeTikTok}>
            <input type="hidden" name="id" value={item.id} />
            <button type="submit" style={{ minHeight: 40, padding: "0 12px", font: "700 14px var(--font-body), sans-serif", color: "var(--graphite)", background: "transparent", border: 0, textDecoration: "underline", cursor: "pointer" }}>
              Remove
            </button>
          </form>
        </div>
      </div>
    </article>
  );
}

const initial: AddTikTokResult = { error: null };

export function TikTokSection({ items }: { items: TikTokItem[] }) {
  const [state, action, pending] = useActionState(addTikTok, initial);

  return (
    <section aria-labelledby="tiktok-title" style={{ display: "grid", gap: 14 }}>
      <h2 id="tiktok-title" style={{ fontSize: 30, margin: 0 }}>My TikToks</h2>
      <form action={action} style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <label style={{ flex: "1 1 260px", display: "grid", gap: 6 }}>
          <span style={{ fontWeight: 700, fontSize: 14 }}>Add a TikTok tutorial: paste its link (Share → Copy link)</span>
          <input name="link" type="url" inputMode="url" required placeholder="https://www.tiktok.com/t/…" key={state.added ?? "form"}
            style={{ minHeight: 48, padding: "0 12px", font: "600 16px var(--font-body), sans-serif", color: "var(--ink)", background: "var(--paper-raised)", border: "var(--line) solid var(--ink)", borderRadius: "var(--wobble-alt)" }} />
        </label>
        <button type="submit" disabled={pending}
          style={{ alignSelf: "end", minHeight: 48, padding: "0 18px", font: "800 16px var(--font-body), sans-serif", color: "var(--button-text)", background: "var(--button-bg)", border: 0, borderRadius: "var(--wobble)", cursor: pending ? "wait" : "pointer", opacity: pending ? 0.7 : 1 }}>
          {pending ? "Adding…" : "Add"}
        </button>
      </form>
      {state.error ? <p role="alert" style={{ margin: 0, color: "var(--error)", fontWeight: 700 }}>{state.error}</p> : null}
      {state.added ? <p role="status" style={{ margin: 0, fontWeight: 700 }}>Added: {state.added}</p> : null}
      {items.length ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 18 }}>
          {items.map((t) => <TikTokCard key={t.id} item={t} />)}
        </div>
      ) : (
        <p style={{ margin: 0, color: "var(--graphite)" }}>No TikToks yet. Found a good one? Paste the link above.</p>
      )}
    </section>
  );
}
