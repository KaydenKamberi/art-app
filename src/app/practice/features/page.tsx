import { FeatureStudySession } from "./feature-session";

export const metadata = { title: "Feature studies · Sketch Practice" };

export default async function FeatureStudiesPage({ searchParams }: { searchParams: Promise<{ f?: string }> }) {
  const { f } = await searchParams;
  return (
    <main style={{ maxWidth: 1100, margin: "0 auto", padding: "24px 16px 40px" }}>
      <h1 style={{ fontSize: 44, margin: "12px 0 6px" }}>Feature studies</h1>
      <p style={{ margin: "0 0 16px", color: "var(--graphite)" }}>One gross face part at a time: a close-up photo, three tips and a 10-minute timer.</p>
      <FeatureStudySession initial={f} />
    </main>
  );
}
