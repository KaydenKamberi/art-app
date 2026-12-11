import Link from "next/link";
import { Flame } from "@/components/flame";
import { loadStreak } from "@/lib/streak-data";
import { FLAME_TIERS, isMilestone, milestoneMessage, nextTier } from "@/lib/streak";

export const dynamic = "force-dynamic";
export const metadata = { title: "Streak · Sketch Practice" };

const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"];

function monthInfo(month: string) {
  const [y, m] = month.split("-").map(Number);
  const first = new Date(Date.UTC(y, m - 1, 1));
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const lead = (first.getUTCDay() + 6) % 7; // Monday-first
  const label = first.toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
  const prev = new Date(Date.UTC(y, m - 2, 1)).toISOString().slice(0, 7);
  const next = new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 7);
  return { y, m, daysInMonth, lead, label, prev, next };
}

// Pencil shavings that burst out on milestones (decorative).
function Shavings() {
  const pieces = Array.from({ length: 14 }, (_, i) => {
    const angle = (i / 14) * Math.PI * 2;
    const dist = 110 + (i % 3) * 40;
    return {
      dx: `${Math.round(Math.cos(angle) * dist)}px`,
      dy: `${Math.round(Math.sin(angle) * dist - 30)}px`,
      rot: `${(i % 2 ? 1 : -1) * (180 + i * 25)}deg`,
      delay: `${(i % 4) * 60}ms`,
      color: ["#c9a36b", "#d9b47c", "#8f8a80", "#e0482f"][i % 4],
    };
  });
  return (
    <div aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {pieces.map((p, i) => (
        <svg key={i} className="shaving" width="22" height="14" viewBox="0 0 22 14"
          style={{ ["--dx" as string]: p.dx, ["--dy" as string]: p.dy, ["--rot" as string]: p.rot, ["--delay" as string]: p.delay }}>
          <path d="M2 10c4-8 14-10 18-4-5-1-9 1-12 6z" fill={p.color} stroke="#2e2a26" strokeWidth="0.8" />
        </svg>
      ))}
    </div>
  );
}

