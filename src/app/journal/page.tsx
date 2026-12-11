import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { SKETCH_BUCKET } from "@/lib/sketches";

export const dynamic = "force-dynamic";
export const metadata = { title: "Journal · Sketch Practice" };

type SketchRow = {
  id: string;
  storage_path: string | null;
  thumbnail_path: string | null;
  drawing_date: string;
};

function formatDate(isoDate: string) {
  // drawing_date is a plain date (YYYY-MM-DD); format it without shifting time zones.
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export default async function JournalPage({
  searchParams,
}: {
  searchParams: Promise<{ deleted?: string }>;
}) {
  const { deleted } = await searchParams;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("sketches")
    .select("id, storage_path, thumbnail_path, drawing_date")
    .order("drawing_date", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(30);

  const sketches = (data ?? []) as SketchRow[];

  // Private bucket: create expiring links so only you can see the photos.
  // 24 hours, so a journal left open on the home screen keeps working.
  const paths = sketches
    .map((s) => s.thumbnail_path ?? s.storage_path)
    .filter((p): p is string => Boolean(p));
  const urlByPath = new Map<string, string>();
  if (paths.length) {
    const { data: signed } = await supabase.storage
      .from(SKETCH_BUCKET)
      .createSignedUrls(paths, 60 * 60 * 24);
    signed?.forEach((s) => {
      if (s.path && s.signedUrl) urlByPath.set(s.path, s.signedUrl);
    });
  }

  return (
    <main style={{ maxWidth: 560, margin: "0 auto", padding: "28px 16px 40px" }}>
      <Link href="/" style={{ fontWeight: 700, color: "var(--graphite)" }}>
        ← Home
      </Link>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, margin: "14px 0 20px" }}>
        <h1 style={{ fontSize: 44, margin: 0 }}>My sketchbook</h1>
        <Link
          href="/journal/new"
          style={{
            display: "inline-flex",
            alignItems: "center",
            height: 44,
            padding: "0 16px",
            fontWeight: 800,
            textDecoration: "none",
            color: "var(--button-text)",
            background: "var(--button-bg)",
            borderRadius: "var(--wobble)",
            whiteSpace: "nowrap",
          }}
        >
          Add a sketch
        </Link>
      </div>

      {deleted ? (
        <p role="status" style={{ margin: "0 0 16px", fontWeight: 700, color: "var(--graphite)" }}>Sketch deleted.</p>
      ) : null}
      {error ? (
        <p role="alert" style={{ color: "var(--error)", fontWeight: 700 }}>
          Couldn&apos;t load your sketches: {error.message}
        </p>
      ) : sketches.length === 0 ? (
        <p style={{ color: "var(--graphite)", fontSize: 17 }}>
          No sketches yet. Draw something, then tap <strong>Add a sketch</strong> to start your streak.
        </p>
      ) : (
        <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 18 }}>
          {sketches.map((s) => {
            const path = s.thumbnail_path ?? s.storage_path;
            const src = path ? urlByPath.get(path) : undefined;
            return (
              <li key={s.id} style={{ background: "var(--paper-raised)", border: "1.5px solid var(--rule)", padding: 8 }}>
                <Link href={`/journal/${s.id}`} style={{ display: "block", textDecoration: "none", color: "inherit" }}>
                {src ? (
                  // eslint-disable-next-line @next/next/no-img-element -- signed private URLs
                  <img src={src} alt={`Sketch from ${formatDate(s.drawing_date)}`} style={{ width: "100%", aspectRatio: "3 / 4", objectFit: "cover", display: "block" }} />
                ) : (
                  <div style={{ aspectRatio: "3 / 4", display: "grid", placeItems: "center", color: "var(--graphite)" }}>
                    Photo unavailable
                  </div>
                )}
                <div style={{ fontFamily: "var(--font-hand), cursive", fontSize: 20, paddingTop: 4 }}>
                  {formatDate(s.drawing_date)}
                </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
