import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authApi } from "../api/auth";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async () => {
    if (!username || !password) {
      setError("Username and password are required");
      return;
    }
    try {
      setError("");
      setLoading(true);
      const res = await authApi.login(username, password);
      const { token, user: userData } = res.data;
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(userData));
      navigate("/");
    } catch (err) {
      if (err.response?.status === 429) {
        setError("Too many login attempts. Please try again later.");
      } else {
        setError(err.response?.data?.error || "Login failed");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleLogin();
  };

  return (
    <div style={{
      flex: 1, display: "flex", justifyContent: "center", alignItems: "center",
      background: "var(--bg-primary)", minHeight: "100vh",
      position: "relative", overflow: "hidden",
    }}>
      <div style={{
        position: "absolute", top: "-50%", left: "-50%",
        width: "200%", height: "200%",
        background: "radial-gradient(ellipse at 30% 50%, rgba(59,130,246,0.06) 0%, transparent 60%), radial-gradient(ellipse at 70% 50%, rgba(6,182,212,0.04) 0%, transparent 60%)",
        pointerEvents: "none",
      }} />
      <div style={{
        padding: "40px 36px",
        background: "var(--bg-secondary)",
        borderRadius: "var(--radius-xl)",
        width: "360px",
        border: "1px solid var(--border-color)",
        textAlign: "center",
        position: "relative",
        animation: "scaleIn 0.3s ease",
        boxShadow: "var(--shadow-lg)",
      }}>
        <div style={{
          width: 56, height: 56, borderRadius: "var(--radius-lg)",
          background: "linear-gradient(135deg, var(--accent-primary), var(--accent-cyan))",
          display: "flex", alignItems: "center", justifyContent: "center",
          margin: "0 auto 16px", fontSize: 24, color: "white", fontWeight: 700,
        }}>
          S
        </div>
        <h2 style={{
          marginBottom: 4, fontSize: "1.25rem",
          fontWeight: 700, color: "var(--text-primary)",
        }}>
          Smart Inventory
        </h2>
        <p style={{
          color: "var(--text-muted)", fontSize: 14, marginBottom: 28,
        }}>
          Sign in to your account
        </p>

        {error && (
          <p style={{
            color: "var(--accent-danger)", fontSize: 13, marginBottom: 16,
            background: "rgba(239, 68, 68, 0.1)", padding: "10px 12px",
            borderRadius: "var(--radius-md)", border: "1px solid rgba(239,68,68,0.2)",
          }}>
            {error}
          </p>
        )}

        <div style={{ textAlign: "left", marginBottom: 4 }}>
          <label style={{ color: "var(--text-muted)", fontSize: 13, display: "block", marginBottom: 6 }}>
            Username
          </label>
          <input
            placeholder="Enter your username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            onKeyDown={handleKeyDown}
            style={{
              width: "100%", padding: "12px 14px", marginBottom: 16,
              boxSizing: "border-box", borderRadius: "var(--radius-md)",
              border: "1px solid var(--border-color)", background: "var(--bg-primary)",
              color: "var(--text-primary)", fontSize: 14,
              transition: "all var(--transition-fast)",
            }}
          />
        </div>

        <div style={{ textAlign: "left", marginBottom: 4 }}>
          <label style={{ color: "var(--text-muted)", fontSize: 13, display: "block", marginBottom: 6 }}>
            Password
          </label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={handleKeyDown}
            style={{
              width: "100%", padding: "12px 14px", marginBottom: 8,
              boxSizing: "border-box", borderRadius: "var(--radius-md)",
              border: "1px solid var(--border-color)", background: "var(--bg-primary)",
              color: "var(--text-primary)", fontSize: 14,
              transition: "all var(--transition-fast)",
            }}
          />
        </div>

        <button
          onClick={handleLogin}
          disabled={loading}
          style={{
            width: "100%", padding: "12px", marginTop: 16,
            background: loading ? "var(--accent-primary-hover)" : "var(--accent-primary)",
            color: "white", border: "none", borderRadius: "var(--radius-md)",
            cursor: loading ? "not-allowed" : "pointer", fontWeight: 600,
            fontSize: 14, transition: "all var(--transition-fast)",
            opacity: loading ? 0.7 : 1,
          }}
          onMouseEnter={(e) => { if (!loading) e.currentTarget.style.background = "var(--accent-primary-hover)" }}
          onMouseLeave={(e) => { if (!loading) e.currentTarget.style.background = "var(--accent-primary)" }}
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </div>
    </div>
  );
}

export default Login;