export default async function StreakPage({ searchParams }: { searchParams: Promise<{ from?: string; month?: string }> }) {
  const { from, month: monthParam } = await searchParams;
  const data = await loadStreak();

  if (!data.ok) {
    return (
      <main style={{ maxWidth: 560, margin: "0 auto", padding: "28px 16px" }}>
        <Link href="/" style={{ fontWeight: 700, color: "var(--graphite)" }}>← Home</Link>
        <p role="alert" style={{ color: "var(--error)", fontWeight: 700 }}>Couldn&apos;t load your streak: {data.error}. Try reloading.</p>
      </main>
    );
  }

  const { info, days, today, todayCount } = data;
  const thisMonth = today.slice(0, 7);
  const month = monthParam && /^\d{4}-\d{2}$/.test(monthParam) && monthParam <= thisMonth ? monthParam : thisMonth;
  const cal = monthInfo(month);
  const next = nextTier(info.current);

  const justSaved = from === "save" && info.drewToday && todayCount === 1;
  const milestone = justSaved && isMilestone(info.current);

  let status: string;
  if (info.current === 0) status = "Add a sketch today to light your flame.";
  else if (info.atRisk) status = `Draw today to keep your ${info.current}-day streak alive.`;
  else status = "Today's sketch is in the book.";

  const cells: (string | null)[] = [
    ...Array.from({ length: cal.lead }, () => null),
    ...Array.from({ length: cal.daysInMonth }, (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`),
  ];
  const drawnThisMonth = cells.filter((d) => d && days.has(d)).length;

  return (
    <main style={{ maxWidth: 560, margin: "0 auto", padding: "28px 16px 48px" }}>
      <Link href="/" style={{ fontWeight: 700, color: "var(--graphite)" }}>← Home</Link>

      {justSaved ? (
        <p role="status" style={{ margin: "16px 0 0", textAlign: "center", fontWeight: 800, color: "var(--graphite)" }}>
          {milestone ? "Milestone!" : info.current === 1 ? "Flame lit!" : "+1 day"}
        </p>
      ) : null}

      <section style={{ position: "relative", textAlign: "center", padding: "20px 0 8px" }}>
        {milestone ? <Shavings /> : null}
        <div style={{ display: "flex", justifyContent: "center" }}>
          <Flame days={info.current} size={milestone ? 150 : 120} animate={justSaved} />
        </div>
        <div style={{ fontFamily: "var(--font-hand), cursive", fontWeight: 700, fontSize: milestone ? 96 : 80, lineHeight: 0.9, marginTop: 6 }}>
          {info.current}
        </div>
        <h1 style={{ fontSize: 36, margin: "4px 0 0" }}>day streak</h1>
        {milestone ? (
          <p style={{ fontSize: 18, fontWeight: 700, margin: "12px auto 0", maxWidth: 320 }}>{milestoneMessage(info.current)}</p>
        ) : null}
        <p style={{ margin: "12px 0 0", color: "var(--graphite)", fontSize: 16 }}>{status}</p>
        {next && info.current > 0 ? (
          <p style={{ margin: "6px 0 0", color: "var(--graphite)", fontSize: 15 }}>
            {next.from - info.current} more {next.from - info.current === 1 ? "day" : "days"} to a {next.label.toLowerCase()} flame
          </p>
        ) : null}
      </section>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 12, margin: "18px 0 26px" }}>
        {[
          { label: "Best streak", value: info.best },
          { label: "Days drawn", value: info.totalDays },
        ].map((s) => (
          <div key={s.label} style={{ padding: "12px 14px", background: "var(--paper-raised)", border: "2px solid var(--ink)", borderRadius: "var(--wobble)" }}>
            <div style={{ fontSize: 13, fontWeight: 800, color: "var(--graphite)", textTransform: "uppercase", letterSpacing: "0.06em" }}>{s.label}</div>
            <div style={{ fontFamily: "var(--font-hand), cursive", fontWeight: 700, fontSize: 38, lineHeight: 1 }}>{s.value}</div>
          </div>
        ))}
      </div>

      <section aria-labelledby="cal-title" style={{ marginBottom: 28 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
          <Link href={`/streak?month=${cal.prev}`} scroll={false} aria-label="Previous month"
            style={{ display: "grid", placeItems: "center", width: 44, height: 44, fontSize: 22, fontWeight: 800, textDecoration: "none", color: "var(--ink)" }}>‹</Link>
          <h2 id="cal-title" style={{ fontSize: 30, margin: 0 }}>{cal.label}</h2>
          {month < thisMonth ? (
            <Link href={`/streak?month=${cal.next}`} scroll={false} aria-label="Next month"
              style={{ display: "grid", placeItems: "center", width: 44, height: 44, fontSize: 22, fontWeight: 800, textDecoration: "none", color: "var(--ink)" }}>›</Link>
          ) : <span style={{ width: 44 }} />}
        </div>
        <div role="grid" aria-label={`${cal.label}: ${drawnThisMonth} drawing days`} style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", gap: 6 }}>
          {WEEKDAYS.map((w, i) => (
            <div key={`h${i}`} aria-hidden="true" style={{ textAlign: "center", fontSize: 12, fontWeight: 800, color: "var(--graphite)" }}>{w}</div>
          ))}
          {cells.map((d, i) => {
            if (!d) return <div key={`e${i}`} />;
            const drawn = days.has(d);
            const isToday = d === today;
            const future = d > today;
            return (
              <div
                key={d}
                role="gridcell"
                aria-label={`${d}${drawn ? ", drew" : ""}${isToday ? ", today" : ""}`}
                style={{
                  aspectRatio: "1",
                  display: "grid",
                  placeItems: "center",
                  fontSize: 14,
                  fontWeight: 800,
                  borderRadius: "50%",
                  color: drawn ? "#2e2a26" : future ? "var(--rule)" : "var(--graphite)",
                  background: drawn ? "var(--flame-orange)" : "transparent",
                  border: isToday ? "2px solid var(--ink)" : drawn ? "2px solid var(--ink)" : "2px dashed transparent",
                }}
              >
                {Number(d.slice(8))}
              </div>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="levels-title" style={{ padding: "14px", background: "var(--paper-raised)", border: "2px solid var(--ink)", borderRadius: "var(--wobble-alt)", marginBottom: 24 }}>
        <h2 id="levels-title" style={{ fontFamily: "var(--font-body), sans-serif", fontSize: 13, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--graphite)", margin: "0 0 10px" }}>Flame levels</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: 4, textAlign: "center" }}>
          {FLAME_TIERS.slice(1).map((t) => {
            const reached = info.best >= t.from;
            return (
              <div key={t.key} style={{ display: "grid", justifyItems: "center", gap: 4, opacity: reached ? 1 : 0.4 }}>
                <Flame days={t.from} size={28} />
                <span style={{ fontSize: 12, fontWeight: 700 }}>{t.from === 1 ? "1 day" : t.from}</span>
              </div>
            );
          })}
        </div>
      </section>

      <Link href={justSaved ? "/journal" : "/journal/new"}
        style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: 56, fontWeight: 800, fontSize: 17, textDecoration: "none", color: "var(--button-text)", background: "var(--button-bg)", borderRadius: "var(--wobble)" }}>
        {justSaved ? "See it in my sketchbook" : info.drewToday ? "Add another sketch" : "Add today's sketch"}
      </Link>
      <p style={{ marginTop: 18, fontSize: 13, color: "var(--graphite)", textAlign: "center" }}>
        A day counts when it has at least one sketch, using the day you drew it (LA time).
      </p>
    </main>
  );
}
