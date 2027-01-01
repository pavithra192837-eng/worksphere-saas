
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Save,
  Send,
  FileText,
  CalendarDays,
} from "lucide-react";

import {
  createReport,
  submitReport,
} from "../services/reportService";

import type {
  CreateReportData,
} from "../services/reportService";

import "./CreateDailyReportPage.css";

// Get today's date in local YYYY-MM-DD format
const getTodayDate = () => {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

function CreateDailyReportPage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState<CreateReportData>({
    reportDate: getTodayDate(),
    workSummary: "",
    tasksCompleted: "",
    workInProgress: "",
    pendingTasks: "",
    challenges: "",
    additionalComments: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Update the corresponding form field
  const handleChange = (
    field: keyof CreateReportData,
    value: string
  ) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  // Validate required fields before submission
  const validateForm = () => {
    if (!formData.reportDate) {
      return "Please select a report date.";
    }

    if (!formData.workSummary?.trim()) {
      return "Please enter your work summary.";
    }

    if (!formData.tasksCompleted?.trim()) {
      return "Please enter the tasks you completed.";
    }

    return "";
  };

  // Save the report as a draft
  const handleSaveDraft = async () => {
    if (!formData.reportDate) {
      setError("Please select a report date.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      await createReport(formData);

      navigate("/daily-reports");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save the report."
      );
    } finally {
      setLoading(false);
    }
  };

  // Create the report and submit it for manager review
  const handleSubmit = async () => {
    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await createReport(formData);
      const reportId = response?.report?.id ?? response?.id;

      if (!reportId) {
        throw new Error(
          "Report was created, but its ID was not returned by the server."
        );
      }

      await submitReport(reportId);

      navigate(`/daily-reports/${reportId}`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to submit the report."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-report-page">
      <header className="create-report-header">
        <div>
          <button
            type="button"
            className="create-report-back-btn"
            onClick={() => navigate("/daily-reports")}
          >
            <ArrowLeft size={18} />
            Back to Daily Reports
          </button>

          <div className="create-report-eyebrow">
            WORKSPACE / OPERATIONS
          </div>

          <h1>Create Daily Report</h1>

          <p>
            Document your daily activities and share your progress
            with your manager.
          </p>
        </div>
      </header>

      <section className="create-report-section">
        <div className="create-report-section-heading">
          <div>
            <h2>Report Information</h2>
            <p>Provide details about your daily work.</p>
          </div>

          <FileText size={23} />
        </div>

        {error && (
          <div className="create-report-error">
            {error}
          </div>
        )}

        <div className="create-report-form">
          <div className="create-report-field">
            <label htmlFor="reportDate">
              Report Date <span>*</span>
            </label>

            <div className="create-report-date-input">
              <CalendarDays size={17} />

              <input
                id="reportDate"
                type="date"
                value={formData.reportDate}
                onChange={(e) =>
                  handleChange("reportDate", e.target.value)
                }
                disabled={loading}
              />
            </div>
          </div>

          <div className="create-report-field">
            <label htmlFor="workSummary">
              Work Summary <span>*</span>
            </label>

            <textarea
              id="workSummary"
              placeholder="Briefly describe what you worked on today..."
              value={formData.workSummary}
              onChange={(e) =>
                handleChange("workSummary", e.target.value)
              }
              disabled={loading}
              rows={3}
            />
          </div>

          <div className="create-report-field">
            <label htmlFor="tasksCompleted">
              Tasks Completed <span>*</span>
            </label>

            <textarea
              id="tasksCompleted"
              placeholder="List the tasks you successfully completed..."
              value={formData.tasksCompleted}
              onChange={(e) =>
                handleChange("tasksCompleted", e.target.value)
              }
              disabled={loading}
              rows={3}
            />
          </div>

          <div className="create-report-field">
            <label htmlFor="workInProgress">
              Work in Progress
            </label>

            <textarea
              id="workInProgress"
              placeholder="Describe the tasks you are currently working on..."
              value={formData.workInProgress}
              onChange={(e) =>
                handleChange("workInProgress", e.target.value)
              }
              disabled={loading}
              rows={3}
            />
          </div>

          <div className="create-report-field">
            <label htmlFor="pendingTasks">
              Pending Tasks
            </label>

            <textarea
              id="pendingTasks"
              placeholder="Mention the tasks that are still pending..."
              value={formData.pendingTasks}
              onChange={(e) =>
                handleChange("pendingTasks", e.target.value)
              }
              disabled={loading}
              rows={3}
            />
          </div>

          <div className="create-report-field">
            <label htmlFor="challenges">
              Challenges
            </label>

            <textarea
              id="challenges"
              placeholder="Mention any difficulties or blockers..."
              value={formData.challenges}
              onChange={(e) =>
                handleChange("challenges", e.target.value)
              }
              disabled={loading}
              rows={3}
            />
          </div>

          <div className="create-report-field">
            <label htmlFor="additionalComments">
              Additional Comments
            </label>

            <textarea
              id="additionalComments"
              placeholder="Any other information you want to share..."
              value={formData.additionalComments}
              onChange={(e) =>
                handleChange("additionalComments", e.target.value)
              }
              disabled={loading}
              rows={3}
            />
          </div>
        </div>

        <div className="create-report-actions">
          <button
            type="button"
            className="create-report-cancel-btn"
            onClick={() => navigate("/daily-reports")}
            disabled={loading}
          >
            Cancel
          </button>

          <button
            type="button"
            className="create-report-draft-btn"
            onClick={() => void handleSaveDraft()}
            disabled={loading}
          >
            <Save size={16} />
            Save as Draft
          </button>

          <button
            type="button"
            className="create-report-submit-btn"
            onClick={() => void handleSubmit()}
            disabled={loading}
          >
            <Send size={16} />
            {loading ? "Processing..." : "Submit Report"}
          </button>
        </div>
      </section>
    </div>
  );
}

export default CreateDailyReportPage;
