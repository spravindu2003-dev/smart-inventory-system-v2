import { useState } from "react";
import { authApi } from "../api/auth";
import { useToast } from "../context/ToastContext";
import "../styles/ChangePassword.css";

function getStrength(password) {
  let score = 0;
  if (password.length >= 6) score++;
  if (password.length >= 10) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return score;
}

const STRENGTH_LABELS = [
  { label: "Too short", color: "#ef4444", min: 0 },
  { label: "Weak", color: "#ef4444", min: 1 },
  { label: "Fair", color: "#f97316", min: 2 },
  { label: "Good", color: "#f59e0b", min: 3 },
  { label: "Strong", color: "#22c55e", min: 5 },
  { label: "Very strong", color: "#16a34a", min: 6 },
];

function getStrengthInfo(score) {
  return STRENGTH_LABELS.filter((s) => s.min <= score).pop() || STRENGTH_LABELS[0];
}

function ChangePassword() {
  const { showToast } = useToast();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const strengthScore = getStrength(newPassword);
  const strengthInfo = getStrengthInfo(strengthScore);
  const strengthPercent = Math.min((strengthScore / 6) * 100, 100);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      showToast("All fields are required", "warning");
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast("New passwords do not match", "error");
      return;
    }
    if (newPassword.length < 6) {
      showToast("New password must be at least 6 characters", "warning");
      return;
    }
    setSubmitting(true);
    try {
      await authApi.changePassword({ currentPassword, newPassword });
      showToast("Password changed successfully", "success");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      const msg = err.response?.data?.error || "Failed to change password";
      showToast(msg, "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="change-password-page">
      <div className="change-password-container">
        <h2>Change Password</h2>
        <p className="change-password-subtitle">Update your account password</p>

        <form onSubmit={handleSubmit} className="change-password-form">
          <div className="password-field">
            <label>Current Password</label>
            <div className="password-input-wrap">
              <input
                type={showCurrent ? "text" : "password"}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
              />
              <button type="button" className="password-toggle" onClick={() => setShowCurrent(!showCurrent)}>
                {showCurrent ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <div className="password-field">
            <label>New Password</label>
            <div className="password-input-wrap">
              <input
                type={showNew ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
              />
              <button type="button" className="password-toggle" onClick={() => setShowNew(!showNew)}>
                {showNew ? "Hide" : "Show"}
              </button>
            </div>
            {newPassword && (
              <div className="password-strength">
                <div className="strength-bar">
                  <div className="strength-fill" style={{ width: `${strengthPercent}%`, background: strengthInfo.color }} />
                </div>
                <span className="strength-label" style={{ color: strengthInfo.color }}>
                  {strengthInfo.label}
                </span>
              </div>
            )}
          </div>

          <div className="password-field">
            <label>Confirm New Password</label>
            <div className="password-input-wrap">
              <input
                type={showConfirm ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
              />
              <button type="button" className="password-toggle" onClick={() => setShowConfirm(!showConfirm)}>
                {showConfirm ? "Hide" : "Show"}
              </button>
            </div>
            {confirmPassword && newPassword !== confirmPassword && (
              <span className="password-mismatch">Passwords do not match</span>
            )}
          </div>

          <button type="submit" className="change-password-btn" disabled={submitting}>
            {submitting ? "Updating..." : "Update Password"}
          </button>
        </form>
      </div>
    </main>
  );
}

export default ChangePassword;
