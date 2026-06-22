import { useState, useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { ToastProvider } from "./context/ToastContext";
import ToastContainer from "./components/ToastContainer";
import Navbar from "./components/Navbar";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import Sales from "./pages/Sales";
import Reports from "./pages/Reports";
import ActivityLog from "./pages/ActivityLog";
import Login from "./pages/Login";
import Users from "./pages/Users";
import ChangePassword from "./pages/ChangePassword";
import Unauthorized from "./pages/Unauthorized";

function getUser() {
  try {
    const data = localStorage.getItem("user");
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

const ROLE_HIERARCHY = { owner: 3, manager: 2, cashier: 1 };

function RequireAuth({ children, roles }) {
  const user = getUser();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && roles.length > 0) {
    const userLevel = ROLE_HIERARCHY[user.role] || 0;
    const minLevel = Math.min(...roles.map((r) => ROLE_HIERARCHY[r] || 0));
    if (userLevel < minLevel) return <Navigate to="/unauthorized" replace />;
  }
  return children;
}

function App() {
  const [user, setUser] = useState(getUser());

  useEffect(() => {
    const handler = () => setUser(getUser());
    window.addEventListener("auth:logout", handler);
    window.addEventListener("storage", handler);
    return () => {
      window.removeEventListener("auth:logout", handler);
      window.removeEventListener("storage", handler);
    };
  }, []);

  return (
    <ToastProvider>
      <div style={{ display: "flex", width: "100%", minHeight: "100vh", flexDirection: "column" }}>
        {user && <Navbar />}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
          <Routes>
            <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
            <Route path="/unauthorized" element={<Unauthorized />} />
            <Route path="/" element={<RequireAuth roles={["owner", "manager", "cashier"]}><Dashboard /></RequireAuth>} />
            <Route path="/products" element={<RequireAuth roles={["owner", "manager", "cashier"]}><Products /></RequireAuth>} />
            <Route path="/sales" element={<RequireAuth roles={["owner", "manager", "cashier"]}><Sales /></RequireAuth>} />
            <Route path="/reports" element={<RequireAuth roles={["owner", "manager"]}><Reports /></RequireAuth>} />
            <Route path="/log" element={<RequireAuth roles={["owner"]}><ActivityLog /></RequireAuth>} />
            <Route path="/users" element={<RequireAuth roles={["owner"]}><Users /></RequireAuth>} />
            <Route path="/change-password" element={<RequireAuth roles={["owner", "manager", "cashier"]}><ChangePassword /></RequireAuth>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </div>
      <ToastContainer />
    </ToastProvider>
  );
}

export default App;
