import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  let user = null;
  try {
    const data = localStorage.getItem("user");
    if (data) user = JSON.parse(data);
  } catch {}

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const isActive = (path) => location.pathname === path;
  const linkStyle = (path) => ({
    ...styles.link,
    background: isActive(path) ? "rgba(59,130,246,0.15)" : "transparent",
    color: isActive(path) ? "#38bdf8" : "#cbd5e1",
  });

  const navItems = [
    { to: "/", label: "Dashboard", roles: ["owner", "manager", "cashier"] },
    { to: "/products", label: "Products", roles: ["owner", "manager", "cashier"] },
    { to: "/sales", label: "Sales", roles: ["owner", "manager", "cashier"] },
    { to: "/reports", label: "Reports", roles: ["owner", "manager"] },
    { to: "/log", label: "Activity Log", roles: ["owner"] },
    { to: "/users", label: "Users", roles: ["owner"] },
  ];

  const visibleItems = navItems.filter((item) => user && item.roles.includes(user.role));

  return (
    <nav style={styles.nav}>
      <div style={styles.left}>
        <div style={styles.logo}>Smart Inventory</div>
        <div className={`nav-links${menuOpen ? " nav-links-open" : ""}`} style={styles.links}>
          {visibleItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              style={linkStyle(item.to)}
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>

      <div style={styles.right}>
        <div style={styles.userBox}>
          <span style={styles.userName}>{user?.username}</span>
          <span style={{
            ...styles.role,
            background: user?.role === "owner" ? "#f59e0b" : user?.role === "manager" ? "#8b5cf6" : "#3b82f6",
          }}>
            {user?.role}
          </span>
        </div>
        <Link to="/change-password" style={styles.changePwLink}>Password</Link>
        <button onClick={logout} style={styles.logout}>Logout</button>
        <button className="nav-hamburger" onClick={() => setMenuOpen(!menuOpen)} style={styles.hamburger}>
          <span style={{ display: "block", width: 20, height: 2, background: "#cbd5e1", margin: "3px 0", borderRadius: 1 }} />
          <span style={{ display: "block", width: 20, height: 2, background: "#cbd5e1", margin: "3px 0", borderRadius: 1 }} />
          <span style={{ display: "block", width: 20, height: 2, background: "#cbd5e1", margin: "3px 0", borderRadius: 1 }} />
        </button>
      </div>
    </nav>
  );
}

const styles = {
  nav: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "12px 20px",
    background: "#0f172a",
    color: "white",
    borderBottom: "1px solid #334155",
    position: "sticky",
    top: 0,
    zIndex: 1000,
    flexWrap: "wrap",
    gap: "8px",
  },
  left: {
    display: "flex",
    alignItems: "center",
    gap: "20px",
    flexWrap: "wrap",
  },
  logo: {
    fontSize: "18px",
    fontWeight: "bold",
    color: "#38bdf8",
    whiteSpace: "nowrap",
  },
  links: {
    display: "flex",
    gap: "10px",
    flexWrap: "wrap",
  },
  link: {
    textDecoration: "none",
    fontSize: "14px",
    padding: "6px 10px",
    borderRadius: "6px",
    transition: "0.2s",
    whiteSpace: "nowrap",
  },
  right: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    flexWrap: "wrap",
  },
  userBox: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  userName: {
    fontSize: "14px",
    color: "#e2e8f0",
  },
  role: {
    fontSize: "11px",
    padding: "3px 8px",
    borderRadius: "999px",
    color: "white",
    fontWeight: "bold",
  },
  changePwLink: {
    color: "#94a3b8",
    textDecoration: "none",
    fontSize: "13px",
    padding: "6px 10px",
    borderRadius: "6px",
    transition: "0.2s",
    whiteSpace: "nowrap",
  },
  logout: {
    background: "#ef4444",
    color: "white",
    border: "none",
    padding: "6px 12px",
    borderRadius: "6px",
    cursor: "pointer",
    fontSize: "13px",
  },
  hamburger: {
    display: "none",
    background: "none",
    border: "none",
    cursor: "pointer",
    padding: "4px",
  },
};

export default Navbar;
