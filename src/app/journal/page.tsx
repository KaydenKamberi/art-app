import { GrossMouth, ModeSwap } from "@/components/mode-swap";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { SKETCH_BUCKET } from "@/lib/sketches";
import {
  PRACTICE_TYPES,
  SUBJECT_TAGS,
  formatDrawingDate,
  practiceLabel,
} from "@/lib/journal";

export const dynamic = "force-dynamic";
export const metadata = { title: "Journal · Sketch Practice" };

const PAGE_SIZE = 24;
const MAX_SHOWN = 480;

type SketchRow = {
  id: string;
  storage_path: string | null;
  thumbnail_path: string | null;
  drawing_date: string;
  practice_type: string | null;
  tags: string[] | null;
};

type Filters = { type?: string; tag?: string; show?: string; deleted?: string };

// Builds a journal link that keeps the other filters.
function journalHref(current: Filters, change: Partial<Filters>) {
  const next = { ...current, ...change, deleted: undefined };
  const params = new URLSearchParams();
  if (next.type) params.set("type", next.type);
  if (next.tag) params.set("tag", next.tag);
  if (next.show) params.set("show", next.show);
  const qs = params.toString();
  return qs ? `/journal?${qs}` : "/journal";
}

function monthLabel(isoDate: string) {
  const [y, m] = isoDate.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
}

const TAPE_COLORS = ["rgba(155,190,170,0.8)", "rgba(232,180,164,0.8)", "rgba(240,200,120,0.8)", "rgba(170,160,215,0.8)"];

function FilterChip({ href, selected, children }: { href: string; selected: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={selected ? "true" : undefined}
      className="filter-chip"
      scroll={false}
      style={{
        display: "inline-flex",
        alignItems: "center",
        minHeight: 38,
        padding: "0 13px",
        fontWeight: selected ? 800 : 700,
        fontSize: 14,
        textDecoration: "none",
        whiteSpace: "nowrap",
        color: selected ? "var(--button-text)" : "var(--ink)",
        background: selected ? "var(--button-bg)" : "var(--paper-raised)",
        border: "var(--line) solid var(--ink)",
        borderRadius: "var(--wobble)",
      }}
    >
      {children}
    </Link>
  );
}

