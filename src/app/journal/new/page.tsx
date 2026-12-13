import Link from "next/link";
import { UploadForm } from "./upload-form";
import { PRACTICE_TYPES, SUBJECT_TAGS, type PracticeType } from "@/lib/journal";

export const metadata = { title: "Add a sketch · Sketch Practice" };

export default async function NewSketchPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; minutes?: string; tag?: string }>;
}) {
  const { type, minutes, tag } = await searchParams;
  const preset = {
    practice_type: PRACTICE_TYPES.some((p) => p.value === type) ? (type as PracticeType) : undefined,
    minutes_spent: Number.isInteger(Number(minutes)) && Number(minutes) > 0 && Number(minutes) <= 1440 ? Number(minutes) : undefined,
    tags: tag && (SUBJECT_TAGS as readonly string[]).includes(tag) ? [tag] : undefined,
  };
  return (
    <main style={{ maxWidth: 480, margin: "0 auto", padding: "28px 16px 40px" }}>
      <Link href="/journal" style={{ fontWeight: 700, color: "var(--graphite)" }}>
        ← Back to journal
      </Link>
      <h1 style={{ fontSize: 44, margin: "14px 0 6px" }}>Add a sketch</h1>
      <p style={{ margin: "0 0 24px", color: "var(--graphite)" }}>
        Snap your drawing flat, in good light. It keeps the flame lit.
      </p>
      <UploadForm preset={preset} />
    </main>
  );
}
