import Link from "next/link";
import { Flame } from "@/components/flame";
import { loadStreak } from "@/lib/streak-data";
import { addDays, nextTier } from "@/lib/streak";
import { GROSS_PROMPTS, PROMPTS, promptAction, promptForDay, promptHref } from "@/lib/prompts";
import { cookies } from "next/headers";
import { MODE_COOKIE, parseMode } from "@/lib/mode";

export const dynamic = "force-dynamic";

const card: React.CSSProperties = {
  background: "var(--paper-raised)",
  border: "var(--line) solid var(--ink)",
  boxShadow: "3px 4px 0 rgba(46,42,38,0.12)",
};

function weekdayLetter(isoDate: string) {
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", { weekday: "narrow", timeZone: "UTC" });
}

export default async function Home() {
  const data = await loadStreak();
  const today = data.today;
  const [y, m, d] = today.split("-").map(Number);
  const dateLabel = new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });
  const last7 = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
  const gross = parseMode((await cookies()).get(MODE_COOKIE)?.value) === "gross";
  const prompt = promptForDay(today, gross ? GROSS_PROMPTS : PROMPTS);

  return (
    <main style={{ maxWidth: 560, margin: "0 auto", padding: "28px 16px 40px", display: "grid", gap: 22 }}>
      <header>
        <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: "0.06em", textTransform: "uppercase", color: "var(--graphite)" }}>{dateLabel}</div>
        <h1 style={{ fontSize: 46, margin: "2px 0 0" }}>Sketch Practice</h1>
      </header>

      {data.ok ? (
        <Link href="/streak" style={{ ...card, display: "flex", gap: 16, alignItems: "center", padding: "16px 16px 14px", textDecoration: "none", color: "inherit", borderRadius: "var(--wobble)" }}>
          <Flame days={data.info.current} size={68} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: "var(--font-hand), cursive", fontWeight: 700, fontSize: 32, lineHeight: 1 }}>
              {data.info.current === 0 ? "No streak yet" : `${data.info.current} day streak`}
            </div>
            <div style={{ fontSize: 14, color: "var(--graphite)", marginTop: 4 }}>
              {data.info.current === 0
                ? "Add a sketch to light your flame"
                : data.info.atRisk
                  ? "Draw today to keep it going"
                  : (() => {
                      const n = nextTier(data.info.current);
                      return n ? `${n.from - data.info.current} more days to ${n.label.toLowerCase()}` : "Gold flame. Legendary.";
                    })()}
            </div>
            <div style={{ display: "flex", gap: 4, marginTop: 10 }} aria-label="Last 7 days">
              {last7.map((day) => {
                const drawn = data.days.has(day);
                return (
                  <span key={day} title={day} style={{
                    width: 24, height: 24, borderRadius: "50%", display: "grid", placeItems: "center", fontSize: 11, fontWeight: 800,
                    background: drawn ? "var(--flame-orange)" : "transparent", color: drawn ? "#2e2a26" : "var(--graphite)",
                    border: drawn ? "var(--line) solid var(--ink)" : "2px dashed var(--graphite)",
                  }}>{weekdayLetter(day)}</span>
                );
              })}
            </div>
          </div>
        </Link>
      ) : (
        <p role="alert" style={{ color: "var(--error)", fontWeight: 700, margin: 0 }}>Couldn&apos;t load your streak: {data.error}</p>
      )}

      <section aria-labelledby="prompt-title" style={{ position: "relative", marginTop: 6 }}>
        <div aria-hidden="true" className="tape" style={{ position: "absolute", top: -12, left: "50%", width: 92, height: 24, marginLeft: -46, background: "rgba(155,190,170,0.75)", transform: "rotate(-3deg)", zIndex: 1 }} />
        <div style={{ ...card, padding: "22px 18px 18px", transform: "rotate(-0.8deg)" }}>
          <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--graphite)" }}>
            {gross ? "Today\u2019s gross prompt" : "Today\u2019s prompt"}{data.ok && data.info.drewToday ? " · done for today" : ""}
          </div>
          <h2 id="prompt-title" style={{ fontSize: 32, margin: "6px 0 4px", lineHeight: 1.05 }}>{prompt.text}</h2>
          <p style={{ margin: "0 0 14px", fontSize: 14, color: "var(--graphite)" }}>{prompt.detail}</p>
          <Link href={promptHref(prompt)} className="gross-drip" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, minHeight: 50, fontWeight: 800, fontSize: 16, textDecoration: "none", color: "var(--button-text)", background: "var(--button-bg)", borderRadius: "var(--wobble)" }}>
            {promptAction(prompt)}
          </Link>
        </div>
      </section>

      <Link href="/journal/new" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, minHeight: 52, fontWeight: 800, fontSize: 16, textDecoration: "none", color: "var(--ink)", background: "var(--paper-raised)", border: "var(--line) solid var(--ink)", borderRadius: "var(--wobble-alt)" }}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
          <circle cx="12" cy="13" r="3.5" />
        </svg>
        {data.ok && data.info.drewToday ? "Add another sketch" : "Add today's sketch"}
      </Link>

      {gross ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 12 }}>
          <Link href="/practice/caricature" style={{ ...card, display: "grid", gap: 4, padding: 14, minHeight: 96, textDecoration: "none", color: "inherit", borderRadius: "var(--wobble-alt)", transform: "rotate(-1.5deg)" }}>
            <span style={{ fontFamily: "var(--font-hand), cursive", fontSize: 24, lineHeight: 1 }}>Caricature</span>
            <span style={{ fontSize: 13, color: "var(--graphite)" }}>Push it till it&apos;s wrong</span>
          </Link>
          <Link href="/practice/features" style={{ ...card, display: "grid", gap: 4, padding: 14, minHeight: 96, textDecoration: "none", color: "inherit", borderRadius: "var(--wobble)", transform: "rotate(1.2deg)" }}>
            <span style={{ fontFamily: "var(--font-hand), cursive", fontSize: 24, lineHeight: 1 }}>Feature studies</span>
            <span style={{ fontSize: 13, color: "var(--graphite)" }}>Teeth, bags, veins</span>
          </Link>
        </div>
      ) : null}

      <Link href="/practice/gesture" style={{ ...card, display: "flex", alignItems: "center", gap: 14, padding: 14, textDecoration: "none", color: "inherit", borderRadius: "var(--wobble-alt)" }}>
        <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="13" cy="4" r="2" /><path d="M12 7c-1 4-1 6 0 9M12 9l-5 3M12 9l5-2M12 16l-4 6M12 16l5 5" />
        </svg>
        <span style={{ display: "grid", gap: 2 }}>
          <span style={{ fontWeight: 800, fontSize: 16 }}>Gesture practice</span>
          <span style={{ fontSize: 13, color: "var(--graphite)" }}>Timed poses, 30 sec to 5 min each</span>
        </span>
      </Link>

      <Link href="/practice/portrait" style={{ ...card, display: "flex", alignItems: "center", gap: 14, padding: 14, textDecoration: "none", color: "inherit", borderRadius: "var(--wobble)" }}>
        <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <ellipse cx="12" cy="11" rx="6" ry="8" /><path d="M12 3c3 2 6 5 6 8s-2 6-6 8z" fill="currentColor" opacity="0.35" />
        </svg>
        <span style={{ display: "grid", gap: 2 }}>
          <span style={{ fontWeight: 800, fontSize: 16 }}>Portrait block-in</span>
          <span style={{ fontSize: 13, color: "var(--graphite)" }}>Outline, shadows, blend · ~30 min</span>
        </span>
      </Link>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 12 }}>
        <Link href="/journal" style={{ ...card, display: "grid", gap: 4, padding: 14, minHeight: 88, textDecoration: "none", color: "inherit", borderRadius: "var(--wobble-alt)" }}>
          <span style={{ fontWeight: 800, fontSize: 16 }}>My sketchbook</span>
          <span style={{ fontSize: 13, color: "var(--graphite)" }}>{data.ok ? `${data.info.totalDays} drawing days` : "Your journal"}</span>
        </Link>
        <Link href="/streak" style={{ ...card, display: "grid", gap: 4, padding: 14, minHeight: 88, textDecoration: "none", color: "inherit", borderRadius: "var(--wobble)" }}>
          <span style={{ fontWeight: 800, fontSize: 16 }}>Streak</span>
          <span style={{ fontSize: 13, color: "var(--graphite)" }}>{data.ok ? `Best: ${data.info.best} days` : "Calendar"}</span>
        </Link>
        <Link href="/tutorials" style={{ ...card, display: "grid", gap: 4, padding: 14, minHeight: 88, textDecoration: "none", color: "inherit", borderRadius: "var(--wobble)", gridColumn: "1 / -1" }}>
          <span style={{ fontWeight: 800, fontSize: 16 }}>Tutorials</span>
          <span style={{ fontSize: 13, color: "var(--graphite)" }}>Gesture, heads, and block-in shading</span>
        </Link>
      </div>

    </main>
  );
}
