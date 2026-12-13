import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { FACE_CATEGORIES, PORTRAIT_CATEGORY, REFERENCE_CATEGORIES, type Reference, toReference } from "@/lib/references";

// Returns a batch of reference photos for a gesture session.
// The Unsplash key stays here on the server. Good results are kept in memory for an hour
// per category and page to stay well inside Unsplash's free rate limit (50 requests/hour).
// Errors are never cached, so a rate-limit answer doesn't stick around.

const API = process.env.UNSPLASH_API_URL || "https://api.unsplash.com";
const PAGES = 5; // rotate through a few result pages for variety

const CACHE_MS = 60 * 60 * 1000;
const cache = new Map<string, { at: number; photos: Reference[] }>();

async function search(query: string, category: string, page: number, key: string): Promise<Reference[]> {
  const cacheKey = `${category}:${page}`;
  const hit = cache.get(cacheKey);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.photos;

  const url = `${API}/search/photos?query=${encodeURIComponent(query)}&orientation=portrait&content_filter=high&per_page=30&page=${page}`;
  const res = await fetch(url, {
    headers: { Authorization: `Client-ID ${key}`, "Accept-Version": "v1" },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(res.status === 403 || res.status === 429 ? "rate-limited" : `unsplash-${res.status}`);
  const body = await res.json();
  const photos = (body.results ?? []).map((p: Parameters<typeof toReference>[0]) => toReference(p, category));
  if (photos.length) cache.set(cacheKey, { at: Date.now(), photos });
  return photos;
}

function shuffle<T>(list: T[]) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return NextResponse.json({ error: "Log in first." }, { status: 401 });

  const params = request.nextUrl.searchParams;
  const count = Math.min(30, Math.max(1, Number.parseInt(params.get("count") ?? "15", 10) || 15));
  const requested = params.get("category") ?? "mixed";
  const known: { value: string; query: string }[] = [
    ...REFERENCE_CATEGORIES.filter((c): c is Extract<(typeof REFERENCE_CATEGORIES)[number], { query: string }> => "query" in c),
    PORTRAIT_CATEGORY,
    ...FACE_CATEGORIES,
  ];
  const faceValues = new Set<string>(FACE_CATEGORIES.map((c) => c.value));
  const gestureOnly = known.filter((c) => c.value !== PORTRAIT_CATEGORY.value && !faceValues.has(c.value));
  const picks = requested === "mixed" ? shuffle(gestureOnly).slice(0, 3) : known.filter((c) => c.value === requested);
  if (picks.length === 0) return NextResponse.json({ error: "Unknown category." }, { status: 400 });
  const closeUps = faceValues.has(requested);

  const key = process.env.UNSPLASH_ACCESS_KEY;
  if (!key) {
    return NextResponse.json({ photos: [], source: "fallback", reason: "missing-key" });
  }

  try {
    const batches = await Promise.all(
      picks.map((c) => search(c.query, c.value, 1 + Math.floor(Math.random() * PAGES), key)),
    );
    // Drop tiny photos; gesture practice also drops landscape (it wants a tall, whole figure).
    const seen = new Set<string>();
    const photos = shuffle(batches.flat())
      .filter((p) => (closeUps || p.height >= p.width * 0.9) && p.width >= 600 && !seen.has(p.id) && seen.add(p.id))
      .slice(0, count);
    return NextResponse.json(
      { photos, source: photos.length ? "unsplash" : "fallback", reason: photos.length ? null : "no-results" },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (e) {
    const reason = e instanceof Error && e.message === "rate-limited" ? "rate-limited" : "unavailable";
    return NextResponse.json({ photos: [], source: "fallback", reason });
  }
}
