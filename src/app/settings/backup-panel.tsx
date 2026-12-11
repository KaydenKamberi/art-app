"use client";

import { useState } from "react";
import { zip, type Zippable } from "fflate";
import { createClient } from "@/lib/supabase/client";
import { SKETCH_BUCKET } from "@/lib/sketches";
import { todayInLA } from "@/lib/journal";

type Phase =
  | { kind: "idle" }
  | { kind: "working"; label: string; done: number; total: number }
  | { kind: "done"; message: string }
  | { kind: "error"; message: string };

const box: React.CSSProperties = {
  padding: 16,
  background: "var(--paper-raised)",
  border: "2px solid var(--ink)",
  borderRadius: "var(--wobble-alt)",
  display: "grid",
  gap: 12,
};
const button = (dark: boolean, busy: boolean): React.CSSProperties => ({
  minHeight: 50,
  padding: "0 18px",
  font: "800 16px var(--font-body), sans-serif",
  color: dark ? "var(--button-text)" : "var(--ink)",
  background: dark ? "var(--button-bg)" : "transparent",
  border: "2px solid var(--ink)",
  borderRadius: "var(--wobble)",
  cursor: busy ? "wait" : "pointer",
  opacity: busy ? 0.6 : 1,
});

function Progress({ phase }: { phase: Phase }) {
  if (phase.kind === "working") {
    const pct = phase.total ? Math.round((phase.done / phase.total) * 100) : 0;
    return (
      <div role="status" aria-live="polite" style={{ display: "grid", gap: 6 }}>
        <div style={{ fontWeight: 700 }}>{phase.label} {phase.total ? `${phase.done} of ${phase.total}` : ""}</div>
        <div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={phase.label}
          style={{ height: 12, border: "2px solid var(--ink)", borderRadius: "var(--wobble-alt)", overflow: "hidden" }}>
          <div style={{ width: `${pct}%`, height: "100%", background: "var(--flame-orange)" }} />
        </div>
      </div>
    );
  }
  if (phase.kind === "done") return <p role="status" style={{ margin: 0, fontWeight: 700 }}>{phase.message}</p>;
  if (phase.kind === "error") return <p role="alert" style={{ margin: 0, color: "var(--error)", fontWeight: 700 }}>{phase.message}</p>;
  return null;
}

type FileInfo = { name: string; created_at?: string | null; metadata?: { size?: number } | null };

// Lists every file in the user's photo folder (paged).
async function listAllFiles(supabase: ReturnType<typeof createClient>, folder: string) {
  const files: FileInfo[] = [];
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await supabase.storage.from(SKETCH_BUCKET).list(folder, { limit: 1000, offset, sortBy: { column: "name", order: "asc" } });
    if (error) throw new Error(`Couldn't list your photos: ${error.message}`);
    files.push(...((data ?? []) as FileInfo[]));
    if (!data || data.length < 1000) break;
  }
  return files;
}

