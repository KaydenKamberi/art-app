import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PRACTICE_TYPES, type PracticeType } from "@/lib/journal";
import { EditForm } from "./edit-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit sketch · Sketch Practice" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function EditSketchPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();

  const supabase = await createClient();
  const { data: sketch, error } = await supabase
    .from("sketches")
    .select("id, drawing_date, practice_type, tags, minutes_spent, note")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    return (
      <main style={{ maxWidth: 560, margin: "0 auto", padding: "28px 16px" }}>
        <p role="alert" style={{ color: "var(--error)", fontWeight: 700 }}>Couldn&apos;t load this sketch: {error.message}</p>
      </main>
    );
  }
  if (!sketch) notFound();

  const practice = PRACTICE_TYPES.some((p) => p.value === sketch.practice_type)
    ? (sketch.practice_type as PracticeType)
    : "free";

  return (
    <main style={{ maxWidth: 560, margin: "0 auto", padding: "28px 16px 48px" }}>
      <Link href={`/journal/${sketch.id}`} style={{ fontWeight: 700, color: "var(--graphite)" }}>← Back to sketch</Link>
      <h1 style={{ fontSize: 44, margin: "14px 0 20px" }}>Edit details</h1>
      <EditForm
        id={sketch.id}
        initial={{
          drawing_date: sketch.drawing_date,
          practice_type: practice,
          tags: sketch.tags ?? [],
          minutes_spent: sketch.minutes_spent,
          note: sketch.note ?? "",
        }}
      />
    </main>
  );
}
