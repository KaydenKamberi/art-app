"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  SKETCH_BUCKET,
  sketchPhotoPath,
  sketchThumbPath,
  uploadWithProgress,
} from "@/lib/sketches";
import {
  type Crop,
  type Rotation,
  FULL_CROP,
  FULL_MAX_EDGE,
  THUMB_MAX_EDGE,
  canvasToJpeg,
  downscale,
  loadImage,
  nextRotation,
  renderEdited,
  rotateCrop,
} from "@/lib/image";
import { PhotoEditor } from "./photo-editor";
import { DetailsFields } from "../details-fields";
import { defaultDetails, todayInLA, validateDetails, type SketchDetails } from "@/lib/journal";

type Phase = "pick" | "loading" | "edit" | "saving";

const bigButton: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 10,
  minHeight: 52,
  width: "100%",
  padding: "0 16px",
  font: "800 17px var(--font-body), sans-serif",
  border: "var(--line) solid var(--ink)",
  borderRadius: "var(--wobble)",
  cursor: "pointer",
};
const darkButton: React.CSSProperties = { ...bigButton, color: "var(--button-text)", background: "var(--button-bg)" };
const lightButton: React.CSSProperties = { ...bigButton, color: "var(--ink)", background: "var(--paper-raised)" };

function RotateIcon({ flip }: { flip?: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={flip ? { transform: "scaleX(-1)" } : undefined}>
      <path d="M20 11a8 8 0 1 0-2.3 5.7" />
      <path d="M20 4v7h-7" />
    </svg>
  );
}

