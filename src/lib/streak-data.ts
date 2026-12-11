import { createClient } from "@/lib/supabase/server";
import { todayInLA } from "@/lib/journal";
import { computeStreak, type StreakInfo } from "@/lib/streak";

export type StreakData =
  | { ok: true; info: StreakInfo; days: Set<string>; today: string; todayCount: number }
  | { ok: false; error: string; today: string };

// Loads every drawing date (one user, so this stays small) and works out the streak.
export async function loadStreak(): Promise<StreakData> {
  const today = todayInLA();
  const supabase = await createClient();
  const { data, error } = await supabase.from("sketches").select("drawing_date").limit(20000);
  if (error) return { ok: false, error: error.message, today };

  const dates = (data ?? []).map((r) => r.drawing_date as string);
  return {
    ok: true,
    info: computeStreak(dates, today),
    days: new Set(dates),
    today,
    todayCount: dates.filter((d) => d === today).length,
  };
}
