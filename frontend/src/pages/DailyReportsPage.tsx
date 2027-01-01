
import { useCallback, useEffect, useState } from "react";
import {
  FileText,
  RefreshCw,
  Plus,
  CalendarDays,
  Eye,
} from "lucide-react";

import {
  getMyReports,
} from "../services/reportService";

import type {
  DailyReport,
  ReportStatus,
} from "../services/reportService";
import { LayoutDashboard } from "lucide-react";
import { useNavigate } from "react-router-dom";
import "./DailyReportsPage.css";

function DailyReportsPage() {
  const [reports, setReports] = useState<DailyReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  // Fetch the employee's daily reports
  const loadReports = useCallback(async () => {
    try {
      const response = await getMyReports();

      setReports(response.reports);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load daily reports."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadReports();
  }, [loadReports]);

  // Display readable status labels
  const getStatusLabel = (status: ReportStatus) => {
    return status.replaceAll("_", " ");
  };

  // Apply status-specific CSS classes
  const getStatusClass = (status: ReportStatus) => {
    return `daily-report-status ${status.toLowerCase().replaceAll("_", "-")}`;
  };

  // Format report date
  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="daily-reports-page">
        <div className="daily-reports-state">
          <span className="daily-reports-loader" />
          <p>Loading your daily reports...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="daily-reports-page">
        <div className="daily-reports-state daily-reports-error">
          <p>{error}</p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              void loadReports();
            }}
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="daily-reports-page">
      <header className="daily-reports-header">
        <div>
            <button
            type="button"
            className="back-button"
            onClick={() => navigate("/dashboard")}
            >
            <LayoutDashboard size={18} />
            Back to Dashboard
            </button>
          <div className="daily-reports-eyebrow">
            WORKSPACE / OPERATIONS
          </div>

          <h1>Daily Work Reports</h1>

          <p>
            Track your daily activities, document completed tasks and
            submit work updates for manager review.
          </p>
        </div>

        <div className="daily-reports-header-actions">
          <button
            type="button"
            className="daily-reports-refresh-btn"
            onClick={() => {
              setLoading(true);
              void loadReports();
            }}
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            type="button"
            className="daily-reports-create-btn"
            onClick={() => navigate("/daily-reports/create")}
          >
            <Plus size={17} />
            Create Report
          </button>
        </div>
      </header>

      <section className="daily-reports-section">
        <div className="daily-reports-section-heading">
          <div>
            <h2>Report History</h2>
            <p>{reports.length} reports found</p>
          </div>

          <FileText size={22} />
        </div>

        {reports.length === 0 ? (
          <div className="daily-reports-empty">
            <CalendarDays size={34} />
            <h3>No daily reports yet</h3>
            <p>
              Start by creating your first daily work report.
            </p>

            <button
              type="button"
              onClick={() => navigate("/daily-reports/create")}
            >
              <Plus size={16} />
              Create Your First Report
            </button>
          </div>
        ) : (
          <div className="daily-reports-table-wrapper">
            <table className="daily-reports-table">
              <thead>
                <tr>
                  <th>Report Date</th>
                  <th>Work Summary</th>
                  <th>Status</th>
                  <th>Manager Feedback</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {reports.map((report) => (
                  <tr key={report.id}>
                    <td>
                      <span className="daily-reports-date">
                        {formatDate(report.reportDate)}
                      </span>
                    </td>

                    <td>
                      <span className="daily-reports-summary">
                        {report.workSummary || "Not provided"}
                      </span>
                    </td>

                    <td>
                      <span className={getStatusClass(report.status)}>
                        {getStatusLabel(report.status)}
                      </span>
                    </td>

                    <td>
                      <span className="daily-reports-feedback">
                        {report.managerFeedback || "—"}
                      </span>
                    </td>

                    <td>
                      <button
                        type="button"
                        className="daily-reports-view-btn"
                        onClick={() =>
                          navigate(`/daily-reports/${report.id}`)
                        }
                      >
                        <Eye size={15} />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default DailyReportsPage;
