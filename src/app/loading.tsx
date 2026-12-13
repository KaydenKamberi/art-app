import { GrossMouth, ModeSwap } from "@/components/mode-swap";

// Shown while a page loads: a flame being sketched.
export default function Loading() {
  return (
    <main role="status" aria-live="polite" style={{ minHeight: "60vh", display: "grid", placeItems: "center", gap: 10, padding: 24 }}>
      <div style={{ display: "grid", justifyItems: "center", gap: 10 }}>
        <span className="cozy-only"><svg className="loading-flame" width="56" height="67" viewBox="0 0 64 76" aria-hidden="true">
          <path d="M32 3c3 11 20 18 20 40a20 20 0 0 1-40 0c0-11 6-18 10-25 1.5 7 5 11 10 11-3-10-3-17 0-26z"
            fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" pathLength="1" />
        </svg></span>
        <span className="gross-only"><GrossMouth size={72} /></span>
        <span style={{ fontFamily: "var(--font-hand), cursive", fontSize: 26 }}><ModeSwap cozy="Sharpening pencils…" gross="Flossing…" /></span>
      </div>
    </main>
  );
}
