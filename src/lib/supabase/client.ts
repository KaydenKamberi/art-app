"use client";

import { createBrowserClient } from "@supabase/ssr";

// Supabase client for the browser. Uses the login session stored in cookies.
export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error("Supabase keys are missing. Check the /status page.");
  }
  return createBrowserClient(url, key);
}
