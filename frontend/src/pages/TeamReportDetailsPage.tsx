import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle,
  RefreshCw,
  FileText,
  MessageSquare
} from "lucide-react";

import {
  getReportById,
  reviewReport,
  type DailyReport,
} from "../services/reportService";

import "./TeamReportDetailsPage.css";

interface TeamReport extends DailyReport {
  employee?: {
    name?: string;
    email?: string;
  };
  department?: {
    name?: string;
  } | null;
}

function TeamReportDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [report, setReport] = useState<TeamReport | null>(null);
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(true);
  const [reviewing, setReviewing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch the selected employee report
  const loadReport = async () => {
    if (!id) {
      setError("Report ID is missing.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await getReportById(id);
      const reportData: TeamReport = response?.report ?? response;

      if (!reportData?.id) {
        throw new Error("Report could not be found.");
      }

      setReport(reportData);
      setFeedback(reportData.managerFeedback ?? "");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load report."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReport();
  }, [id]);

  // Submit manager's decision to the backend
  const handleReview = async (
    status: "APPROVED" | "REVISION_REQUESTED"
  ) => {
    if (!id) return;

    if (
      status === "REVISION_REQUESTED" &&
      !feedback.trim()
    ) {
      setError("Please provide feedback when requesting a revision.");
      return;
    }

    try {
      setReviewing(true);
      setError("");
      setSuccess("");

      await reviewReport(id, {
        status,
        managerFeedback: feedback.trim(),
      });

      setSuccess(
        status === "APPROVED"
          ? "Report approved successfully."
          : "Revision requested successfully."
      );

      await loadReport();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to review report."
      );
    } finally {
      setReviewing(false);
    }
  };

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });

  const canReview =
    report?.status === "SUBMITTED" ||
    report?.status === "UNDER_REVIEW";

  const getStatusClass = (status: string) =>
    `team-detail-status ${status.toLowerCase().replaceAll("_", "-")}`;

  if (loading) {
    return (
      <div className="team-detail-state">
        <RefreshCw className="team-detail-spinner" size={22} />
        <p>Loading report details...</p>
      </div>
    );
  }

  if (error && !report) {
    return (
      <div className="team-report-details-page">
        <button
          className="team-detail-back"
          onClick={() => navigate("/team-reports")}
        >
          <ArrowLeft size={18} />
          Back to Team Reports
        </button>

        <div className="team-detail-error">{error}</div>
      </div>
    );
  }

  if (!report) return null;

  return (
    <div className="team-report-details-page">
      <button
        type="button"
        className="team-detail-back"
        onClick={() => navigate("/team-reports")}
      >
        <ArrowLeft size={18} />
        Back to Team Reports
      </button>

      <div className="team-detail-header">
        <div>
          <span className="team-detail-eyebrow">
            WORKSPACE / OPERATIONS
          </span>
          <h1>Report Review</h1>
          <p>Review the employee's daily work submission.</p>
        </div>

        <span className={getStatusClass(report.status)}>
          {report.status.replaceAll("_", " ")}
        </span>
      </div>

      {error && (
        <div className="team-detail-error">{error}</div>
      )}

      {success && (
        <div className="team-detail-success">{success}</div>
      )}

      <div className="team-detail-card">
        <div className="team-detail-card-heading">
          <div className="team-detail-icon">
            <FileText size={20} />
          </div>
          <div>
            <h2>Employee Information</h2>
            <p>Report submitted for manager review</p>
          </div>
        </div>

        <div className="team-detail-info-grid">
          <div>
            <span>Employee</span>
            <strong>{report.employee?.name || "Employee"}</strong>
          </div>

          <div>
            <span>Email</span>
            <strong>{report.employee?.email || "—"}</strong>
          </div>

          <div>
            <span>Department</span>
            <strong>{report.department?.name || "—"}</strong>
          </div>

          <div>
            <span>Report Date</span>
            <strong>{formatDate(report.reportDate)}</strong>
          </div>
        </div>
      </div>

      <div className="team-detail-card">
        <div className="team-detail-card-heading">
          <div className="team-detail-icon">
            <FileText size={20} />
          </div>
          <div>
            <h2>Daily Work Details</h2>
            <p>Information provided by the employee.</p>
          </div>
        </div>

        <div className="team-detail-content">
          <section>
            <h3>Work Summary</h3>
            <p>{report.workSummary || "No summary provided."}</p>
          </section>

          <section>
            <h3>Tasks Completed</h3>
            <p>{report.tasksCompleted || "No tasks listed."}</p>
          </section>

          <section>
            <h3>Work in Progress</h3>
            <p>{report.workInProgress || "Not provided."}</p>
          </section>

          <section>
            <h3>Pending Tasks</h3>
            <p>{report.pendingTasks || "Not provided."}</p>
          </section>

          <section>
            <h3>Challenges</h3>
            <p>{report.challenges || "Not provided."}</p>
          </section>

          <section>
            <h3>Additional Comments</h3>
            <p>{report.additionalComments || "Not provided."}</p>
          </section>
        </div>
      </div>

      {report.managerFeedback && (
        <div className="team-detail-card">
          <div className="team-detail-card-heading">
            <div className="team-detail-icon">
              <MessageSquare size={20} />
            </div>
            <div>
              <h2>Previous Manager Feedback</h2>
              <p>Feedback recorded for this report.</p>
            </div>
          </div>

          <p className="team-detail-previous-feedback">
            {report.managerFeedback}
          </p>
        </div>
      )}

      {canReview ? (
        <div className="team-detail-card">
          <div className="team-detail-card-heading">
            <div className="team-detail-icon">
              <MessageSquare size={20} />
            </div>
            <div>
              <h2>Manager Review</h2>
              <p>Provide feedback and select your decision.</p>
            </div>
          </div>

          <div className="team-detail-feedback-field">
            <label htmlFor="managerFeedback">
              Manager Feedback
            </label>

            <textarea
              id="managerFeedback"
              rows={5}
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="Enter feedback for the employee..."
              disabled={reviewing}
            />

            <span>
              Feedback is mandatory when requesting a revision.
            </span>
          </div>

          <div className="team-detail-actions">
            <button
              type="button"
              className="team-detail-revision"
              onClick={() => handleReview("REVISION_REQUESTED")}
              disabled={reviewing}
            >
              <RefreshCw size={16} />
              Request Revision
            </button>

            <button
              type="button"
              className="team-detail-approve"
              onClick={() => handleReview("APPROVED")}
              disabled={reviewing}
            >
              <CheckCircle size={17} />
              Approve Report
            </button>
          </div>
        </div>
      ) : (
        <div className="team-detail-readonly">
          <CheckCircle size={18} />
          This report is no longer awaiting review. Current status:{" "}
          {report.status.replaceAll("_", " ")}.
        </div>
      )}
    </div>
  );
}

export default TeamReportDetailsPage;