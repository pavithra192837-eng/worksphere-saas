
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../services/api";
import "./DashboardPage.css";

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

function DashboardPage() {
  const navigate = useNavigate();

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchUser() {
      try {
        const response = await apiRequest("/auth/me");
        setUser(response.user);
      } catch (err) {
        localStorage.removeItem("token");
        setError(
          err instanceof Error ? err.message : "Authentication failed"
        );
        navigate("/login", { replace: true });
      } finally {
        setLoading(false);
      }
    }

    fetchUser();
  }, [navigate]);

  function handleLogout() {
    localStorage.removeItem("token");
    navigate("/login", { replace: true });
  }

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Loading your workspace...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="dashboard-loading">
        {error || "Unable to load user details."}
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

      {/* Sidebar */}
      <aside className="dashboard-sidebar">
        <div className="sidebar-brand">
          <div className="brand-icon">W</div>
          <span>WorkSphere</span>
        </div>

        <p className="sidebar-label">WORKSPACE</p>

        <nav className="sidebar-nav">
          <a href="#overview" className="nav-item active">
            <span className="nav-icon">⌂</span>
            Overview
          </a>

          <a href="#profile" className="nav-item">
            <span className="nav-icon">♙</span>
            My Profile
          </a>

          <a href="#company" className="nav-item">
            <span className="nav-icon">▣</span>
            Company Profile
          </a>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <div className="user-avatar">{initials}</div>
            <div className="sidebar-user-info">
              <strong>{user.name}</strong>
              <span>{formattedRole}</span>
            </div>
          </div>

          <button
            className="sidebar-logout"
            onClick={handleLogout}
          >
            <span>↪</span> Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="dashboard-main">

        {/* Topbar */}
        <header className="dashboard-topbar">
          <div>
            <span className="topbar-label">WORKSPACE / OVERVIEW</span>
            <h1>Dashboard</h1>
          </div>

          <div className="topbar-profile">
            <div className="user-avatar">{initials}</div>
            <div>
              <strong>{user.name}</strong>
              <span>{formattedRole}</span>
            </div>
          </div>
        </header>

        <div className="dashboard-content">

          {/* Welcome section */}
          <section className="welcome-section" id="overview">
            <div>
              <p className="welcome-label">YOUR WORKSPACE</p>
              <h2>Welcome back, {user.name}!</h2>
              <p>
                Your company workspace is ready. Here's your account overview.
              </p>
            </div>

            <div className="welcome-decoration">W</div>
          </section>

          {/* Overview cards */}
          <section className="overview-grid">

            <div className="overview-card">
              <div className="overview-card-top">
                <span>COMPANY</span>
                <span className="overview-icon purple">▣</span>
              </div>
              <h3>{user.company.companyName}</h3>
              <p>Registered workspace</p>
            </div>

            <div className="overview-card">
              <div className="overview-card-top">
                <span>ACCOUNT ROLE</span>
                <span className="overview-icon blue">♙</span>
              </div>
              <h3>{formattedRole}</h3>
              <p>Your current access role</p>
            </div>

            <div className="overview-card">
              <div className="overview-card-top">
                <span>EMPLOYEE ID</span>
                <span className="overview-icon orange">#</span>
              </div>
              <h3>{user.employeeId || "Not assigned"}</h3>
              <p>Account identification</p>
            </div>

          </section>

          {/* Profile and company details */}
          <section className="details-section" id="profile">

            <div className="section-heading">
              <div>
                <h2>Account Information</h2>
                <p>Your personal account details</p>
              </div>
              <span className="section-badge">My Profile</span>
            </div>

            <div className="details-card">
              <div className="profile-heading">
                <div className="profile-avatar">{initials}</div>
                <div>
                  <h3>{user.name}</h3>
                  <p>{formattedRole}</p>
                </div>
              </div>

              <div className="details-divider"></div>

              <div className="details-grid">
                <div className="detail-item">
                  <span>Full Name</span>
                  <strong>{user.name}</strong>
                </div>

                <div className="detail-item">
                  <span>Email Address</span>
                  <strong>{user.email}</strong>
                </div>

                <div className="detail-item">
                  <span>Role</span>
                  <strong>{formattedRole}</strong>
                </div>

                <div className="detail-item">
                  <span>Employee ID</span>
                  <strong>{user.employeeId || "Not assigned"}</strong>
                </div>
              </div>
            </div>
          </section>

          <section className="details-section" id="company">

            <div className="section-heading">
              <div>
                <h2>Company Information</h2>
                <p>Details of your registered workspace</p>
              </div>
              <span className="section-badge">Company Profile</span>
            </div>

            <div className="details-card">
              <div className="company-heading">
                <div className="company-icon">W</div>
                <div>
                  <h3>{user.company.companyName}</h3>
                  <p>WorkSphere registered company</p>
                </div>
              </div>

              <div className="details-divider"></div>

              <div className="details-grid">
                <div className="detail-item">
                  <span>Company Name</span>
                  <strong>{user.company.companyName}</strong>
                </div>

                <div className="detail-item">
                  <span>Company Email</span>
                  <strong>{user.company.companyEmail}</strong>
                </div>
              </div>
            </div>
          </section>

          <footer className="dashboard-footer">
            <span>© 2026 WorkSphere</span>
            <span>Company Operations Management Platform</span>
          </footer>

        </div>
      </main>
    </div>
  );
}

export default DashboardPage;
