import Link from "next/link";

export default function NotFound() {
  return (
    <main style={{ maxWidth: 480, margin: "0 auto", padding: "48px 16px", display: "grid", gap: 14, textAlign: "center", justifyItems: "center" }}>
      <h1 style={{ fontSize: 44, margin: 0 }}>Blank page</h1>
      <p style={{ margin: 0, color: "var(--graphite)", fontSize: 17 }}>
        There&apos;s nothing here. Maybe that sketch was deleted, or the link is off.
      </p>
      <Link href="/" style={{ display: "inline-flex", alignItems: "center", minHeight: 50, padding: "0 20px", fontWeight: 800, color: "var(--button-text)", background: "var(--button-bg)", borderRadius: "var(--wobble)", textDecoration: "none" }}>
        Back home
      </Link>
    </main>
  );
}
