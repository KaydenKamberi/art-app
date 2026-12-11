import Link from "next/link";
import { GestureSession } from "./gesture-session";

export const metadata = { title: "Gesture practice · Sketch Practice" };

export default function GesturePage() {
  return (
    <main style={{ maxWidth: 1200, margin: "0 auto", padding: "24px 16px 40px" }}>
      <Link href="/" style={{ fontWeight: 700, color: "var(--graphite)" }}>← Home</Link>
      <h1 style={{ fontSize: 44, margin: "12px 0 18px" }}>Gesture practice</h1>
      <GestureSession />
    </main>
  );
}
