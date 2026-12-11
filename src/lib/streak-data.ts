import { createClient } from "@/lib/supabase/server";
import { todayInLA } from "@/lib/journal";
import { computeStreak, type StreakInfo } from "@/lib/streak";
import { fetchAllRows } from "@/lib/fetch-all";

export type StreakData =
  | { ok: true; info: StreakInfo; days: Set<string>; today: string; todayCount: number }
  | { ok: false; error: string; today: string };

// Loads every drawing date (one user, so this stays small) and works out the streak.
export async function loadStreak(): Promise<StreakData> {
  const today = todayInLA();
  const supabase = await createClient();
  let dates: string[];
  try {
    const rows = await fetchAllRows<{ drawing_date: string }>(() =>
      supabase.from("sketches").select("drawing_date, id").order("id"),
    );
    dates = rows.map((r) => r.drawing_date);
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Couldn't load sketches", today };
  }
  return {
    ok: true,
    info: computeStreak(dates, today),
    days: new Set(dates),
    today,
    todayCount: dates.filter((d) => d === today).length,
  };
}
