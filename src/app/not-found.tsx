export default function NotFound() {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "60vh", gap: "16px", textAlign: "center", padding: "20px" }}>
      <div style={{ fontSize: "64px" }}>🔍</div>
      <h1 style={{ margin: 0, fontSize: "28px" }}>Page Not Found</h1>
      <p style={{ color: "#666", margin: 0 }}>The page you're looking for doesn't exist or has been moved.</p>
      <a href="/" style={{ padding: "10px 24px", background: "#0f766e", color: "#fff", borderRadius: "8px", textDecoration: "none", fontWeight: 600 }}>
        ← Go Home
      </a>
    </div>
  );
}
