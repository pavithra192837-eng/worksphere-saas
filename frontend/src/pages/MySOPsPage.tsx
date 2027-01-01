
import { useCallback, useEffect, useState } from "react";
import {
  BookOpenCheck,
  CheckCircle2,
  Circle,
  RefreshCw,
  ClipboardList,
  ArrowLeft,
} from "lucide-react";

import {
  getSOPs,
  getSOPProgress,
  acknowledgeSOP,
  updateChecklistItem,
} from "../services/sopService";

import type {
  SOP,
  SOPProgress,
} from "../services/sopService";
import { useNavigate } from "react-router-dom";
import { LayoutDashboard } from "lucide-react";
import "./MySOPsPage.css";

function MySOPsPage() {
  const [sops, setSops] = useState<SOP[]>([]);
  const [selectedSOP, setSelectedSOP] = useState<SOP | null>(null);
  const [progress, setProgress] = useState<SOPProgress | null>(null);

  const [loading, setLoading] = useState(true);
  const [progressLoading, setProgressLoading] = useState(false);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [acknowledging, setAcknowledging] = useState(false);
  const [updatingItemId, setUpdatingItemId] = useState<string | null>(null);
  const navigate = useNavigate();
  // Fetch published SOPs available to this employee
  const loadSOPs = useCallback(async () => {
    try {
      const response = await getSOPs();
      setSops(response.sops);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load SOPs."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSOPs();
  }, [loadSOPs]);

  // Open an SOP and fetch the employee's progress
  const openSOP = async (sop: SOP) => {
    setSelectedSOP(sop);
    setProgress(null);
    setActionError("");
    setProgressLoading(true);

    try {
      const result = await getSOPProgress(sop.id);
      setProgress(result);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "Unable to load SOP progress."
      );
    } finally {
      setProgressLoading(false);
    }
  };

  // Acknowledge the SOP before completing checklist items
  const handleAcknowledge = async () => {
    if (!selectedSOP) return;

    setAcknowledging(true);
    setActionError("");

    try {
      await acknowledgeSOP(selectedSOP.id);

      const result = await getSOPProgress(selectedSOP.id);
      setProgress(result);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "Unable to acknowledge SOP."
      );
    } finally {
      setAcknowledging(false);
    }
  };

  // Update one checklist item's completion status
  const handleChecklistChange = async (
    itemId: string,
    completed: boolean
  ) => {
    if (!selectedSOP || !progress?.acknowledged) return;

    setUpdatingItemId(itemId);
    setActionError("");

    try {
      await updateChecklistItem(
        selectedSOP.id,
        itemId,
        completed
      );

      const result = await getSOPProgress(selectedSOP.id);
      setProgress(result);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "Unable to update checklist."
      );
    } finally {
      setUpdatingItemId(null);
    }
  };

  // Return to the SOP directory
  const closeSOP = () => {
    setSelectedSOP(null);
    setProgress(null);
    setActionError("");
  };
  
  if (loading) {
    return (
      <div className="my-sops-page">
        <div className="my-sops-state">
          <span className="my-sops-loader" />
          <p>Loading your SOPs...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="my-sops-page">
        <div className="my-sops-state my-sops-error">
          <p>{error}</p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              void loadSOPs();
            }}
          >
            Try again
          </button>
        </div>
      </div>
    );
  }
  
  // SOP detail view
  if (selectedSOP) {
    return (
      <div className="my-sops-page">
        <button
          type="button"
          className="my-sops-back-button"
          onClick={closeSOP}
        >
          <ArrowLeft size={17} />
          Back to My SOPs
        </button>

        <div className="my-sops-detail-header">
          <div>
            <span className="my-sops-eyebrow">
              STANDARD OPERATING PROCEDURE
            </span>
            <h1>{selectedSOP.title}</h1>
            <p>
              {selectedSOP.description || "Follow the instructions below."}
            </p>
          </div>
          <BookOpenCheck size={30} />
        </div>

        {progressLoading ? (
          <div className="my-sops-state">
            <span className="my-sops-loader" />
            <p>Loading SOP details...</p>
          </div>
        ) : progress ? (
          <>
            <section className="my-sops-instructions">
              <h2>Instructions</h2>
              <p>{selectedSOP.instructions}</p>
            </section>
            {progress.totalItems > 0 ? (
            <section className="my-sops-progress-card">
              <div className="my-sops-progress-heading">
                <div>
                  <h2>Completion progress</h2>
                  <p>
                    {progress.completedItems} of {progress.totalItems} items
                    completed
                  </p>
                </div>
                <strong>{progress.completionPercentage}%</strong>
              </div>

              <div className="my-sops-progress-track">
                <div
                  className="my-sops-progress-fill"
                  style={{
                    width: `${progress.completionPercentage}%`,
                  }}
                />
              </div>
            </section>):(
            <section className="my-sops-progress-card">
                <h2>Checklist Progress</h2>
                <p>No checklist items available for this SOP.</p>
                <span>Progress not applicable</span>
            </section>
            )}

            {!progress.acknowledged && (
              <section className="my-sops-acknowledgement">
                <div>
                  <h2>Employee acknowledgement required</h2>
                  <p>
                    Please read the instructions carefully and acknowledge
                    this SOP before completing its checklist.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => void handleAcknowledge()}
                  disabled={acknowledging}
                >
                  {acknowledging
                    ? "Acknowledging..."
                    : "I Acknowledge"}
                </button>
              </section>
            )}

            <section className="my-sops-checklist">
              <div className="my-sops-section-heading">
                <div>
                  <h2>My Checklist</h2>
                  <p>Complete each step after performing it.</p>
                </div>
                <ClipboardList size={22} />
              </div>

              {progress.checklist.length === 0 ? (
                <p className="my-sops-empty-checklist">
                  This SOP has no checklist items.
                </p>
              ) : (
                progress.checklist.map((item) => (
                  <label
                    className={`my-sops-checklist-item ${
                      item.completed ? "completed" : ""
                    }`}
                    key={item.id}
                  >
                    <input
                      type="checkbox"
                      checked={item.completed}
                      disabled={
                        !progress.acknowledged ||
                        updatingItemId === item.id
                      }
                      onChange={(event) =>
                        void handleChecklistChange(
                          item.id,
                          event.target.checked
                        )
                      }
                    />

                    {item.completed ? (
                      <CheckCircle2 size={19} />
                    ) : (
                      <Circle size={19} />
                    )}

                    <span>{item.description}</span>

                    {updatingItemId === item.id && (
                      <small>Saving...</small>
                    )}
                  </label>
                ))
              )}
            </section>

            {actionError && (
              <p className="my-sops-action-error">{actionError}</p>
            )}
          </>
        ) : (
          <div className="my-sops-state my-sops-error">
            <p>{actionError || "Unable to load SOP progress."}</p>
            <button
              type="button"
              onClick={() => void openSOP(selectedSOP)}
            >
              Try again
            </button>
          </div>
        )}
      </div>
    );
  }

  // Employee SOP directory
  return (
    <div className="my-sops-page">
      <header className="my-sops-page-header">
        <div>
            <button
                className="my-sops-dashboard-btn"
                onClick={() => navigate("/dashboard")}
            >            
            <LayoutDashboard size={16} />
            Back to Dashboard
            </button>
            <div className="my-sops-eyebrow">WORKSPACE / OPERATIONS</div>
            <h1>My SOPs</h1>
            <p>
                Read company procedures, acknowledge them and complete your
                assigned checklists.
            </p>
        </div>

        <button
          type="button"
          className="my-sops-refresh-button"
          onClick={() => {
            setLoading(true);
            void loadSOPs();
          }}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </header>

      {sops.length === 0 ? (
        <div className="my-sops-state">
          <BookOpenCheck size={34} />
          <h2>No published SOPs available</h2>
          <p>
            Published procedures for your company or department will appear
            here.
          </p>
        </div>
      ) : (
        <div className="my-sops-list">
          {sops.map((sop) => (
            <article className="my-sops-card" key={sop.id}>
              <div className="my-sops-card-icon">
                <BookOpenCheck size={23} />
              </div>

              <div className="my-sops-card-content">
                <span className="my-sops-published-label">PUBLISHED</span>
                <h2>{sop.title}</h2>
                <p>
                  {sop.description || "No description available."}
                </p>
                <small>
                  {sop.department?.name || "Company-wide"} ·{" "}
                  {sop.checklistItems.length} checklist items
                </small>
              </div>

              <button
                type="button"
                onClick={() => void openSOP(sop)}
              >
                View SOP
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default MySOPsPage;
