"use client";

import {
  MINUTE_PRESETS,
  NOTE_MAX,
  PRACTICE_TYPES,
  SUBJECT_TAGS,
  type SketchDetails,
  todayInLA,
} from "@/lib/journal";

const label: React.CSSProperties = { fontWeight: 800, fontSize: 15 };
const field: React.CSSProperties = {
  width: "100%",
  minHeight: 46,
  padding: "0 12px",
  font: "600 16px var(--font-body), sans-serif",
  color: "var(--ink)",
  background: "var(--paper-raised)",
  border: "var(--line) solid var(--ink)",
  borderRadius: "var(--wobble-alt)",
};

function Chip({
  selected,
  onClick,
  children,
  disabled,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={disabled}
      onClick={onClick}
      style={{
        minHeight: 40,
        padding: "0 14px",
        font: `${selected ? 800 : 700} 14px var(--font-body), sans-serif`,
        color: selected ? "var(--button-text)" : "var(--ink)",
        background: selected ? "var(--button-bg)" : "var(--paper-raised)",
        border: "var(--line) solid var(--ink)",
        borderRadius: "var(--wobble)",
        cursor: disabled ? "default" : "pointer",
      }}
    >
      {children}
    </button>
  );
}

// The journal details for a sketch: date, practice type, subject tags, time, note.
export function DetailsFields({
  value,
  onChange,
  disabled,
}: {
  value: SketchDetails;
  onChange: (next: SketchDetails) => void;
  disabled?: boolean;
}) {
  const set = <K extends keyof SketchDetails>(key: K, v: SketchDetails[K]) => onChange({ ...value, [key]: v });

  return (
    <fieldset disabled={disabled} style={{ border: 0, padding: 0, margin: 0, display: "grid", gap: 18 }}>
      <label style={{ display: "grid", gap: 6 }}>
        <span style={label}>Day you drew it</span>
        <input
          type="date"
          name="drawing_date"
          value={value.drawing_date}
          max={todayInLA()}
          onChange={(e) => set("drawing_date", e.target.value)}
          style={field}
        />
      </label>

      <div style={{ display: "grid", gap: 8 }}>
        <span style={label} id="practice-label">Practice</span>
        <div role="group" aria-labelledby="practice-label" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {PRACTICE_TYPES.map((p) => (
            <Chip key={p.value} selected={value.practice_type === p.value} onClick={() => set("practice_type", p.value)}>
              {p.label}
            </Chip>
          ))}
        </div>
      </div>

      <div style={{ display: "grid", gap: 8 }}>
        <span style={label} id="tags-label">What&apos;s in it? <span style={{ fontWeight: 600, color: "var(--graphite)" }}>(pick any)</span></span>
        <div role="group" aria-labelledby="tags-label" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {SUBJECT_TAGS.map((t) => {
            const on = value.tags.includes(t);
            return (
              <Chip key={t} selected={on} onClick={() => set("tags", on ? value.tags.filter((x) => x !== t) : [...value.tags, t])}>
                {t}
              </Chip>
            );
          })}
        </div>
      </div>

      <div style={{ display: "grid", gap: 8 }}>
        <span style={label} id="minutes-label">Time spent</span>
        <div role="group" aria-labelledby="minutes-label" style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
          {MINUTE_PRESETS.map((m) => (
            <Chip key={m} selected={value.minutes_spent === m} onClick={() => set("minutes_spent", value.minutes_spent === m ? null : m)}>
              {m === 60 ? "1 hr" : `${m} min`}
            </Chip>
          ))}
          <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <input
              type="number"
              name="minutes_spent"
              inputMode="numeric"
              min={0}
              max={1440}
              step={1}
              aria-label="Minutes spent"
              placeholder="other"
              value={value.minutes_spent ?? ""}
              onChange={(e) => set("minutes_spent", e.target.value === "" ? null : Number(e.target.value))}
              style={{ ...field, width: 96 }}
            />
            <span style={{ color: "var(--graphite)", fontWeight: 700 }}>min</span>
          </label>
        </div>
      </div>

      <label style={{ display: "grid", gap: 6 }}>
        <span style={label}>Note <span style={{ fontWeight: 600, color: "var(--graphite)" }}>(optional)</span></span>
        <textarea
          name="note"
          rows={3}
          maxLength={NOTE_MAX}
          placeholder="What went well? What to try next time?"
          value={value.note}
          onChange={(e) => set("note", e.target.value)}
          style={{ ...field, padding: "10px 12px", minHeight: 90, resize: "vertical", lineHeight: 1.4 }}
        />
      </label>
    </fieldset>
  );
}
