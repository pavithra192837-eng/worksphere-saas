import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../services/api";
import Sidebar from "../components/Sidebar";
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
interface DashboardReport {
  id: string;
  status:
    | "DRAFT"
    | "SUBMITTED"
    | "UNDER_REVIEW"
    | "APPROVED"
    | "REVISION_REQUESTED";
}

interface ReportStats {
  total: number;
  drafts: number;
  pending: number;
  approved: number;
  revisions: number;
}

function DashboardPage() {
  const navigate = useNavigate();

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [reportStats, setReportStats] = useState<ReportStats>({
      total: 0,
      drafts: 0,
      pending: 0,
      approved: 0,
      revisions: 0,
    });

    const [reportsLoading, setReportsLoading] = useState(true);
    const [reportsError, setReportsError] = useState("");
    useEffect(() => {
  async function fetchDashboardData() {
    try {
      // Step 1: Fetch logged-in user details
      const userResponse = await apiRequest("/auth/me");

      const currentUser: User = userResponse.user;

      setUser(currentUser);

      // Step 2: Choose API based on user role
      const endpoint =
        currentUser.role === "EMPLOYEE"
          ? "/reports/my"
          : "/reports";

      // Step 3: Fetch daily reports
      const reportResponse = await apiRequest(endpoint);

      const reports: DashboardReport[] =
        reportResponse.reports ?? [];

      // Step 4: Calculate statistics
      setReportStats({
        total: reports.length,

        drafts: reports.filter(
          (report) => report.status === "DRAFT"
        ).length,

        pending: reports.filter(
          (report) =>
            report.status === "SUBMITTED" ||
            report.status === "UNDER_REVIEW"
        ).length,

        approved: reports.filter(
          (report) => report.status === "APPROVED"
        ).length,

        revisions: reports.filter(
          (report) =>
            report.status === "REVISION_REQUESTED"
        ).length,
      });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to load dashboard data";

      // Only authentication failure should clear the token
      // A report API failure should not log out the user.
      if (!localStorage.getItem("token")) {
        setError(message);
        navigate("/login", { replace: true });
      } else {
        setReportsError(message);
      }
    } finally {
      setLoading(false);
      setReportsLoading(false);
    }
  }

  fetchDashboardData();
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
  const reportCards =
  user.role === "EMPLOYEE"
    ? [
        {
          label: "TOTAL REPORTS",
          value: reportStats.total,
          description: "Your submitted and saved reports",
        },
        {
          label: "DRAFT REPORTS",
          value: reportStats.drafts,
          description: "Reports waiting for submission",
        },
        {
          label: "PENDING REVIEW",
          value: reportStats.pending,
          description: "Reports awaiting manager review",
        },
        {
          label: "APPROVED",
          value: reportStats.approved,
          description: "Reports approved by manager",
        },
        {
          label: "REVISION REQUESTED",
          value: reportStats.revisions,
          description: "Reports requiring your attention",
        },
      ]
    : [
        {
          label: "TOTAL REPORTS",
          value: reportStats.total,
          description: "Reports in your accessible workspace",
        },
        {
          label: "PENDING REVIEWS",
          value: reportStats.pending,
          description: "Reports waiting for review",
        },
        {
          label: "APPROVED",
          value: reportStats.approved,
          description: "Successfully approved reports",
        },
        {
          label: "REVISION REQUESTED",
          value: reportStats.revisions,
          description: "Reports returned for correction",
        },
      ];
  return (
    <div className="dashboard-layout">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed((prev) => !prev)}
        userRole={user.role}
        onLogout={handleLogout}
      />

      {/* Main content */}
      <main className="dashboard-main">

        {/* Topbar */}
        <header className="dashboard-topbar">
          <div>
            <p className="topbar-label">WORKSPACE / OVERVIEW</p>
            <h2>Overview</h2>
          </div>

          <div className="topbar-user">
            <div className="user-avatar">
              {user.name.charAt(0).toUpperCase()}
            </div>

            <div className="topbar-user-details">
              <strong>{user.name}</strong>
              <span>{user.role.replace("_", " ")}</span>
            </div>
          </div>
        </header>

        <div className="dashboard-content">

          {/* Welcome section */}
          <section className="dashboard-welcome">
            <div>
              <span className="welcome-eyebrow">YOUR WORKSPACE</span>

              <h1>Welcome back, {user.name}!</h1>

              <p>
                Here's your company workspace at a glance.
                Manage your people and keep your operations organized.
              </p>
            </div>

            <div className="welcome-decoration">
              <span>W</span>
            </div>
          </section>

          {/* Overview cards */}
          <section className="overview-grid">

            <article className="overview-card">
              <span className="overview-card-label">COMPANY</span>
              <h3>{user.company.companyName}</h3>
              <p>Registered workspace</p>
            </article>

            <article className="overview-card">
              <span className="overview-card-label">ACCOUNT ROLE</span>
              <h3>{user.role.replace("_", " ")}</h3>
              <p>Your current access role</p>
            </article>

            <article className="overview-card">
              <span className="overview-card-label">EMPLOYEE ID</span>
              <h3>{user.employeeId || "Not assigned"}</h3>
              <p>Account identification</p>
            </article>

          </section>
          {/* Report statistics */}
          {/* Daily Reports Statistics */}
          <section className="report-stats-section">
            <div className="section-heading">
              <div>
                <h2>Daily Reports Overview</h2>
                <p>
                  {user.role === "EMPLOYEE"
                    ? "Track your daily work reports"
                    : "Monitor daily work reports and reviews"}
                </p>
              </div>

              <span className="section-badge">
                {user.role === "EMPLOYEE"
                  ? "My Reports"
                  : "Team Reports"}
              </span>
            </div>

            {reportsLoading ? (
              <p className="reports-loading">
                Loading report statistics...
              </p>
            ) : reportsError ? (
              <p className="reports-error">{reportsError}</p>
            ) : (
              <div className="report-stats-grid">
                {reportCards.map((card) => (
                  <article
                    className="report-stat-card"
                    key={card.label}
                  >
                    <span className="report-stat-label">
                      {card.label}
                    </span>

                    <h3>{card.value}</h3>

                    <p>{card.description}</p>
                  </article>
                ))}
              </div>
            )}

            <button
              className="dashboard-reports-link"
              onClick={() =>
                navigate(
                  user.role === "EMPLOYEE"
                    ? "/daily-reports"
                    : "/team-reports"
                )
              }
            >
              {user.role === "EMPLOYEE"
                ? "View My Reports"
                : "View Team Reports"}

              <span>→</span>
            </button>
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
