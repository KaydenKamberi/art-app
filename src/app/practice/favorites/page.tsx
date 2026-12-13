import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { FAVORITE_COLUMNS, type FavoriteRow } from "@/lib/favorites";
import { UNSPLASH_HOME } from "@/lib/references";
import { removeFavorite } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Saved poses · Sketch Practice" };

export default async function FavoritesPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("reference_favorites")
    .select(FAVORITE_COLUMNS)
    .order("created_at", { ascending: false })
    .limit(500);
  const favorites = (data ?? []) as FavoriteRow[];

  return (
    <main style={{ maxWidth: 900, margin: "0 auto", padding: "28px 16px 48px" }}>
      <Link href="/practice/gesture" style={{ fontWeight: 700, color: "var(--graphite)" }}>← Gesture practice</Link>
      <h1 style={{ fontSize: 44, margin: "14px 0 4px" }}>Saved poses</h1>
      {!error ? (
        <p style={{ margin: "0 0 20px", color: "var(--graphite)", fontWeight: 700 }}>
          {favorites.length === 1 ? "1 pose" : `${favorites.length} poses`}
          {favorites.length ? " · pick “Saved poses” in gesture practice to draw from these" : ""}
        </p>
      ) : null}

      {error ? (
        <p role="alert" style={{ color: "var(--error)", fontWeight: 700 }}>Couldn&apos;t load your saved poses: {error.message}. Try reloading.</p>
      ) : favorites.length === 0 ? (
        <div style={{ padding: "32px 0", textAlign: "center", display: "grid", gap: 12, justifyItems: "center" }}>
          <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z" strokeDasharray="3 2" />
          </svg>
          <p style={{ fontFamily: "var(--font-hand), cursive", fontSize: 30, margin: 0 }}>No saved poses yet</p>
          <p style={{ color: "var(--graphite)", margin: 0, maxWidth: 340 }}>
            During gesture practice, tap <strong>Save pose</strong> on photos you&apos;d like to draw again.
          </p>
          <Link href="/practice/gesture" style={{ fontWeight: 800 }}>Start a session</Link>
        </div>
      ) : (
        <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 18 }}>
          {favorites.map((f) => (
            <li key={f.id} style={{ background: "var(--paper-raised)", border: "1.5px solid var(--rule)", padding: 8, display: "grid", gap: 6 }}>
              {/* eslint-disable-next-line @next/next/no-img-element -- Unsplash requires hotlinked image URLs */}
              <img src={f.thumb_url ?? f.image_url} alt="Saved reference pose" loading="lazy"
                style={{ width: "100%", aspectRatio: "3 / 4", objectFit: "cover", display: "block", background: "#2a2926" }} />
              <span style={{ fontSize: 12, color: "var(--graphite)" }}>
                Photo by{" "}
                <a href={f.photographer_url ?? UNSPLASH_HOME} target="_blank" rel="noopener noreferrer">{f.photographer_name ?? "Unknown"}</a>{" "}
                on <a href={UNSPLASH_HOME} target="_blank" rel="noopener noreferrer">Unsplash</a>
              </span>
              <form action={removeFavorite}>
                <input type="hidden" name="id" value={f.id} />
                <button type="submit" style={{ width: "100%", minHeight: 40, font: "700 14px var(--font-body), sans-serif", color: "var(--ink)", background: "transparent", border: "var(--line) solid var(--ink)", borderRadius: "var(--wobble-alt)", cursor: "pointer" }}>
                  Remove
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
