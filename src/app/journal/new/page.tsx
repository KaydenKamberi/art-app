import Link from "next/link";
import { UploadForm } from "./upload-form";

export const metadata = { title: "Add a sketch · Sketch Practice" };

export default function NewSketchPage() {
  return (
    <main style={{ maxWidth: 480, margin: "0 auto", padding: "28px 16px 40px" }}>
      <Link href="/journal" style={{ fontWeight: 700, color: "var(--graphite)" }}>
        ← Back to journal
      </Link>
      <h1 style={{ fontSize: 44, margin: "14px 0 6px" }}>Add a sketch</h1>
      <p style={{ margin: "0 0 24px", color: "var(--graphite)" }}>
        Snap your drawing flat, in good light. It keeps the flame lit.
      </p>
      <UploadForm />
    </main>
  );
}
