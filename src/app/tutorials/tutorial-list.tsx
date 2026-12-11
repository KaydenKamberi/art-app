"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { TUTORIALS, TUTORIAL_CATEGORIES, type Tutorial } from "@/lib/tutorials";
import { VideoCard } from "@/components/video-card";

const grid: React.CSSProperties = { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 18 };

export function TutorialList({ initialPinned, loadError }: { initialPinned: string[]; loadError: string | null }) {
  const [pinned, setPinned] = useState<string[]>(initialPinned);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(loadError ? "Couldn't load your pinned videos." : null);

  async function toggle(t: Tutorial) {
    if (busy) return;
    setBusy(t.id);
    setError(null);
    try {
      const supabase = createClient();
      if (pinned.includes(t.id)) {
        const { error: e } = await supabase.from("tutorial_favorites").delete().eq("video_id", t.id);
        if (e) throw e;
        setPinned((p) => p.filter((id) => id !== t.id));
      } else {
        const { error: e } = await supabase.from("tutorial_favorites").insert({ video_id: t.id, title: t.title, category: t.category });
        if (e && e.code !== "23505") throw e; // 23505 = already pinned
        setPinned((p) => [t.id, ...p]);
      }
    } catch {
      setError("Couldn't update your pins. Try again.");
    } finally {
      setBusy(null);
    }
  }

  const pinnedTutorials = pinned.map((id) => TUTORIALS.find((t) => t.id === id)).filter((t): t is Tutorial => Boolean(t));
  const card = (t: Tutorial) => (
    <VideoCard key={t.id} tutorial={t} pinned={pinned.includes(t.id)} pinBusy={busy === t.id} onTogglePin={() => toggle(t)} />
  );

  return (
    <div style={{ display: "grid", gap: 30 }}>
      {error ? <p role="alert" style={{ margin: 0, color: "var(--error)", fontWeight: 700 }}>{error}</p> : null}
      {pinnedTutorials.length ? (
        <section aria-labelledby="pinned-title">
          <h2 id="pinned-title" style={{ fontSize: 30, margin: "0 0 12px" }}>Pinned</h2>
          <div style={grid}>{pinnedTutorials.map(card)}</div>
        </section>
      ) : null}
      {TUTORIAL_CATEGORIES.map((c) => (
        <section key={c.value} aria-labelledby={`cat-${c.value}`}>
          <h2 id={`cat-${c.value}`} style={{ fontSize: 30, margin: "0 0 12px" }}>{c.label}</h2>
          <div style={grid}>{TUTORIALS.filter((t) => t.category === c.value && !pinned.includes(t.id)).map(card)}</div>
        </section>
      ))}
    </div>
  );
}
