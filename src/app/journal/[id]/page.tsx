import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SKETCH_BUCKET } from "@/lib/sketches";
import { formatDrawingDate, formatMinutes, practiceLabel } from "@/lib/journal";
import { DeleteButton } from "./delete-button";

export const dynamic = "force-dynamic";
export const metadata = { title: "Sketch · Sketch Practice" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function SketchPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();

  const supabase = await createClient();
  const { data: sketch, error } = await supabase
    .from("sketches")
    .select("id, storage_path, drawing_date, practice_type, tags, minutes_spent, note")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    return (
      <main style={{ maxWidth: 560, margin: "0 auto", padding: "28px 16px" }}>
        <Link href="/journal" style={{ fontWeight: 700, color: "var(--graphite)" }}>← Back to journal</Link>
        <p role="alert" style={{ color: "var(--error)", fontWeight: 700 }}>Couldn&apos;t load this sketch: {error.message}</p>
      </main>
    );
  }
  if (!sketch) notFound();

  let photoUrl: string | null = null;
  if (sketch.storage_path) {
    const { data } = await supabase.storage.from(SKETCH_BUCKET).createSignedUrl(sketch.storage_path, 60 * 60 * 24);
    photoUrl = data?.signedUrl ?? null;
  }
  const minutes = formatMinutes(sketch.minutes_spent);
  const tags: string[] = sketch.tags ?? [];

  return (
    <main style={{ maxWidth: 560, margin: "0 auto", padding: "28px 16px 48px" }}>
      <Link href="/journal" style={{ fontWeight: 700, color: "var(--graphite)" }}>← Back to journal</Link>
      <h1 style={{ fontSize: 40, margin: "14px 0 16px" }}>{formatDrawingDate(sketch.drawing_date, "long")}</h1>

      <div style={{ position: "relative", marginBottom: 22 }}>
        <div aria-hidden="true" style={{ position: "absolute", top: -10, left: "50%", width: 90, height: 22, marginLeft: -45, background: "rgba(155,190,170,0.8)", transform: "rotate(-3deg)", zIndex: 1 }} />
        <div style={{ background: "var(--paper-raised)", padding: 10, border: "1.5px solid var(--rule)", boxShadow: "3px 4px 0 rgba(46,42,38,0.12)" }}>
          {photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- signed private URL
            <img src={photoUrl} alt={`Sketch from ${formatDrawingDate(sketch.drawing_date, "long")}`} style={{ width: "100%", height: "auto", display: "block" }} />
          ) : (
            <div style={{ aspectRatio: "3 / 4", display: "grid", placeItems: "center", color: "var(--graphite)" }}>Photo unavailable</div>
          )}
        </div>
      </div>

      <dl style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "10px 16px", margin: "0 0 24px", fontSize: 16 }}>
        <dt style={{ fontWeight: 800 }}>Practice</dt>
        <dd style={{ margin: 0 }}>{practiceLabel(sketch.practice_type)}</dd>
        <dt style={{ fontWeight: 800 }}>Subjects</dt>
        <dd style={{ margin: 0 }}>{tags.length ? tags.join(", ") : <span style={{ color: "var(--graphite)" }}>None tagged</span>}</dd>
        <dt style={{ fontWeight: 800 }}>Time</dt>
        <dd style={{ margin: 0 }}>{minutes ?? <span style={{ color: "var(--graphite)" }}>Not logged</span>}</dd>
        {sketch.note ? (
          <>
            <dt style={{ fontWeight: 800 }}>Note</dt>
            <dd style={{ margin: 0, whiteSpace: "pre-wrap" }}>{sketch.note}</dd>
          </>
        ) : null}
      </dl>

      <div style={{ display: "grid", gap: 14 }}>
        <Link
          href={`/journal/${sketch.id}/edit`}
          style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: 52, fontWeight: 800, fontSize: 17, textDecoration: "none", color: "var(--button-text)", background: "var(--button-bg)", borderRadius: "var(--wobble)" }}
        >
          Edit details
        </Link>
        <DeleteButton id={sketch.id} />
      </div>
    </main>
  );
}