export function BackupPanel() {
  const [backup, setBackup] = useState<Phase>({ kind: "idle" });
  const [sweep, setSweep] = useState<Phase>({ kind: "idle" });
  const [orphans, setOrphans] = useState<{ paths: string[]; bytes: number } | null>(null);
  const busy = backup.kind === "working" || sweep.kind === "working";

  async function downloadBackup() {
    if (busy) return;
    setBackup({ kind: "working", label: "Reading your journal…", done: 0, total: 0 });
    try {
      const supabase = createClient();
      const [sketches, favorites, tutorials] = await Promise.all([
        supabase.from("sketches").select("*").order("drawing_date", { ascending: true }).limit(20000),
        supabase.from("reference_favorites").select("*").limit(5000),
        supabase.from("tutorial_favorites").select("*").limit(5000),
      ]);
      if (sketches.error) throw new Error(`Couldn't read your journal: ${sketches.error.message}`);
      const rows = sketches.data ?? [];

      const files: Zippable = {
        "journal.json": new TextEncoder().encode(JSON.stringify(rows, null, 2)),
        "saved-poses.json": new TextEncoder().encode(JSON.stringify(favorites.data ?? [], null, 2)),
        "pinned-tutorials.json": new TextEncoder().encode(JSON.stringify(tutorials.data ?? [], null, 2)),
        "README.txt": new TextEncoder().encode(
          "Sketch Practice backup\n\njournal.json: every sketch (date, practice, tags, minutes, note).\nphotos/: the full-size photo of each sketch, named by drawing date and id.\nsaved-poses.json and pinned-tutorials.json: your saved references and pinned videos.\n",
        ),
      };

      // Full-size photos only (thumbnails can be rebuilt). Signed links in batches of 100.
      const withPhoto = rows.filter((r) => r.storage_path) as { id: string; drawing_date: string; storage_path: string }[];
      const photoFolder: Zippable = {};
      let done = 0;
      let missing = 0;
      setBackup({ kind: "working", label: "Downloading photos", done, total: withPhoto.length });
      for (let i = 0; i < withPhoto.length; i += 100) {
        const batch = withPhoto.slice(i, i + 100);
        const { data: signed, error } = await supabase.storage.from(SKETCH_BUCKET).createSignedUrls(batch.map((r) => r.storage_path), 600);
        if (error) throw new Error(`Couldn't reach your photos: ${error.message}`);
        // Download a few at a time so a phone doesn't stall.
        for (let j = 0; j < batch.length; j += 4) {
          await Promise.all(
            batch.slice(j, j + 4).map(async (row, k) => {
              const url = signed?.[j + k]?.signedUrl;
              try {
                if (!url) throw new Error("no link");
                const res = await fetch(url);
                if (!res.ok) throw new Error(String(res.status));
                photoFolder[`${row.drawing_date}_${row.id.slice(0, 8)}.jpg`] = [new Uint8Array(await res.arrayBuffer()), { level: 0 }];
              } catch {
                missing += 1;
              }
              done += 1;
            }),
          );
          setBackup({ kind: "working", label: "Downloading photos", done, total: withPhoto.length });
        }
      }
      files.photos = photoFolder;

      setBackup({ kind: "working", label: "Packing the ZIP…", done: 0, total: 0 });
      const zipped = await new Promise<Uint8Array>((resolve, reject) =>
        zip(files, { level: 6 }, (err, data) => (err ? reject(err) : resolve(data))),
      );
      const blob = new Blob([zipped as BlobPart], { type: "application/zip" });
      const href = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = href;
      a.download = `sketch-practice-backup-${todayInLA()}.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(href), 30_000);

      const size = blob.size / 1_048_576;
      const mb = size < 0.1 ? "under 0.1" : size.toFixed(1);
      setBackup({
        kind: "done",
        message: `Saved ${rows.length} ${rows.length === 1 ? "sketch" : "sketches"} (${mb} MB).${missing ? ` ${missing} photo${missing === 1 ? "" : "s"} couldn't be downloaded.` : ""} Keep the file somewhere outside this app, like Google Drive or your computer.`,
      });
    } catch (e) {
      setBackup({ kind: "error", message: e instanceof Error ? e.message : "The backup didn't finish. Try again." });
    }
  }

  async function findOrphans() {
    if (busy) return;
    setOrphans(null);
    setSweep({ kind: "working", label: "Checking your photo storage…", done: 0, total: 0 });
    try {
      const supabase = createClient();
      const { data: sessionData } = await supabase.auth.getSession();
      const userId = sessionData.session?.user.id;
      if (!userId) throw new Error("You've been logged out. Log in again, then retry.");

      const [files, sketches] = await Promise.all([
        listAllFiles(supabase, userId),
        supabase.from("sketches").select("storage_path, thumbnail_path").limit(20000),
      ]);
      if (sketches.error) throw new Error(`Couldn't read your journal: ${sketches.error.message}`);
      const used = new Set((sketches.data ?? []).flatMap((r) => [r.storage_path, r.thumbnail_path]).filter(Boolean) as string[]);
      // Skip anything from the last hour: it might be an upload that's still saving.
      const cutoff = Date.now() - 3_600_000;
      const leftover = files.filter((f) => {
        const path = `${userId}/${f.name}`;
        const created = f.created_at ? Date.parse(f.created_at) : 0;
        return f.name && !used.has(path) && created < cutoff;
      });
      setOrphans({ paths: leftover.map((f) => `${userId}/${f.name}`), bytes: leftover.reduce((n, f) => n + (f.metadata?.size ?? 0), 0) });
      setSweep({
        kind: "done",
        message: leftover.length
          ? `Found ${leftover.length} leftover ${leftover.length === 1 ? "file" : "files"} not in your journal.`
          : "All clean. Nothing to remove.",
      });
    } catch (e) {
      setSweep({ kind: "error", message: e instanceof Error ? e.message : "Couldn't check storage. Try again." });
    }
  }

  async function removeOrphans() {
    if (busy || !orphans?.paths.length) return;
    setSweep({ kind: "working", label: "Cleaning up", done: 0, total: orphans.paths.length });
    try {
      const supabase = createClient();
      let done = 0;
      for (let i = 0; i < orphans.paths.length; i += 100) {
        const chunk = orphans.paths.slice(i, i + 100);
        const { error } = await supabase.storage.from(SKETCH_BUCKET).remove(chunk);
        if (error) throw new Error(`Couldn't remove some files: ${error.message}`);
        done += chunk.length;
        setSweep({ kind: "working", label: "Cleaning up", done, total: orphans.paths.length });
      }
      const mb = orphans.bytes / 1_048_576;
      setOrphans(null);
      setSweep({ kind: "done", message: `Removed ${done} leftover ${done === 1 ? "file" : "files"} (${mb < 0.1 ? "under 0.1" : mb.toFixed(1)} MB freed).` });
    } catch (e) {
      setSweep({ kind: "error", message: e instanceof Error ? e.message : "Cleanup didn't finish. Try again." });
    }
  }

  return (
    <div style={{ display: "grid", gap: 18 }}>
      <section aria-labelledby="backup-title" style={box}>
        <h2 id="backup-title" style={{ fontSize: 30, margin: 0 }}>Back up everything</h2>
        <p style={{ margin: 0, color: "var(--graphite)" }}>
          Downloads one ZIP with your journal (as JSON) and every full-size sketch photo. Do this now and then, since the free database plan has no automatic backups.
        </p>
        <button type="button" onClick={downloadBackup} disabled={busy} style={button(true, busy)}>Download backup</button>
        <Progress phase={backup} />
      </section>

      <section aria-labelledby="sweep-title" style={box}>
        <h2 id="sweep-title" style={{ fontSize: 30, margin: 0 }}>Clean up leftover photos</h2>
        <p style={{ margin: 0, color: "var(--graphite)" }}>
          If an upload gets cut off, a photo can be left in storage without a journal entry. This finds those and frees the space. Your sketches aren&apos;t touched.
        </p>
        <button type="button" onClick={findOrphans} disabled={busy} style={button(false, busy)}>Check for leftovers</button>
        <Progress phase={sweep} />
        {orphans && orphans.paths.length ? (
          <button type="button" onClick={removeOrphans} disabled={busy}
            style={{ ...button(true, busy), background: "var(--error)", borderColor: "var(--error)", color: "#fff" }}>
            Remove {orphans.paths.length} leftover {orphans.paths.length === 1 ? "file" : "files"}
          </button>
        ) : null}
      </section>
    </div>
  );
}
