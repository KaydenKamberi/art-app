import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { TutorialList } from "./tutorial-list";

export const dynamic = "force-dynamic";
export const metadata = { title: "Tutorials · Sketch Practice" };

export default async function TutorialsPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("tutorial_favorites")
    .select("video_id, created_at")
    .order("created_at", { ascending: false });

  return (
    <main style={{ maxWidth: 1100, margin: "0 auto", padding: "28px 16px 48px" }}>
      <Link href="/" style={{ fontWeight: 700, color: "var(--graphite)" }}>← Home</Link>
      <h1 style={{ fontSize: 44, margin: "14px 0 4px" }}>Tutorials</h1>
      <p style={{ margin: "0 0 24px", color: "var(--graphite)", maxWidth: 560 }}>
        A short, hand-picked list. Pin the ones you want to keep coming back to.
      </p>
      <TutorialList initialPinned={(data ?? []).map((r) => r.video_id as string)} loadError={error ? error.message : null} />
    </main>
  );
}