export default async function JournalPage({ searchParams }: { searchParams: Promise<Filters> }) {
  const raw = await searchParams;
  const filters: Filters = {
    type: PRACTICE_TYPES.some((p) => p.value === raw.type) ? raw.type : undefined,
    tag: (SUBJECT_TAGS as readonly string[]).includes(raw.tag ?? "") ? raw.tag : undefined,
    show: raw.show,
  };
  const limit = Math.min(MAX_SHOWN, Math.max(PAGE_SIZE, Number.parseInt(raw.show ?? "", 10) || PAGE_SIZE));
  const filtering = Boolean(filters.type || filters.tag);

  const supabase = await createClient();
  let query = supabase
    .from("sketches")
    .select("id, storage_path, thumbnail_path, drawing_date, practice_type, tags", { count: "exact" })
    .order("drawing_date", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(limit);
  if (filters.type) query = query.eq("practice_type", filters.type);
  if (filters.tag) query = query.contains("tags", [filters.tag]);
  const { data, error, count } = await query;

  const sketches = (data ?? []) as SketchRow[];
  const total = count ?? sketches.length;

  // Private bucket: expiring links (24h) so only you can see the photos.
  const paths = sketches
    .map((s) => s.thumbnail_path ?? s.storage_path)
    .filter((p): p is string => Boolean(p));
  const urlByPath = new Map<string, string>();
  if (paths.length) {
    const { data: signed } = await supabase.storage.from(SKETCH_BUCKET).createSignedUrls(paths, 60 * 60 * 24);
    signed?.forEach((s) => {
      if (s.path && s.signedUrl) urlByPath.set(s.path, s.signedUrl);
    });
  }

  // Group by month, newest first.
  const groups: { label: string; items: SketchRow[] }[] = [];
  for (const s of sketches) {
    const label = monthLabel(s.drawing_date);
    const last = groups.at(-1);
    if (last && last.label === label) last.items.push(s);
    else groups.push({ label, items: [s] });
  }

  return (
    <main style={{ maxWidth: 900, margin: "0 auto", padding: "28px 16px 48px" }}>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, margin: "14px 0 4px", flexWrap: "wrap" }}>
        <h1 style={{ fontSize: 44, margin: 0 }}>My sketchbook</h1>
        <Link
          href="/journal/new"
          style={{ display: "inline-flex", alignItems: "center", gap: 8, minHeight: 48, padding: "0 18px", fontWeight: 800, textDecoration: "none", color: "var(--button-text)", background: "var(--button-bg)", borderRadius: "var(--wobble)", whiteSpace: "nowrap" }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
            <circle cx="12" cy="13" r="3.5" />
          </svg>
          Add a sketch
        </Link>
      </div>
      {!error ? (
        <p style={{ margin: "0 0 16px", color: "var(--graphite)", fontWeight: 700 }}>
          {total === 1 ? "1 sketch" : `${total} sketches`}
          {filtering ? " match" : ""}
        </p>
      ) : null}

      {raw.deleted ? (
        <p role="status" style={{ margin: "0 0 16px", fontWeight: 700, color: "var(--graphite)" }}>Sketch deleted.</p>
      ) : null}

      <nav aria-label="Filter sketches" style={{ display: "grid", gap: 10, marginBottom: 22 }}>
        <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 2 }}>
          <FilterChip href={journalHref(filters, { type: undefined, show: undefined })} selected={!filters.type}>All</FilterChip>
          {PRACTICE_TYPES.map((p) => (
            <FilterChip key={p.value} href={journalHref(filters, { type: p.value, show: undefined })} selected={filters.type === p.value}>
              {p.label}
            </FilterChip>
          ))}
        </div>
        <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 2 }}>
          {SUBJECT_TAGS.map((t) => (
            <FilterChip
              key={t}
              href={journalHref(filters, { tag: filters.tag === t ? undefined : t, show: undefined })}
              selected={filters.tag === t}
            >
              {t}
            </FilterChip>
          ))}
        </div>
      </nav>

      {error ? (
        <p role="alert" style={{ color: "var(--error)", fontWeight: 700 }}>
          Couldn&apos;t load your sketches: {error.message}. Try reloading the page.
        </p>
      ) : sketches.length === 0 ? (
        filtering ? (
          <div style={{ padding: "28px 0", textAlign: "center" }}>
            <p style={{ fontSize: 17, color: "var(--graphite)", margin: "0 0 14px" }}>No sketches match these filters yet.</p>
            <Link href="/journal" style={{ fontWeight: 800 }}>Clear filters</Link>
          </div>
        ) : (
          <div style={{ padding: "36px 0", textAlign: "center", display: "grid", gap: 12, justifyItems: "center" }}>
            <span className="gross-only"><GrossMouth size={84} still /></span>
            <svg className="cozy-only" width="72" height="86" viewBox="0 0 64 76" aria-hidden="true">
              <path d="M32 3c3 11 20 18 20 40a20 20 0 0 1-40 0c0-11 6-18 10-25 1.5 7 5 11 10 11-3-10-3-17 0-26z" fill="none" stroke="currentColor" strokeWidth="2.5" strokeDasharray="6 4" />
            </svg>
            <p style={{ fontFamily: "var(--font-hand), cursive", fontSize: 30, margin: 0 }}><ModeSwap cozy="Your sketchbook is empty" gross="Nothing to chew on yet" /></p>
            <p style={{ color: "var(--graphite)", fontSize: 17, margin: 0, maxWidth: 320 }}>
              Draw anything, then tap <strong>Add a sketch</strong> to light your first flame.
            </p>
          </div>
        )
      ) : (
        <>
          {groups.map((g) => (
            <section key={g.label} style={{ marginBottom: 26 }}>
              <h2 style={{ fontSize: 28, margin: "0 0 14px", color: "var(--graphite)" }}>{g.label}</h2>
              <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: "26px 18px" }}>
                {g.items.map((s, i) => {
                  const path = s.thumbnail_path ?? s.storage_path;
                  const src = path ? urlByPath.get(path) : undefined;
                  const tilt = [-1.6, 1.2, 0.8, -1][(i + g.label.length) % 4];
                  return (
                    <li key={s.id} style={{ position: "relative", transform: `rotate(${tilt}deg)` }}>
                      <div aria-hidden="true" className="tape" style={{ position: "absolute", top: -9, left: "50%", width: 56, height: 18, marginLeft: -28, background: TAPE_COLORS[i % 4], transform: `rotate(${-tilt * 2}deg)`, zIndex: 1 }} />
                      <Link href={`/journal/${s.id}`} style={{ display: "block", textDecoration: "none", color: "inherit", background: "var(--paper-raised)", padding: "8px 8px 6px", border: "1.5px solid var(--rule)", boxShadow: "2px 3px 0 rgba(46,42,38,0.1)" }}>
                        {src ? (
                          // eslint-disable-next-line @next/next/no-img-element -- signed private URLs
                          <img src={src} alt={`${practiceLabel(s.practice_type)} sketch from ${formatDrawingDate(s.drawing_date)}`} loading="lazy" style={{ width: "100%", aspectRatio: "3 / 4", objectFit: "cover", display: "block", background: "var(--rule)" }} />
                        ) : (
                          <div style={{ aspectRatio: "3 / 4", display: "grid", placeItems: "center", color: "var(--graphite)", fontSize: 14 }}>Photo unavailable</div>
                        )}
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 6, paddingTop: 4 }}>
                          <span style={{ fontFamily: "var(--font-hand), cursive", fontSize: 20 }}>{formatDrawingDate(s.drawing_date)}</span>
                          <span style={{ fontSize: 12, fontWeight: 700, color: "var(--graphite)" }}>{s.practice_type && s.practice_type !== "free" ? practiceLabel(s.practice_type) : ""}</span>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
          {sketches.length < total && limit < MAX_SHOWN ? (
            <div style={{ textAlign: "center" }}>
              <Link
                href={journalHref(filters, { show: String(limit + PAGE_SIZE) })}
                scroll={false}
                style={{ display: "inline-flex", alignItems: "center", minHeight: 48, padding: "0 22px", fontWeight: 800, textDecoration: "none", color: "var(--ink)", border: "var(--line) solid var(--ink)", borderRadius: "var(--wobble-alt)" }}
              >
                Show more ({total - sketches.length} older)
              </Link>
            </div>
          ) : null}
        </>
      )}
    </main>
  );
}
