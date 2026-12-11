import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Tells Unsplash a photo was used, as their API guidelines require.
// Only forwards real Unsplash download links, and adds the secret key here on the server.

const API = process.env.UNSPLASH_API_URL || "https://api.unsplash.com";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return NextResponse.json({ error: "Log in first." }, { status: 401 });

  const key = process.env.UNSPLASH_ACCESS_KEY;
  if (!key) return NextResponse.json({ ok: false });

  let downloadLocation = "";
  try {
    const body = await request.json();
    downloadLocation = String(body?.downloadLocation ?? "");
    // Saved poses send just the photo id; build Unsplash's documented download endpoint for it.
    const photoId = String(body?.photoId ?? "");
    if (!downloadLocation && /^[\w-]{1,64}$/.test(photoId)) {
      downloadLocation = `${API.replace(/\/$/, "")}/photos/${photoId}/download`;
    }
  } catch {
    return NextResponse.json({ error: "Bad request." }, { status: 400 });
  }

  let url: URL;
  try {
    url = new URL(downloadLocation);
  } catch {
    return NextResponse.json({ error: "Bad link." }, { status: 400 });
  }
  const allowed = new URL(API);
  const base = allowed.pathname.replace(/\/$/, "");
  const path = url.pathname.startsWith(base) ? url.pathname.slice(base.length) : "";
  if (url.origin !== allowed.origin || !/^\/photos\/[\w-]+\/download$/.test(path)) {
    return NextResponse.json({ error: "Bad link." }, { status: 400 });
  }

  try {
    await fetch(url, { headers: { Authorization: `Client-ID ${key}`, "Accept-Version": "v1" }, cache: "no-store" });
  } catch {
    // Tracking is best-effort; never block practice on it.
  }
  return NextResponse.json({ ok: true });
}
