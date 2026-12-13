import { LoginForm } from "./login-form";

export const metadata = { title: "Log in · Sketch Practice" };

export default function LoginPage() {
  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "32px 16px",
      }}
    >
      <div style={{ width: "100%", maxWidth: 360, position: "relative" }}>
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            top: -12,
            left: "50%",
            width: 96,
            height: 24,
            marginLeft: -48,
            background: "rgba(155,190,170,0.75)",
            transform: "rotate(-3deg)",
            zIndex: 1,
          }}
        />
        <div
          style={{
            padding: "32px 22px 26px",
            background: "var(--paper-raised)",
            border: "var(--line) solid var(--ink)",
            transform: "rotate(-0.6deg)",
            boxShadow: "3px 4px 0 rgba(46,42,38,0.12)",
          }}
        >
          <h1 style={{ fontSize: 46, margin: "0 0 4px" }}>Sketch Practice</h1>
          <p style={{ margin: "0 0 22px", color: "var(--graphite)" }}>
            Your private sketchbook. Log in to keep the flame lit.
          </p>
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
