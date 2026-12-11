import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "../login/actions";
import { BackupPanel } from "./backup-panel";

export const dynamic = "force-dynamic";
export const metadata = { title: "Settings · Sketch Practice" };

export default async function SettingsPage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();

  return (
    <main style={{ maxWidth: 640, margin: "0 auto", padding: "28px 16px 48px", display: "grid", gap: 20 }}>
      <div>
        <Link href="/" style={{ fontWeight: 700, color: "var(--graphite)" }}>← Home</Link>
        <h1 style={{ fontSize: 44, margin: "14px 0 4px" }}>Settings</h1>
        <p style={{ margin: 0, color: "var(--graphite)" }}>Logged in as {data.user?.email ?? "you"}.</p>
      </div>
      <BackupPanel />
      <form action={signOut}>
        <button type="submit" style={{ width: "100%", minHeight: 50, font: "800 16px var(--font-body), sans-serif", color: "var(--ink)", background: "transparent", border: "2px solid var(--ink)", borderRadius: "var(--wobble-alt)", cursor: "pointer" }}>
          Log out
        </button>
      </form>
    </main>
  );
}
