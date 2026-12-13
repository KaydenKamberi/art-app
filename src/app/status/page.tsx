import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

type Check = { label: string; ok: boolean; detail: string };

async function runChecks(): Promise<Check[]> {
  const env = getSupabaseEnv();
  const checks: Check[] = [
    {
      label: "Supabase keys in Vercel",
      ok: Boolean(env),
      detail: env
        ? "Found the project URL and publishable key."
        : "Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in Vercel, then redeploy.",
    },
  ];
  if (!env) return checks;

  try {
    const supabase = await createClient();
    // With Row Level Security on and nobody logged in, this returns 0 rows
    // when the table exists, or an error when it doesn't.
    const { error } = await supabase
      .from("sketches")
      .select("id", { count: "exact", head: true });

    // "permission denied" (42501) for a logged-out visitor means the table exists and is locked, as intended.
    if (!error || error.code === "42501") {
      checks.push({
        label: "Sketches table",
        ok: true,
        detail: "Connected. The table exists and is locked behind Row Level Security.",
      });
    } else if (error.code === "42P01" || error.code === "PGRST205") {
      checks.push({
        label: "Sketches table",
        ok: false,
        detail: "Connected to Supabase, but the table isn't there yet. Run supabase/migrations/0001_sketches.sql in the SQL Editor.",
      });
    } else {
      checks.push({
        label: "Sketches table",
        ok: false,
        detail: `Supabase answered with an error: ${error.message}`,
      });
    }
  } catch (e) {
    checks.push({
      label: "Reaching Supabase",
      ok: false,
      detail: e instanceof Error ? e.message : "Couldn't reach Supabase.",
    });
  }

  return checks;
}

export default async function StatusPage() {
  const checks = await runChecks();
  const allOk = checks.every((c) => c.ok);

  return (
    <main style={{ maxWidth: 560, margin: "0 auto", padding: "40px 16px" }}>
      <h1 style={{ fontSize: 48, margin: "0 0 8px" }}>
        {allOk ? "All connected" : "Almost there"}
      </h1>
      <p style={{ margin: "0 0 24px", color: "var(--graphite)" }}>
        Checkpoint 2 connection check.
      </p>
      <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 14 }}>
        {checks.map((c) => (
          <li
            key={c.label}
            style={{
              padding: "14px 16px",
              background: "var(--paper-raised)",
              border: "var(--line) solid var(--ink)",
              borderRadius: "var(--wobble)",
            }}
          >
            <div style={{ fontWeight: 800, display: "flex", gap: 8, alignItems: "center" }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {c.ok ? <path d="M5 12l5 5 9-10" /> : <path d="M6 6l12 12M18 6L6 18" />}
              </svg>
              {c.label}: {c.ok ? "OK" : "Needs attention"}
            </div>
            <div style={{ marginTop: 4, fontSize: 15, color: "var(--graphite)" }}>{c.detail}</div>
          </li>
        ))}
      </ul>
    </main>
  );
}
