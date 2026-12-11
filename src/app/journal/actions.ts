"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { SKETCH_BUCKET } from "@/lib/sketches";
import { validateDetails, type SketchDetails } from "@/lib/journal";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type ActionResult = { error: string | null };

export async function updateSketch(id: string, details: SketchDetails): Promise<ActionResult> {
  if (!UUID.test(id)) return { error: "That sketch doesn't exist." };
  const checked = validateDetails(details);
  if (!checked.ok) return { error: checked.error };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("sketches")
    .update({
      drawing_date: checked.value.drawing_date,
      practice_type: checked.value.practice_type,
      tags: checked.value.tags,
      minutes_spent: checked.value.minutes_spent,
      note: checked.value.note || null,
    })
    .eq("id", id)
    .select("id");

  if (error) return { error: `Couldn't save your changes: ${error.message}` };
  if (!data || data.length === 0) return { error: "That sketch doesn't exist anymore." };

  revalidatePath("/journal");
  redirect(`/journal/${id}`);
}

export async function deleteSketch(id: string): Promise<ActionResult> {
  if (!UUID.test(id)) return { error: "That sketch doesn't exist." };
  const supabase = await createClient();

  // Delete the journal row first, then its photos. If the photo delete fails,
  // the leftover files are cleaned up by the orphan sweep (Checkpoint 16).
  const { data, error } = await supabase
    .from("sketches")
    .delete()
    .eq("id", id)
    .select("storage_path, thumbnail_path");

  if (error) return { error: `Couldn't delete this sketch: ${error.message}` };

  const paths = (data ?? [])
    .flatMap((row) => [row.storage_path, row.thumbnail_path])
    .filter((p): p is string => Boolean(p));
  if (paths.length) {
    await supabase.storage.from(SKETCH_BUCKET).remove(paths);
  }

  revalidatePath("/journal");
  redirect("/journal?deleted=1");
}
