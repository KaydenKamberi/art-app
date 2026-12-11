"use client";

import { useState, useTransition } from "react";
import { DetailsFields } from "../../details-fields";
import { updateSketch } from "../../actions";
import { validateDetails, type SketchDetails } from "@/lib/journal";

export function EditForm({ id, initial }: { id: string; initial: SketchDetails }) {
  const [details, setDetails] = useState<SketchDetails>(initial);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function save() {
    setError(null);
    const checked = validateDetails(details);
    if (!checked.ok) {
      setError(checked.error);
      return;
    }
    startTransition(async () => {
      const result = await updateSketch(id, checked.value);
      if (result?.error) setError(result.error);
    });
  }

  return (
    <div style={{ display: "grid", gap: 18 }}>
      <DetailsFields value={details} onChange={setDetails} disabled={pending} />
      {error ? <p role="alert" style={{ margin: 0, color: "var(--error)", fontWeight: 700 }}>{error}</p> : null}
      <button
        type="button"
        onClick={save}
        disabled={pending}
        style={{ minHeight: 56, font: "800 17px var(--font-body), sans-serif", color: "var(--button-text)", background: "var(--button-bg)", border: 0, borderRadius: "var(--wobble)", cursor: pending ? "wait" : "pointer", opacity: pending ? 0.6 : 1 }}
      >
        {pending ? "Saving…" : "Save changes"}
      </button>
    </div>
  );
}
