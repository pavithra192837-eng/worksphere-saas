
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, LockKeyhole, ShieldCheck } from "lucide-react";
import { apiRequest } from "../services/api";
import Sidebar from "../components/Sidebar";
import "./ChangePasswordPage.css";

function ChangePasswordPage() {
  const navigate = useNavigate();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  function togglePassword(field: keyof typeof showPasswords) {
    setShowPasswords((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (formData.newPassword.length < 8) {
      setError("New password must contain at least 8 characters.");
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      setError("New password and confirm password do not match.");
      return;
    }

    if (formData.currentPassword === formData.newPassword) {
      setError("New password must be different from current password.");
      return;
    }

    try {
      setLoading(true);

      const response = await apiRequest("/users/change-password", {
        method: "POST",
        body: JSON.stringify(formData),
      });

      setSuccess(response.message || "Password changed successfully.");
      localStorage.setItem("mustChangePassword", "false");

      setTimeout(() => {
      navigate("/dashboard", { replace: true });
      }, 1200);
      setFormData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to change password."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem("token");
    navigate("/login", { replace: true });
  }

  return (
    <div className="dashboard-layout">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed((prev) => !prev)}
        userRole={localStorage.getItem("userRole") || "EMPLOYEE"}
        onLogout={handleLogout}
      />

      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <div>
            <p className="topbar-label">WORKSPACE / SECURITY</p>
            <h2>Change Password</h2>
          </div>
        </header>

        <div className="password-content">
          <section className="password-intro">
            <span>ACCOUNT SECURITY</span>
            <h1>Change your password</h1>
            <p>
              Keep your WorkSphere account secure by using a strong,
              unique password.
            </p>
          </section>

          <section className="password-card">
            <div className="password-card-heading">
              <div className="password-icon">
                <LockKeyhole size={22} />
              </div>
              <div>
                <h3>Password settings</h3>
                <p>Enter your current password and choose a new one.</p>
              </div>
            </div>

            {error && (
              <div className="password-alert password-alert-error">
                {error}
              </div>
            )}

            {success && (
              <div className="password-alert password-alert-success">
                <ShieldCheck size={17} />
                {success}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="password-field">
                <label htmlFor="currentPassword">Current Password</label>
                <div className="password-input-wrapper">
                  <input
                    id="currentPassword"
                    name="currentPassword"
                    type={showPasswords.current ? "text" : "password"}
                    value={formData.currentPassword}
                    onChange={handleChange}
                    placeholder="Enter current password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => togglePassword("current")}
                    aria-label="Toggle current password visibility"
                  >
                    {showPasswords.current ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className="password-field">
                <label htmlFor="newPassword">New Password</label>
                <div className="password-input-wrapper">
                  <input
                    id="newPassword"
                    name="newPassword"
                    type={showPasswords.new ? "text" : "password"}
                    value={formData.newPassword}
                    onChange={handleChange}
                    placeholder="Enter new password"
                    minLength={8}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => togglePassword("new")}
                    aria-label="Toggle new password visibility"
                  >
                    {showPasswords.new ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                <small>Minimum 8 characters</small>
              </div>

              <div className="password-field">
                <label htmlFor="confirmPassword">Confirm New Password</label>
                <div className="password-input-wrapper">
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showPasswords.confirm ? "text" : "password"}
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Confirm your new password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => togglePassword("confirm")}
                    aria-label="Toggle confirm password visibility"
                  >
                    {showPasswords.confirm ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="password-submit-button"
                disabled={loading}
              >
                {loading ? "Updating Password..." : "Update Password"}
              </button>
            </form>
          </section>

          <div className="password-security-note">
            <ShieldCheck size={19} />
            <p>Your password is securely hashed before being stored.</p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default ChangePasswordPage;
