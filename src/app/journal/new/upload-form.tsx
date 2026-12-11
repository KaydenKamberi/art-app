"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { SKETCH_BUCKET, sketchPhotoPath, uploadWithProgress } from "@/lib/sketches";

type Status =
  | { kind: "idle" }
  | { kind: "uploading"; progress: number }
  | { kind: "error"; message: string };

const bigButton: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 10,
  height: 56,
  width: "100%",
  font: "800 17px var(--font-body), sans-serif",
  border: "2px solid var(--ink)",
  borderRadius: "var(--wobble)",
  cursor: "pointer",
};

export function UploadForm() {
  const router = useRouter();
  const cameraInput = useRef<HTMLInputElement>(null);
  const libraryInput = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const busy = status.kind === "uploading";

  async function handleFile(file: File | undefined) {
    if (!file || busy) return;
    if (!file.type.startsWith("image/")) {
      setStatus({ kind: "error", message: "That file isn't a photo. Pick an image." });
      return;
    }

    setStatus({ kind: "uploading", progress: 0 });
    let supabase: ReturnType<typeof createClient> | null = null;
    let uploadedPath: string | null = null;

    try {
      supabase = createClient();
      const { data: sessionData } = await supabase.auth.getSession();
      const session = sessionData.session;
      if (!session) throw new Error("You've been logged out. Log in again, then retry.");

      const sketchId = crypto.randomUUID();
      const path = sketchPhotoPath(session.user.id, sketchId);

      await uploadWithProgress({
        supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL!,
        apiKey:
          process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        accessToken: session.access_token,
        path,
        file,
        onProgress: (p) => setStatus({ kind: "uploading", progress: p }),
      });
      uploadedPath = path;

      const { error } = await supabase
        .from("sketches")
        .insert({ id: sketchId, storage_path: path, practice_type: "free" });
      if (error) throw new Error(`Saved the photo but not the journal entry: ${error.message}`);

      router.push("/journal");
      router.refresh();
    } catch (e) {
      // Don't leave a photo behind that the journal doesn't know about.
      if (uploadedPath && supabase) {
        await supabase.storage.from(SKETCH_BUCKET).remove([uploadedPath]).catch(() => {});
      }
      setStatus({
        kind: "error",
        message: e instanceof Error ? e.message : "Something went wrong. Try again.",
      });
    } finally {
      if (cameraInput.current) cameraInput.current.value = "";
      if (libraryInput.current) libraryInput.current.value = "";
    }
  }

  return (
    <div style={{ display: "grid", gap: 14 }}>
      <input
        ref={cameraInput}
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
      <input
        ref={libraryInput}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => handleFile(e.target.files?.[0])}
      />

      <button
        type="button"
        disabled={busy}
        onClick={() => cameraInput.current?.click()}
        style={{ ...bigButton, color: "var(--button-text)", background: "var(--button-bg)", opacity: busy ? 0.6 : 1 }}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"
          strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
          <circle cx="12" cy="13" r="3.5" />
        </svg>
        Take a photo
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={() => libraryInput.current?.click()}
        style={{ ...bigButton, color: "var(--ink)", background: "var(--paper-raised)", opacity: busy ? 0.6 : 1 }}
      >
        Choose from photos
      </button>

      {status.kind === "uploading" ? (
        <p role="status" style={{ margin: 0, fontWeight: 700 }}>
          Uploading… {Math.round(status.progress * 100)}%
        </p>
      ) : null}
      {status.kind === "error" ? (
        <p role="alert" style={{ margin: 0, color: "var(--error)", fontWeight: 700 }}>
          {status.message}
        </p>
      ) : null}
    </div>
  );
}
