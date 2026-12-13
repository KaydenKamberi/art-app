"use client";

import { useActionState } from "react";
import { signIn, type LoginState } from "./actions";

const initial: LoginState = { error: null, email: "" };

const fieldStyle: React.CSSProperties = {
  width: "100%",
  height: 48,
  padding: "0 14px",
  font: "600 16px var(--font-body), sans-serif",
  color: "var(--ink)",
  background: "var(--paper-raised)",
  border: "var(--line) solid var(--ink)",
  borderRadius: "var(--wobble-alt)",
  outline: "none",
};

export function LoginForm() {
  const [state, formAction, pending] = useActionState(signIn, initial);

  return (
    <form action={formAction} style={{ display: "grid", gap: 14 }}>
      <label style={{ display: "grid", gap: 6, fontWeight: 700 }}>
        Email
        <input
          name="email"
          type="email"
          autoComplete="email"
          required
          defaultValue={state.email}
          key={state.email}
          style={fieldStyle}
        />
      </label>
      <label style={{ display: "grid", gap: 6, fontWeight: 700 }}>
        Password
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          style={fieldStyle}
        />
      </label>

      {state.error ? (
        <p role="alert" style={{ margin: 0, color: "var(--error)", fontWeight: 700 }}>
          {state.error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        style={{
          height: 52,
          marginTop: 4,
          font: "800 17px var(--font-body), sans-serif",
          color: "var(--button-text)",
          background: "var(--button-bg)",
          border: 0,
          borderRadius: "var(--wobble)",
          cursor: pending ? "wait" : "pointer",
          opacity: pending ? 0.7 : 1,
        }}
      >
        {pending ? "Opening your sketchbook…" : "Log in"}
      </button>
    </form>
  );
}
