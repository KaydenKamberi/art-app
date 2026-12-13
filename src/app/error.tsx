"use client";

import Link from "next/link";
import { ModeSwap } from "@/components/mode-swap";

// Catches unexpected errors on any page so you get a way forward instead of a blank screen.
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main style={{ maxWidth: 480, margin: "0 auto", padding: "48px 16px", display: "grid", gap: 14, textAlign: "center", justifyItems: "center" }}>
      <h1 style={{ fontSize: 44, margin: 0 }}><ModeSwap cozy="Smudged it" gross="Ew, it broke" /></h1>
      <p style={{ margin: 0, color: "var(--graphite)", fontSize: 17 }}>
        Something went wrong loading this page. Your sketches are safe. Try again, or head home.
      </p>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
        <button type="button" onClick={reset}
          style={{ minHeight: 50, padding: "0 20px", font: "800 16px var(--font-body), sans-serif", color: "var(--button-text)", background: "var(--button-bg)", border: 0, borderRadius: "var(--wobble)", cursor: "pointer" }}>
          Try again
        </button>
        <Link href="/" style={{ display: "inline-flex", alignItems: "center", minHeight: 50, padding: "0 20px", fontWeight: 800, color: "var(--ink)", border: "var(--line) solid var(--ink)", borderRadius: "var(--wobble-alt)", textDecoration: "none" }}>
          Home
        </Link>
      </div>
    </main>
  );
}
