export default function Home() {
  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 16,
        padding: "32px 16px",
        textAlign: "center",
      }}
    >
      <svg width="96" height="114" viewBox="0 0 64 76" role="img" aria-label="Sketch of a flame">
        <path
          d="M32 3c3 11 20 18 20 40a20 20 0 0 1-40 0c0-11 6-18 10-25 1.5 7 5 11 10 11-3-10-3-17 0-26z"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinejoin="round"
          strokeDasharray="6 4"
        />
      </svg>
      <h1 style={{ fontSize: 56, margin: 0 }}>Sketch Practice</h1>
      <p style={{ margin: 0, color: "var(--graphite)", fontSize: 17, maxWidth: 320 }}>
        Checkpoint 1: the app is live. Practice, journal and streaks are on the way.
      </p>
    </main>
  );
}
