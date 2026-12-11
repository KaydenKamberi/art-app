import { createClient } from "@/lib/supabase/server";
import { TutorialList } from "./tutorial-list";
import { TikTokSection } from "./tiktok-section";
import { isTikTokRow, tiktokIdFromRow } from "@/lib/tiktok";

export const dynamic = "force-dynamic";
export const metadata = { title: "Tutorials · Sketch Practice" };

export default async function TutorialsPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("tutorial_favorites")
    .select("video_id, title, created_at")
    .order("created_at", { ascending: false });

  return (
    <main style={{ maxWidth: 1100, margin: "0 auto", padding: "28px 16px 48px" }}>
      <h1 style={{ fontSize: 44, margin: "14px 0 4px" }}>Tutorials</h1>
      <p style={{ margin: "0 0 24px", color: "var(--graphite)", maxWidth: 560 }}>
        A short, hand-picked list, plus any TikToks you add. Pin the ones you want to keep coming back to.
      </p>
      <div style={{ display: "grid", gap: 30 }}>
        <TikTokSection
          items={(data ?? [])
            .filter((r) => isTikTokRow(r.video_id as string))
            .map((r) => ({ id: tiktokIdFromRow(r.video_id as string), title: (r.title as string) || "TikTok tutorial" }))}
        />
        <TutorialList
          initialPinned={(data ?? []).map((r) => r.video_id as string).filter((v) => !isTikTokRow(v))}
          loadError={error ? error.message : null}
        />
      </div>
    </main>
  );
}
