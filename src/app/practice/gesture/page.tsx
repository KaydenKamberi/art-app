import Link from "next/link";
import { GestureSession } from "./gesture-session";
import { POSE_COUNTS, POSE_SECONDS } from "@/lib/gesture-timer";
import { REFERENCE_CATEGORIES } from "@/lib/references";

export const metadata = { title: "Gesture practice · Sketch Practice" };

export default async function GesturePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; poses?: string; seconds?: string }>;
}) {
  // Presets from a daily prompt link, e.g. ?category=sitting&poses=5&seconds=60
  const q = await searchParams;
  const poses = Number(q.poses);
  const seconds = Number(q.seconds);
  const preset = {
    category: REFERENCE_CATEGORIES.some((c) => c.value === q.category) ? q.category : undefined,
    poses: (POSE_COUNTS as readonly number[]).includes(poses) ? poses : undefined,
    secondsPerPose: (POSE_SECONDS as readonly number[]).includes(seconds) ? seconds : undefined,
  };
  return (
    <main style={{ maxWidth: 1200, margin: "0 auto", padding: "24px 16px 40px" }}>
      <Link href="/" style={{ fontWeight: 700, color: "var(--graphite)" }}>← Home</Link>
      <h1 style={{ fontSize: 44, margin: "12px 0 18px" }}>Gesture practice</h1>
      <GestureSession preset={preset} />
    </main>
  );
}
