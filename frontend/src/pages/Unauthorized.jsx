import { Link } from "react-router-dom";

function Unauthorized() {
  return (
    <div style={{
      flex: 1, display: "flex", flexDirection: "column",
      justifyContent: "center", alignItems: "center",
      background: "var(--bg-primary)", minHeight: "100vh",
      gap: 16, color: "var(--text-primary)",
      animation: "fadeIn 0.3s ease",
    }}>
      <div style={{
        width: 64, height: 64, borderRadius: "50%",
        background: "rgba(239,68,68,0.15)",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 28,
      }}>
        &#128274;
      </div>
      <h2 style={{ fontSize: "1.5rem" }}>Access Denied</h2>
      <p style={{ color: "var(--text-muted)", fontSize: 14, maxWidth: 360, textAlign: "center" }}>
        You do not have permission to access this page. If you believe this is an error, contact the system owner.
      </p>
      <Link to="/" style={{
        padding: "10px 24px",
        background: "var(--accent-primary)",
        color: "white",
        borderRadius: "var(--radius-md)",
        textDecoration: "none",
        fontSize: 14,
        fontWeight: 600,
      }}>
        Go to Dashboard
      </Link>
    </div>
  );
}

export default Unauthorized;
