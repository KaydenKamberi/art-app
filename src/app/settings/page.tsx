import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "../login/actions";
import { BackupPanel } from "./backup-panel";
import { cookies } from "next/headers";
import { MODE_COOKIE, parseMode, type Mode } from "@/lib/mode";
import { setMode } from "./mode-actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "More · Sketch Practice" };

export default async function SettingsPage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  const mode = parseMode((await cookies()).get(MODE_COOKIE)?.value);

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
          <Link key={l.href} href={l.href} style={{ display: "flex", alignItems: "center", minHeight: 52, padding: "0 14px", fontWeight: 800, textDecoration: "none", color: "var(--ink)", background: "var(--paper-raised)", border: "var(--line) solid var(--ink)", borderRadius: "var(--wobble-alt)" }}>
            {l.label}
          </Link>
        ))}
      </nav>
      <section aria-labelledby="mode-heading" style={{ display: "grid", gap: 10 }}>
        <h2 id="mode-heading" style={{ fontSize: 30, margin: 0 }}>Look</h2>
        <form action={setMode} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          {([
            { value: "cozy", label: "Cozy sketchbook", hint: "Cream paper, washi tape" },
            { value: "gross", label: "Gross mode", hint: "Gums, teeth, grime" },
          ] as { value: Mode; label: string; hint: string }[]).map((o) => (
            <button key={o.value} type="submit" name="mode" value={o.value} aria-pressed={mode === o.value}
              style={{ display: "grid", gap: 2, textAlign: "left", minHeight: 64, padding: "10px 14px", cursor: "pointer", font: "inherit", color: mode === o.value ? "var(--button-text)" : "var(--ink)", background: mode === o.value ? "var(--button-bg)" : "var(--paper-raised)", border: "3px solid var(--ink)", borderRadius: "var(--wobble-alt)" }}>
              <span style={{ fontWeight: 800, fontSize: 16 }}>{o.label}</span>
              <span style={{ fontSize: 13 }}>{mode === o.value ? "On" : o.hint}</span>
            </button>
          ))}
        </form>
        <p style={{ margin: 0, fontSize: 13, color: "var(--graphite)" }}>Saved on this device. Your streak and sketches are the same in both.</p>
      </section>
      <BackupPanel />
      <form action={signOut}>
        <button type="submit" style={{ width: "100%", minHeight: 50, font: "800 16px var(--font-body), sans-serif", color: "var(--ink)", background: "transparent", border: "var(--line) solid var(--ink)", borderRadius: "var(--wobble-alt)", cursor: "pointer" }}>
          Log out
        </button>
      </form>
    </main>
  );
}
