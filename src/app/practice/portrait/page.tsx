import Link from "next/link";
import { PortraitSession } from "./portrait-session";

export const metadata = { title: "Portrait practice · Sketch Practice" };

export default function PortraitPage() {
  return (
    <main style={{ maxWidth: 1200, margin: "0 auto", padding: "24px 16px 40px" }}>
      <Link href="/" style={{ fontWeight: 700, color: "var(--graphite)" }}>← Home</Link>
      <h1 style={{ fontSize: 44, margin: "12px 0 18px" }}>Portrait block-in</h1>
      <PortraitSession />
    </main>
  );
}
