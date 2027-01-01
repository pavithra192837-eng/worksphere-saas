
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  FileText,
  Pencil,
  RefreshCw,
  MessageSquare,
} from "lucide-react";

import { getReportById } from "../services/reportService";
import type {
  DailyReport,
  ReportStatus,
} from "../services/reportService";

import "./ReportDetailsPage.css";

function ReportDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [report, setReport] = useState<DailyReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch report details from the backend
  const loadReport = useCallback(async () => {
    if (!id) {
      setError("Report ID is missing.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await getReportById(id);

      // Supports both { report: {...} } and direct report responses
      const reportData = response?.report ?? response;

      if (!reportData?.id) {
        throw new Error("Report details were not found.");
      }

      setReport(reportData as DailyReport);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load report details."
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadReport();
  }, [loadReport]);

  const getStatusLabel = (status: ReportStatus) =>
    status.replaceAll("_", " ");

  const getStatusClass = (status: ReportStatus) =>
    `report-details-status ${status.toLowerCase().replaceAll("_", "-")}`;

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

  const canEdit =
    report?.status === "DRAFT" ||
    report?.status === "REVISION_REQUESTED";

  if (loading) {
    return (
      <div className="report-details-page">
        <div className="report-details-state">
          <span className="report-details-loader" />
          <p>Loading report details...</p>
        </div>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="report-details-page">
        <div className="report-details-state report-details-error">
          <FileText size={30} />
          <p>{error || "Report not found."}</p>

          <button
            type="button"
            onClick={() => void loadReport()}
          >
            <RefreshCw size={15} />
            Try Again
          </button>

          <button
            type="button"
            className="report-details-back-error"
            onClick={() => navigate("/daily-reports")}
          >
            Back to Daily Reports
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="report-details-page">
      <header className="report-details-header">
        <div>
          <button
            type="button"
            className="report-details-back-btn"
            onClick={() => navigate("/daily-reports")}
          >
            <ArrowLeft size={18} />
            Back to Daily Reports
          </button>

          <div className="report-details-eyebrow">
            WORKSPACE / OPERATIONS
          </div>

          <h1>Daily Report Details</h1>

          <p>Review your submitted daily work report and manager feedback.</p>
        </div>

        {canEdit && (
          <button
            type="button"
            className="report-details-edit-btn"
            onClick={() => navigate(`/daily-reports/${report.id}/edit`)}
          >
            <Pencil size={16} />
            Edit Report
          </button>
        )}
      </header>

      <section className="report-details-card">
        <div className="report-details-card-heading">
          <div>
            <h2>Report Information</h2>
            <p>Daily work report overview</p>
          </div>

          <span className={getStatusClass(report.status)}>
            {getStatusLabel(report.status)}
          </span>
        </div>

        <div className="report-details-date">
          <CalendarDays size={17} />
          <span>Report Date:</span>
          <strong>{formatDate(report.reportDate)}</strong>
        </div>

        <div className="report-details-content">
          <div className="report-details-field">
            <h3>Work Summary</h3>
            <p>{report.workSummary || "Not provided"}</p>
          </div>

          <div className="report-details-field">
            <h3>Tasks Completed</h3>
            <p>{report.tasksCompleted || "Not provided"}</p>
          </div>

          <div className="report-details-field">
            <h3>Work in Progress</h3>
            <p>{report.workInProgress || "Not provided"}</p>
          </div>

          <div className="report-details-field">
            <h3>Pending Tasks</h3>
            <p>{report.pendingTasks || "Not provided"}</p>
          </div>

          <div className="report-details-field">
            <h3>Challenges</h3>
            <p>{report.challenges || "Not provided"}</p>
          </div>

          <div className="report-details-field">
            <h3>Additional Comments</h3>
            <p>{report.additionalComments || "Not provided"}</p>
          </div>
        </div>

        <div className="report-details-feedback">
          <div className="report-details-feedback-heading">
            <MessageSquare size={18} />
            <h3>Manager Feedback</h3>
          </div>

          <p>
            {report.managerFeedback ||
              "No manager feedback available yet."}
          </p>

          {report.reviewedAt && (
            <span>
              Reviewed on {formatDate(report.reviewedAt)}
            </span>
          )}
        </div>

        <div className="report-details-footer">
          <span>
            Last updated: {formatDate(report.updatedAt)}
          </span>

          <button
            type="button"
            onClick={() => navigate("/daily-reports")}
          >
            Back to Report History
          </button>
        </div>
      </section>
    </div>
  );
}

export default ReportDetailsPage;
