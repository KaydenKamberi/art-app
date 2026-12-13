import Link from "next/link";

export const metadata = { title: "Practice · Sketch Practice" };

const card: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: 16,
  padding: 16,
  minHeight: 88,
  textDecoration: "none",
  color: "inherit",
  background: "var(--paper-raised)",
  border: "var(--line) solid var(--ink)",
  boxShadow: "3px 4px 0 rgba(46,42,38,0.12)",
};

const OPTIONS = [
  { href: "/practice/gesture", title: "Gesture practice", text: "Timed poses from real photos, 30 sec to 5 min each",
    icon: <><circle cx="13" cy="4" r="2" /><path d="M12 7c-1 4-1 6 0 9M12 9l-5 3M12 9l5-2M12 16l-4 6M12 16l5 5" /></> },
  { href: "/practice/portrait", title: "Portrait block-in", text: "Outline, heavy shadows, complex shadows, blend",
    icon: <><ellipse cx="12" cy="11" rx="6" ry="8" /><path d="M12 3c3 2 6 5 6 8s-2 6-6 8z" fill="currentColor" opacity="0.35" /></> },
  { href: "/practice/caricature", title: "Caricature practice", text: "Push 1–2 features till it looks wrong",
    icon: <><path d="M12 3c5 0 7 4 7 8 0 5-3 9-7 9s-7-4-7-9c0-4 2-8 7-8z" /><path d="M11 9c1 3 4 5 1 6" /><path d="M8 16c2 2 6 2 8 0" /></> },
  { href: "/practice/features", title: "Feature studies", text: "Teeth, eye bags, wrinkles, noses, necks",
    icon: <><path d="M3 12c4-5 14-5 18 0-4 5-14 5-18 0z" /><circle cx="12" cy="12" r="2.5" /><path d="M6 16c3 3 9 3 12 0" /></> },
  { href: "/practice/favorites", title: "Saved poses", text: "Photos you saved during gesture practice",
    icon: <path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z" /> },
  { href: "/tutorials", title: "Tutorials", text: "Gesture, heads, and block-in shading videos",
    icon: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M10 9l5 3-5 3z" fill="currentColor" /></> },
];

export default function PracticePage() {
  return (
    <main style={{ maxWidth: 640, margin: "0 auto", padding: "28px 16px 40px", display: "grid", gap: 16 }}>
      <h1 style={{ fontSize: 46, margin: "0 0 4px" }}>Practice</h1>
      {OPTIONS.map((o, i) => (
        <Link key={o.href} href={o.href} style={{ ...card, borderRadius: i % 2 ? "var(--wobble)" : "var(--wobble-alt)" }}>
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: "none" }}>
            {o.icon}
          </svg>
          <span style={{ display: "grid", gap: 2 }}>
            <span style={{ fontWeight: 800, fontSize: 17 }}>{o.title}</span>
            <span style={{ fontSize: 14, color: "var(--graphite)" }}>{o.text}</span>
          </span>
        </Link>
      ))}
    </main>
  );
}
