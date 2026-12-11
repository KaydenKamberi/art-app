"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { TIKTOK_PREFIX, videoIdFromUrl } from "@/lib/tiktok";

export type AddTikTokResult = { error: string | null; added?: string };

// Only these hosts are ever fetched, so this can't be used to reach other sites.
const TIKTOK_HOSTS = new Set(["tiktok.com", "www.tiktok.com", "m.tiktok.com", "vm.tiktok.com", "vt.tiktok.com"]);
const TEST_ORIGIN = process.env.TIKTOK_TEST_ORIGIN; // local tests only
const OEMBED = process.env.TIKTOK_OEMBED_URL || "https://www.tiktok.com/oembed";

function allowed(url: URL) {
  if (TEST_ORIGIN && url.origin === TEST_ORIGIN) return true;
  return url.protocol === "https:" && TIKTOK_HOSTS.has(url.hostname);
}

// Short links (tiktok.com/t/..., vm.tiktok.com/...) redirect to the full video URL.
// Follow up to 4 redirects by hand, checking every hop stays on TikTok.
async function resolveVideoId(input: string): Promise<string | null> {
  let url: URL;
  try {
    url = new URL(input.trim());
  } catch {
    return null;
  }
  for (let hop = 0; hop < 5; hop++) {
    if (!allowed(url)) return null;
    const direct = videoIdFromUrl(url.pathname);
    if (direct) return direct;
    if (hop === 4) return null;
    let res: Response;
    try {
      res = await fetch(url, {
        redirect: "manual",
        cache: "no-store",
        headers: { "User-Agent": "Mozilla/5.0 (compatible; SketchPractice/1.0)" },
        signal: AbortSignal.timeout(8000),
      });
    } catch {
      return null;
    }
    const location = res.headers.get("location");
    if (!location || res.status < 300 || res.status >= 400) return null;
    url = new URL(location, url);
  }
  return null;
}

// Title and creator from TikTok's public oEmbed endpoint (best effort).
async function describe(id: string): Promise<string> {
  try {
    const page = `https://www.tiktok.com/@_/video/${id}`;
    const res = await fetch(`${OEMBED}?url=${encodeURIComponent(page)}`, { cache: "no-store", signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error();
    const body = await res.json();
    const author = String(body.author_name ?? "").trim();
    const caption = String(body.title ?? "").replace(/\s+/g, " ").trim().slice(0, 120);
    if (author || caption) return [author, caption].filter(Boolean).join(" · ");
  } catch {
    // fall through
  }
  return "TikTok tutorial";
}

export async function addTikTok(_prev: AddTikTokResult, formData: FormData): Promise<AddTikTokResult> {
  const link = String(formData.get("link") ?? "").trim();
  if (!link) return { error: "Paste a TikTok link first." };
  if (link.length > 500) return { error: "That link is too long." };

  const id = await resolveVideoId(link);
  if (!id) {
    return {
      error:
        "Couldn't find a TikTok video in that link. In TikTok, tap Share → Copy link and paste it here. If a short link still won't work, open the video in a browser and paste the full address (the one with /video/ in it).",
    };
  }

  const supabase = await createClient();
  const title = await describe(id);
  const { error } = await supabase
    .from("tutorial_favorites")
    .insert({ video_id: `${TIKTOK_PREFIX}${id}`, title, category: "tiktok" });
  if (error) {
    if (error.code === "23505") return { error: "That TikTok is already in your list." };
    return { error: `Couldn't save it: ${error.message}` };
  }
  revalidatePath("/tutorials");
  return { error: null, added: title };
}

export async function removeTikTok(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  if (!/^\d{8,25}$/.test(id)) return;
  const supabase = await createClient();
  await supabase.from("tutorial_favorites").delete().eq("video_id", `${TIKTOK_PREFIX}${id}`);
  revalidatePath("/tutorials");
}
