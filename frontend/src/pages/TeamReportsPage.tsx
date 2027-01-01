import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FileText,
  RefreshCw,
  Eye,
  CalendarDays,
  Filter,
  ClipboardList,
} from "lucide-react";

import {
  getReports,
  getMissingSubmissions,
  type DailyReport,
  type ReportStatus,
  type MissingSubmissionEmployee,
} from "../services/reportService";

import "./TeamReportsPage.css";

// Additional employee and department information returned by the backend
interface TeamReport extends DailyReport {
  employee?: {
    name?: string;
    email?: string;
    department?: {
      name: string;
    } | null;
  };
}

function TeamReportsPage() {
  const navigate = useNavigate();

  const [reports, setReports] = useState<TeamReport[]>([]);
  const [statusFilter, setStatusFilter] = useState<ReportStatus | "">("");
  const [dateFilter, setDateFilter] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
    const [missingEmployees, setMissingEmployees] = useState<
  MissingSubmissionEmployee[]
>([]);
  const loadReports = useCallback(async () => {
  try {
    setLoading(true);
    setError("");

    // Use selected date, or today's local date
    const today = new Date();
    const todayDate = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, "0"),
      String(today.getDate()).padStart(2, "0"),
    ].join("-");

    const selectedDate = dateFilter || todayDate;

    // Fetch reports and missing submissions together
    const [reportResponse, missingResponse] = await Promise.all([
      getReports({
        ...(statusFilter ? { status: statusFilter } : {}),
        ...(dateFilter ? { reportDate: dateFilter } : {}),
      }),
      getMissingSubmissions(selectedDate),
    ]);

    const reportList = Array.isArray(reportResponse)
      ? reportResponse
      : reportResponse?.reports ?? [];

    setReports(reportList);
    setMissingEmployees(missingResponse.employees ?? []);

  } catch (err) {
    setError(
      err instanceof Error
        ? err.message
        : "Failed to load team reports."
    );
  } finally {
    setLoading(false);
  }
}, [statusFilter, dateFilter]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const getStatusLabel = (status: ReportStatus) => {
    return status.replaceAll("_", " ");
  };

  const getStatusClass = (status: ReportStatus) => {
    return `team-report-status ${status.toLowerCase().replaceAll("_", "-")}`;
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="team-reports-page">
      <button
        type="button"
        className="team-reports-back"
        onClick={() => navigate("/dashboard")}
      >
        <ClipboardList size={18} />
        Back to Dashboard
      </button>

      <div className="team-reports-header">
        <div>
          <span className="team-reports-eyebrow">
            WORKSPACE / OPERATIONS
          </span>

          <h1>Team Reports</h1>

          <p>
            Review daily work reports submitted by employees.
          </p>
        </div>

        <button
          type="button"
          className="team-reports-refresh"
          onClick={loadReports}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="team-reports-summary">
        <div className="team-reports-summary-icon">
          <FileText size={21} />
        </div>


        <div>
          <span>Total Reports</span>
          <h2>{reports.length}</h2>
        </div>
      </div>
        {/* Employees who have not submitted their reports */}
<div className="missing-submissions-card">
  <div className="missing-submissions-header">
    <div>
      <h2>Pending Submissions</h2>
      <p>
        Employees who have not submitted their report for{" "}
        {formatDate(dateFilter || new Date().toISOString())}.
      </p>
    </div>

    <span className="missing-submissions-count">
      {loading ? "..." : missingEmployees.length}
    </span>
  </div>

  {loading ? (
    <div className="missing-submissions-empty">
      <RefreshCw size={18} className="team-reports-spinner" />
      <span>Checking submissions...</span>
    </div>
  ) : missingEmployees.length === 0 ? (
    <div className="missing-submissions-empty">
      <span className="missing-submissions-check">✓</span>
      <p>All active employees have submitted their reports.</p>
    </div>
  ) : (
    <div className="missing-submissions-list">
      {missingEmployees.map((employee) => (
        <div
          className="missing-submission-item"
          key={employee.id}
        >
          <div className="missing-submission-avatar">
            {employee.name.charAt(0).toUpperCase()}
          </div>

          <div className="missing-submission-info">
            <strong>{employee.name}</strong>
            <span>
              {employee.employeeId || "No employee ID"}
              {" · "}
              {employee.department?.name || "No department"}
            </span>
          </div>

          <span className="missing-submission-status">
            Not Submitted
          </span>
        </div>
      ))}
    </div>
  )}
</div>
      <div className="team-reports-card">
        <div className="team-reports-card-header">
          <div>
            <h2>Report History</h2>
            <p>View and review employee submissions.</p>
          </div>
        </div>

        <div className="team-reports-filters">
          <div className="team-reports-filter-label">
            <Filter size={16} />
            Filters
          </div>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as ReportStatus | "")
            }
          >
            <option value="">All Statuses</option>
            <option value="SUBMITTED">Submitted</option>
            <option value="UNDER_REVIEW">Under Review</option>
            <option value="APPROVED">Approved</option>
            <option value="REVISION_REQUESTED">Revision Requested</option>
            <option value="DRAFT">Draft</option>
          </select>

          <div className="team-reports-date-filter">
            <CalendarDays size={16} />
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              aria-label="Filter reports by date"
            />
          </div>

          {(statusFilter || dateFilter) && (
            <button
              type="button"
              className="team-reports-clear"
              onClick={() => {
                setStatusFilter("");
                setDateFilter("");
              }}
            >
              Clear Filters
            </button>
          )}
        </div>

        {error && (
          <div className="team-reports-error">
            {error}
            <button type="button" onClick={loadReports}>
              Try again
            </button>
          </div>
        )}

        {loading ? (
          <div className="team-reports-state">
            <RefreshCw className="team-reports-spinner" size={22} />
            <p>Loading team reports...</p>
          </div>
        ) : !error && reports.length === 0 ? (
          <div className="team-reports-empty">
            <div className="team-reports-empty-icon">
              <FileText size={25} />
            </div>
            <h3>No reports found</h3>
            <p>
              Employee reports will appear here when they are available.
            </p>
          </div>
        ) : (
          !error && (
            <div className="team-reports-table-wrapper">
              <table className="team-reports-table">
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Department</th>
                    <th>Report Date</th>
                    <th>Work Summary</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {reports.map((report) => (
                    <tr key={report.id}>
                      <td>
                        <div className="team-report-employee">
                          <span className="team-report-avatar">
                            {(report.employee?.name || "E")
                              .charAt(0)
                              .toUpperCase()}
                          </span>

                          <div>
                            <strong>
                              {report.employee?.name || "Employee"}
                            </strong>
                            {report.employee?.email && (
                              <span>{report.employee.email}</span>
                            )}
                          </div>
                        </div>
                      </td>

                      <td>
                        {report.employee?.department?.name || "—"}
                        </td>

                      <td>{formatDate(report.reportDate)}</td>

                      <td>
                        <span className="team-report-summary">
                          {report.workSummary || "No summary provided"}
                        </span>
                      </td>

                      <td>
                        <span className={getStatusClass(report.status)}>
                          {getStatusLabel(report.status)}
                        </span>
                      </td>

                      <td>
                        <button
                          type="button"
                          className="team-report-view"
                          onClick={() =>
                            navigate(`/team-reports/${report.id}`)
                          }
                        >
                          <Eye size={16} />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}
      </div>
    </div>
  );
}

export default TeamReportsPage;