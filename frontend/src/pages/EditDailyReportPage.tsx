import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Save,
  RefreshCw,
  FileText,
} from "lucide-react";

import {
  getReportById,
  updateReport,
  type DailyReport,
  type UpdateReportData,
} from "../services/reportService";

import "./EditDailyReportPage.css";

function EditDailyReportPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [report, setReport] = useState<DailyReport | null>(null);

  const [formData, setFormData] = useState<UpdateReportData>({
    workSummary: "",
    tasksCompleted: "",
    workInProgress: "",
    pendingTasks: "",
    challenges: "",
    additionalComments: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Load the existing report
  useEffect(() => {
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
        const reportData: DailyReport = response?.report ?? response;

        if (!reportData?.id) {
          throw new Error("Report details could not be loaded.");
        }

        setReport(reportData);

        // Fill the form with existing report values
        setFormData({
          workSummary: reportData.workSummary ?? "",
          tasksCompleted: reportData.tasksCompleted ?? "",
          workInProgress: reportData.workInProgress ?? "",
          pendingTasks: reportData.pendingTasks ?? "",
          challenges: reportData.challenges ?? "",
          additionalComments: reportData.additionalComments ?? "",
        });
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

    loadReport();
  }, [id]);

  // Update the corresponding form field
  const handleChange = (
    field: keyof UpdateReportData,
    value: string
  ) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  // Save the updated report
  const handleSave = async () => {
    if (!id) return;

    if (!formData.workSummary?.trim()) {
      setError("Work summary is required.");
      return;
    }

    if (!formData.tasksCompleted?.trim()) {
      setError("Tasks completed is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      await updateReport(id, formData);

      navigate(`/daily-reports/${id}`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update report."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="edit-report-state">
        <RefreshCw className="edit-report-spinner" size={22} />
        <p>Loading report...</p>
      </div>
    );
  }

  if (error && !report) {
    return (
      <div className="edit-report-page">
        <button
          className="edit-report-back"
          onClick={() => navigate("/daily-reports")}
        >
          <ArrowLeft size={18} />
          Back to Daily Reports
        </button>

        <div className="edit-report-error">{error}</div>
      </div>
    );
  }

  if (!report) return null;

  const canEdit =
    report.status === "DRAFT" ||
    report.status === "REVISION_REQUESTED";

  if (!canEdit) {
    return (
      <div className="edit-report-page">
        <button
          className="edit-report-back"
          onClick={() => navigate(`/daily-reports/${id}`)}
        >
          <ArrowLeft size={18} />
          Back to Report Details
        </button>

        <div className="edit-report-error">
          This report cannot be edited because its current status is{" "}
          {report.status.replaceAll("_", " ")}.
        </div>
      </div>
    );
  }

  return (
    <div className="edit-report-page">
      <button
        type="button"
        className="edit-report-back"
        onClick={() => navigate(`/daily-reports/${id}`)}
      >
        <ArrowLeft size={18} />
        Back to Report Details
      </button>

      <div className="edit-report-header">
        <div>
          <span className="edit-report-eyebrow">
            WORKSPACE / OPERATIONS
          </span>

          <h1>Edit Daily Report</h1>

          <p>
            Update your work details and save the changes to your report.
          </p>
        </div>
      </div>

      <div className="edit-report-card">
        <div className="edit-report-card-heading">
          <div className="edit-report-heading-icon">
            <FileText size={20} />
          </div>

          <div>
            <h2>Report Information</h2>
            <p>
              Report date:{" "}
              {new Date(report.reportDate).toLocaleDateString("en-IN")}
            </p>
          </div>
        </div>

        {error && (
          <div className="edit-report-error">
            {error}
          </div>
        )}

        <div className="edit-report-form">
          <div className="edit-report-field">
            <label htmlFor="workSummary">Work Summary *</label>
            <textarea
              id="workSummary"
              rows={4}
              value={formData.workSummary ?? ""}
              onChange={(e) =>
                handleChange("workSummary", e.target.value)
              }
              placeholder="Describe the work you performed today..."
            />
          </div>

          <div className="edit-report-field">
            <label htmlFor="tasksCompleted">Tasks Completed *</label>
            <textarea
              id="tasksCompleted"
              rows={4}
              value={formData.tasksCompleted ?? ""}
              onChange={(e) =>
                handleChange("tasksCompleted", e.target.value)
              }
              placeholder="List the tasks you completed..."
            />
          </div>

          <div className="edit-report-field">
            <label htmlFor="workInProgress">Work in Progress</label>
            <textarea
              id="workInProgress"
              rows={3}
              value={formData.workInProgress ?? ""}
              onChange={(e) =>
                handleChange("workInProgress", e.target.value)
              }
              placeholder="Describe ongoing tasks..."
            />
          </div>

          <div className="edit-report-field">
            <label htmlFor="pendingTasks">Pending Tasks</label>
            <textarea
              id="pendingTasks"
              rows={3}
              value={formData.pendingTasks ?? ""}
              onChange={(e) =>
                handleChange("pendingTasks", e.target.value)
              }
              placeholder="Mention tasks that are yet to be completed..."
            />
          </div>

          <div className="edit-report-field">
            <label htmlFor="challenges">Challenges</label>
            <textarea
              id="challenges"
              rows={3}
              value={formData.challenges ?? ""}
              onChange={(e) =>
                handleChange("challenges", e.target.value)
              }
              placeholder="Describe any challenges faced..."
            />
          </div>

          <div className="edit-report-field">
            <label htmlFor="additionalComments">
              Additional Comments
            </label>
            <textarea
              id="additionalComments"
              rows={3}
              value={formData.additionalComments ?? ""}
              onChange={(e) =>
                handleChange("additionalComments", e.target.value)
              }
              placeholder="Add any additional information..."
            />
          </div>
        </div>

        <div className="edit-report-actions">
          <button
            type="button"
            className="edit-report-cancel"
            onClick={() => navigate(`/daily-reports/${id}`)}
            disabled={saving}
          >
            Cancel
          </button>

          <button
            type="button"
            className="edit-report-save"
            onClick={handleSave}
            disabled={saving}
          >
            <Save size={17} />
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default EditDailyReportPage;