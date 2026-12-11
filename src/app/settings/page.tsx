import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "../login/actions";
import { BackupPanel } from "./backup-panel";

export const dynamic = "force-dynamic";
export const metadata = { title: "More · Sketch Practice" };

export default async function SettingsPage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();

  return (
    <main style={{ maxWidth: 640, margin: "0 auto", padding: "28px 16px 48px", display: "grid", gap: 20 }}>
      <div>
          <h1 style={{ fontSize: 44, margin: "14px 0 4px" }}>More</h1>
        <p style={{ margin: 0, color: "var(--graphite)" }}>Logged in as {data.user?.email ?? "you"}.</p>
      </div>
      <nav aria-label="More" style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 12 }}>
        {[
          { href: "/tutorials", label: "Tutorials" },
          { href: "/practice/favorites", label: "Saved poses" },
          { href: "/streak", label: "Streak calendar" },
          { href: "/status", label: "Connection check" },
        ].map((l) => (
          <Link key={l.href} href={l.href} style={{ display: "flex", alignItems: "center", minHeight: 52, padding: "0 14px", fontWeight: 800, textDecoration: "none", color: "var(--ink)", background: "var(--paper-raised)", border: "2px solid var(--ink)", borderRadius: "var(--wobble-alt)" }}>
            {l.label}
          </Link>
        ))}
      </nav>
      <BackupPanel />
      <form action={signOut}>
        <button type="submit" style={{ width: "100%", minHeight: 50, font: "800 16px var(--font-body), sans-serif", color: "var(--ink)", background: "transparent", border: "2px solid var(--ink)", borderRadius: "var(--wobble-alt)", cursor: "pointer" }}>
          Log out
        </button>
      </form>
    </main>
  );
}
