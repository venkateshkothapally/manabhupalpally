"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "60vh", gap: "16px", textAlign: "center", padding: "20px" }}>
      <div style={{ fontSize: "64px" }}>⚠️</div>
      <h1 style={{ margin: 0, fontSize: "24px" }}>Something went wrong</h1>
      <p style={{ color: "#666", margin: 0 }}>An unexpected error occurred. Please try again.</p>
      <button onClick={reset} style={{ padding: "10px 24px", background: "#0f766e", color: "#fff", borderRadius: "8px", border: "none", cursor: "pointer", fontWeight: 600 }}>
        Try Again
      </button>
    </div>
  );
}
