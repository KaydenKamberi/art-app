// Supabase returns at most 1,000 rows per request, whatever .limit() says.
// This pages through a whole table (ordered by id for stable pages).
// Works with the browser or the server Supabase client.

const PAGE = 1000;

type RangeQuery = {
  range: (from: number, to: number) => PromiseLike<{ data: unknown[] | null; error: { message: string } | null }>;
};

export async function fetchAllRows<T>(makeQuery: () => RangeQuery): Promise<T[]> {
  const rows: T[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await makeQuery().range(from, from + PAGE - 1);
    if (error) throw new Error(error.message);
    rows.push(...((data ?? []) as T[]));
    if (!data || data.length < PAGE) break;
  }
  return rows;
}
