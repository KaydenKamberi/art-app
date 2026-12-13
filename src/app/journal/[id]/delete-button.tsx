"use client";

import { useState, useTransition } from "react";
import { deleteSketch } from "../actions";

// Two-step delete: tap once to ask, tap again to confirm. No pop-up dialogs.
export function DeleteButton({ id }: { id: string }) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const base: React.CSSProperties = {
    minHeight: 48,
    padding: "0 18px",
    font: "800 16px var(--font-body), sans-serif",
    border: "2px solid var(--error)",
    borderRadius: "var(--wobble-alt)",
    cursor: pending ? "wait" : "pointer",
  };

  if (!confirming) {
    return (
      <button type="button" onClick={() => setConfirming(true)}
        style={{ ...base, color: "var(--error)", background: "transparent" }}>
        Delete sketch
      </button>
    );
  }

  return (
    <div style={{ display: "grid", gap: 10 }}>
      <p style={{ margin: 0, fontWeight: 700 }}>Delete this sketch and its photo for good?</p>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <button
          type="button"
          disabled={pending}
          onClick={() =>
            startTransition(async () => {
              const result = await deleteSketch(id);
              if (result?.error) setError(result.error);
            })
          }
          style={{ ...base, color: "#fff", background: "var(--error)", opacity: pending ? 0.6 : 1 }}
        >
          {pending ? "Deleting…" : "Yes, delete it"}
        </button>
        <button type="button" disabled={pending} onClick={() => setConfirming(false)}
          style={{ ...base, color: "var(--ink)", background: "transparent", border: "var(--line) solid var(--ink)" }}>
          Keep it
        </button>
      </div>
      {error ? <p role="alert" style={{ margin: 0, color: "var(--error)", fontWeight: 700 }}>{error}</p> : null}
    </div>
  );
}