export function UploadForm({
  preset,
}: {
  preset?: { practice_type?: SketchDetails["practice_type"]; minutes_spent?: number; tags?: string[] };
}) {
  const startDetails = (): SketchDetails => ({
    ...defaultDetails(),
    ...(preset?.practice_type ? { practice_type: preset.practice_type } : {}),
    ...(preset?.minutes_spent ? { minutes_spent: preset.minutes_spent } : {}),
    ...(preset?.tags?.length ? { tags: preset.tags } : {}),
  });
  const router = useRouter();
  const cameraInput = useRef<HTMLInputElement>(null);
  const libraryInput = useRef<HTMLInputElement>(null);

  const [phase, setPhase] = useState<Phase>("pick");
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [rotation, setRotation] = useState<Rotation>(0);
  const [crop, setCrop] = useState<Crop>(FULL_CROP);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [details, setDetails] = useState<SketchDetails>(startDetails);
  const sketchIdRef = useRef<string | null>(null);

  const saving = phase === "saving";

  function resetInputs() {
    if (cameraInput.current) cameraInput.current.value = "";
    if (libraryInput.current) libraryInput.current.value = "";
  }

  async function handleFile(file: File | undefined) {
    resetInputs();
    if (!file) return;
    setError(null);
    if (file.type && !file.type.startsWith("image/")) {
      setError("That file isn't a photo. Pick an image.");
      return;
    }
    setPhase("loading");
    try {
      const loaded = await loadImage(file);
      setImg(loaded);
      setRotation(0);
      setCrop(FULL_CROP);
      setDetails(startDetails());
      setPhase("edit");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't open that photo.");
      setPhase("pick");
    }
  }

  function rotate(direction: "left" | "right") {
    setRotation((r) => nextRotation(r, direction));
    setCrop((c) => rotateCrop(c, direction));
  }

  async function save() {
    if (!img || saving) return;
    setError(null);
    const checked = validateDetails(details);
    if (!checked.ok) {
      setError(checked.error);
      return;
    }
    setPhase("saving");
    setProgress(0);

    let supabase: ReturnType<typeof createClient> | null = null;
    const uploaded: string[] = [];

    try {
      supabase = createClient();
      const { data: sessionData } = await supabase.auth.getSession();
      const session = sessionData.session;
      if (!session) throw new Error("You've been logged out. Log in again, then retry.");

      // Compress: full photo up to 2000px, thumbnail up to 480px, both JPEG.
      const full = renderEdited(img, rotation, crop, FULL_MAX_EDGE);
      const thumb = downscale(full, THUMB_MAX_EDGE);
      const [fullBlob, thumbBlob] = await Promise.all([
        canvasToJpeg(full, 0.85),
        canvasToJpeg(thumb, 0.75),
      ]);

      const sketchId = crypto.randomUUID();
      sketchIdRef.current = sketchId;
      const fullPath = sketchPhotoPath(session.user.id, sketchId);
      const thumbPath = sketchThumbPath(session.user.id, sketchId);
      const base = {
        supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL!,
        apiKey:
          process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        accessToken: session.access_token,
      };
      const total = fullBlob.size + thumbBlob.size;

      await uploadWithProgress({
        ...base,
        path: fullPath,
        file: fullBlob,
        onProgress: (p) => setProgress((p * fullBlob.size) / total),
      });
      uploaded.push(fullPath);

      await uploadWithProgress({
        ...base,
        path: thumbPath,
        file: thumbBlob,
        onProgress: (p) => setProgress((fullBlob.size + p * thumbBlob.size) / total),
      });
      uploaded.push(thumbPath);

      const { error: insertError } = await supabase.from("sketches").insert({
        id: sketchId,
        storage_path: fullPath,
        thumbnail_path: thumbPath,
        drawing_date: checked.value.drawing_date,
        practice_type: checked.value.practice_type,
        tags: checked.value.tags,
        minutes_spent: checked.value.minutes_spent,
        note: checked.value.note || null,
      });
      if (insertError) {
        throw new Error(`Couldn't save the journal entry: ${insertError.message}`);
      }

      // Sketches for today go to the streak page so the flame can celebrate.
      router.push(checked.value.drawing_date === todayInLA() ? "/streak?from=save" : "/journal");
      router.refresh();
    } catch (e) {
      // Don't leave photos behind that the journal doesn't know about. But on a bad
      // connection the save may have gone through even though the reply was lost,
      // so only delete the photos if the entry really isn't there.
      if (uploaded.length && supabase && sketchIdRef.current) {
        const { data: existing, error: checkError } = await supabase
          .from("sketches")
          .select("id")
          .eq("id", sketchIdRef.current)
          .maybeSingle();
        if (existing) {
          router.push("/journal");
          router.refresh();
          return;
        }
        if (!checkError) {
          await supabase.storage.from(SKETCH_BUCKET).remove(uploaded).catch(() => {});
        }
      }
      const reason = (e instanceof Error ? e.message : "Something went wrong.").trim();
      setError(`${/[.!?]$/.test(reason) ? reason : `${reason}.`} Your photo is still here, so you can try again.`);
      setPhase("edit");
    }
  }

  return (
    <div style={{ display: "grid", gap: 14 }}>
      <input ref={cameraInput} type="file" accept="image/*" capture="environment" hidden
        onChange={(e) => handleFile(e.target.files?.[0])} />
      <input ref={libraryInput} type="file" accept="image/*" hidden
        onChange={(e) => handleFile(e.target.files?.[0])} />

      {phase === "pick" || phase === "loading" ? (
        <>
          <button type="button" disabled={phase === "loading"} onClick={() => cameraInput.current?.click()}
            style={{ ...darkButton, minHeight: 56, opacity: phase === "loading" ? 0.6 : 1 }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"
              strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
              <circle cx="12" cy="13" r="3.5" />
            </svg>
            Take a photo
          </button>
          <button type="button" disabled={phase === "loading"} onClick={() => libraryInput.current?.click()}
            style={{ ...lightButton, minHeight: 56, opacity: phase === "loading" ? 0.6 : 1 }}>
            Choose from photos
          </button>
          {phase === "loading" ? (
            <p role="status" style={{ margin: 0, fontWeight: 700 }}>Opening your photo…</p>
          ) : null}
        </>
      ) : null}

      {(phase === "edit" || phase === "saving") && img ? (
        <>
          <p style={{ margin: 0, color: "var(--graphite)" }}>
            Drag the corners to crop out the table. Rotate if it&apos;s sideways.
          </p>
          <PhotoEditor img={img} rotation={rotation} crop={crop} onCropChange={setCrop} disabled={saving} />

          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 8 }}>
            <button type="button" onClick={() => rotate("left")} disabled={saving} aria-label="Rotate left"
              style={{ ...lightButton, minHeight: 46, fontSize: 15, opacity: saving ? 0.5 : 1 }}>
              <RotateIcon flip /> Left
            </button>
            <button type="button" onClick={() => rotate("right")} disabled={saving} aria-label="Rotate right"
              style={{ ...lightButton, minHeight: 46, fontSize: 15, opacity: saving ? 0.5 : 1 }}>
              <RotateIcon /> Right
            </button>
            <button type="button" onClick={() => setCrop(FULL_CROP)} disabled={saving}
              style={{ ...lightButton, minHeight: 46, fontSize: 15, opacity: saving ? 0.5 : 1 }}>
              Reset crop
            </button>
          </div>

          <h2 style={{ fontSize: 30, margin: "10px 0 0" }}>About this sketch</h2>
          <DetailsFields value={details} onChange={setDetails} disabled={saving} />

          {saving ? (
            <div role="status" aria-live="polite" style={{ display: "grid", gap: 6 }}>
              <div style={{ fontWeight: 700 }}>Saving… {Math.round(progress * 100)}%</div>
              <div
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(progress * 100)}
                aria-label="Upload progress"
                style={{ height: 12, border: "var(--line) solid var(--ink)", borderRadius: "var(--wobble-alt)", overflow: "hidden" }}
              >
                <div style={{ width: `${progress * 100}%`, height: "100%", background: "var(--flame-orange)", transition: "width 150ms linear" }} />
              </div>
            </div>
          ) : null}

          <button type="button" onClick={save} disabled={saving}
            style={{ ...darkButton, minHeight: 56, opacity: saving ? 0.6 : 1, cursor: saving ? "wait" : "pointer" }}>
            {saving ? "Saving…" : "Save sketch"}
          </button>
          <button type="button" disabled={saving}
            onClick={() => { setImg(null); setError(null); setPhase("pick"); }}
            style={{ ...lightButton, opacity: saving ? 0.5 : 1 }}>
            Pick a different photo
          </button>
        </>
      ) : null}

      {error ? (
        <p role="alert" style={{ margin: 0, color: "var(--error)", fontWeight: 700 }}>{error}</p>
      ) : null}
    </div>
  );
}
