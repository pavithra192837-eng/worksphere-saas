
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Mail, Building2, BriefcaseBusiness, Hash, UserRound } from "lucide-react";
import { apiRequest } from "../services/api";
import Sidebar from "../components/Sidebar";
import "./ProfilePage.css";

interface User {
  id: string;
  name: string;
  email: string;
  employeeId: string | null;
  role: string;
  companyId: string;
  company: {
    companyName: string;
    companyEmail: string;
  };
}

function ProfilePage() {
  const navigate = useNavigate();

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    async function fetchProfile() {
      try {
        const response = await apiRequest("/auth/me");
        setUser(response.user);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load profile"
        );
        localStorage.removeItem("token");
        navigate("/login", { replace: true });
      } finally {
        setLoading(false);
      }
    }

    fetchProfile();
  }, [navigate]);

  function handleLogout() {
    localStorage.removeItem("token");
    navigate("/login", { replace: true });
  }

  if (loading) {
    return (
      <div className="profile-loading">
        <div className="loading-spinner"></div>
        <p>Loading your profile...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="profile-loading">
        {error || "Unable to load profile."}
      </div>
    );
  }

  const initials = user.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  const formattedRole = user.role.replaceAll("_", " ");

  return (
    <div className="dashboard-layout">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed((prev) => !prev)}
        userRole={user.role}
        onLogout={handleLogout}
      />

      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <div>
            <p className="topbar-label">WORKSPACE / ACCOUNT</p>
            <h2>My Profile</h2>
          </div>

          <div className="topbar-user">
            <div className="user-avatar">
              {user.name.charAt(0).toUpperCase()}
            </div>

            <div className="topbar-user-details">
              <strong>{user.name}</strong>
              <span>{formattedRole}</span>
            </div>
          </div>
        </header>

        <div className="profile-content">
          <section className="profile-intro">
            <div>
              <span className="profile-eyebrow">ACCOUNT MANAGEMENT</span>
              <h1>My Profile</h1>
              <p>
                View your personal details and company account information.
              </p>
            </div>
          </section>

          <section className="profile-main-card">
            <div className="profile-identity">
              <div className="profile-large-avatar">{initials}</div>

              <div>
                <h2>{user.name}</h2>
                <p>{user.email}</p>
                <span className="profile-role-badge">{formattedRole}</span>
              </div>
            </div>

            <div className="profile-card-divider"></div>

            <div className="profile-section-heading">
              <UserRound size={19} />
              <h3>Personal Information</h3>
            </div>

            <div className="profile-details-grid">
              <div className="profile-detail">
                <span>Full Name</span>
                <strong>{user.name}</strong>
              </div>

              <div className="profile-detail">
                <span>Email Address</span>
                <strong>
                  <Mail size={15} />
                  {user.email}
                </strong>
              </div>

              <div className="profile-detail">
                <span>Employee ID</span>
                <strong>
                  <Hash size={15} />
                  {user.employeeId || "Not assigned"}
                </strong>
              </div>

              <div className="profile-detail">
                <span>Account Role</span>
                <strong>
                  <BriefcaseBusiness size={15} />
                  {formattedRole}
                </strong>
              </div>
            </div>
          </section>

          <section className="profile-main-card">
            <div className="profile-section-heading">
              <Building2 size={19} />
              <h3>Company Information</h3>
            </div>

            <div className="profile-details-grid">
              <div className="profile-detail">
                <span>Company Name</span>
                <strong>{user.company.companyName}</strong>
              </div>

              <div className="profile-detail">
                <span>Company Email</span>
                <strong>
                  <Mail size={15} />
                  {user.company.companyEmail}
                </strong>
              </div>
            </div>
          </section>

          <footer className="profile-footer">
            © 2026 WorkSphere · Company Operations Management Platform
          </footer>
        </div>
      </main>
    </div>
  );
}

export default ProfilePage;
