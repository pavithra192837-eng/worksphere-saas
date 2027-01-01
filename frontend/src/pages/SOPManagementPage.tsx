
import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import {
  Plus,
  RefreshCw,
  ClipboardList,
  Search,
  Power,
  X,
  Trash2,
} from "lucide-react";
import { Link } from "react-router-dom";

import {
  getSOPs,
  createSOP,
  updateSOPStatus,
} from "../services/sopService";

import type {
  SOP,
  CreateSOPData,
  SOPStatus,
} from "../services/sopService";

import { apiRequest } from "../services/api";
import "./SOPManagementPage.css";

interface Department {
  id: string;
  name: string;
  isActive: boolean;
}

function SOPManagementPage() {
  const [sops, setSops] = useState<SOP[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState("");

  const [statusUpdatingId, setStatusUpdatingId] =
    useState<string | null>(null);

  const [formData, setFormData] = useState<CreateSOPData>({
    title: "",
    description: "",
    instructions: "",
    departmentId: null,
    checklistItems: [{ description: "" }],
  });

  // Load SOPs from backend
  const loadSOPs = useCallback(async () => {

    try {
      const response = await getSOPs();

      setSops(response.sops);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load SOPs."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Load departments
  const loadDepartments = async () => {
    try {
      const response = await apiRequest("/departments");

      setDepartments(
        response.data.filter(
          (department: Department) => department.isActive
        )
      );
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Unable to load departments."
      );
    }
  };

  useEffect(() => {
    void loadSOPs();
  }, [loadSOPs]);

  // Open create form
  const openCreateModal = async () => {
    setFormData({
      title: "",
      description: "",
      instructions: "",
      departmentId: null,
      checklistItems: [{ description: "" }],
    });

    setFormError("");
    setShowCreateModal(true);

    await loadDepartments();
  };

  // Handle normal form fields
  const handleInputChange = (
    event: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: name === "departmentId" ? value || null : value,
    }));
  };

  // Handle checklist description changes
  const handleChecklistChange = (
    index: number,
    value: string
  ) => {
    setFormData((previous) => ({
      ...previous,
      checklistItems: previous.checklistItems?.map(
        (item, itemIndex) =>
          itemIndex === index
            ? { description: value }
            : item
      ),
    }));
  };

  // Add a checklist field
  const addChecklistField = () => {
    setFormData((previous) => ({
      ...previous,
      checklistItems: [
        ...(previous.checklistItems ?? []),
        { description: "" },
      ],
    }));
  };

  // Remove a checklist field
  const removeChecklistField = (index: number) => {
    setFormData((previous) => ({
      ...previous,
      checklistItems: previous.checklistItems?.filter(
        (_, itemIndex) => itemIndex !== index
      ),
    }));
  };

  // Create SOP
  const handleCreateSOP = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setFormLoading(true);
    setFormError("");

    try {
      const cleanedData: CreateSOPData = {
        ...formData,
        title: formData.title.trim(),
        description: formData.description?.trim(),
        instructions: formData.instructions.trim(),
        checklistItems: formData.checklistItems?.filter(
          (item) => item.description.trim() !== ""
        ),
      };

      await createSOP(cleanedData);

      setShowCreateModal(false);
      await loadSOPs();
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Unable to create SOP."
      );
    } finally {
      setFormLoading(false);
    }
  };

  // Publish or deactivate SOP
  const handleStatusChange = async (sop: SOP) => {
    const nextStatus: "PUBLISHED" | "INACTIVE" =
      sop.status === "DRAFT" || sop.status === "INACTIVE"
        ? "PUBLISHED"
        : "INACTIVE";

    const confirmed = window.confirm(
      `Are you sure you want to ${
        nextStatus === "PUBLISHED" ? "publish" : "deactivate"
      } "${sop.title}"?`
    );

    if (!confirmed) return;

    setStatusUpdatingId(sop.id);

    try {
      await updateSOPStatus(sop.id, nextStatus);
      await loadSOPs();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update SOP status."
      );
    } finally {
      setStatusUpdatingId(null);
    }
  };

  // Search filtering
  const filteredSOPs = sops.filter((sop) => {
    const searchValue = search.toLowerCase().trim();

    return (
      sop.title.toLowerCase().includes(searchValue) ||
      (sop.department?.name ?? "company-wide")
        .toLowerCase()
        .includes(searchValue)
    );
  });

  const draftCount = sops.filter(
    (sop) => sop.status === "DRAFT"
  ).length;

  const publishedCount = sops.filter(
    (sop) => sop.status === "PUBLISHED"
  ).length;

  const inactiveCount = sops.filter(
    (sop) => sop.status === "INACTIVE"
  ).length;

  const getStatusClass = (status: SOPStatus) => {
    return `sop-status sop-status-${status.toLowerCase()}`;
  };

  return (
    <div className="sop-management-page">
      <header className="sop-page-header">
        <div>
          <nav className="sop-breadcrumb">
            <Link to="/dashboard">Overview</Link>
            <span>/</span>
            <span>SOP Management</span>
          </nav>

          <span className="sop-eyebrow">
            WORKSPACE / OPERATIONS
          </span>

          <h1>SOP Management</h1>

          <p>
            Create, organize and publish standard operating
            procedures for your team.
          </p>
        </div>

        <div className="sop-header-actions">
          <button
            type="button"
            className="sop-refresh-button"
            onClick={() => {
              setLoading(true);
              loadSOPs();
            }}
            disabled={loading}
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          <button
            type="button"
            className="sop-create-button"
            onClick={() => void openCreateModal()}
          >
            <Plus size={17} />
            Create SOP
          </button>
        </div>
      </header>

      {/* Summary cards */}
      <section className="sop-summary">
        <div className="sop-summary-card">
          <ClipboardList size={22} />
          <div>
            <span>Total SOPs</span>
            <h2>{sops.length}</h2>
          </div>
        </div>

        <div className="sop-summary-card">
          <div>
            <span>Published</span>
            <h2>{publishedCount}</h2>
          </div>
        </div>

        <div className="sop-summary-card">
          <div>
            <span>Drafts</span>
            <h2>{draftCount}</h2>
          </div>
        </div>

        <div className="sop-summary-card">
          <div>
            <span>Inactive</span>
            <h2>{inactiveCount}</h2>
          </div>
        </div>
      </section>

      {/* SOP directory */}
      <section className="sop-directory">
        <div className="sop-directory-heading">
          <div>
            <h2>Standard Operating Procedures</h2>
            <p>Manage your company's operational guidelines.</p>
          </div>

          <span className="sop-count">
            {filteredSOPs.length} SOPs
          </span>
        </div>

        <div className="sop-search">
          <Search size={17} />

          <input
            type="search"
            placeholder="Search SOPs or departments..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        {loading ? (
          <div className="sop-state">
            <span className="sop-loader" />
            <p>Loading SOPs...</p>
          </div>
        ) : error ? (
          <div className="sop-state sop-error">
            <p>{error}</p>
            <button onClick={() => void loadSOPs()}>
              Try again
            </button>
          </div>
        ) : filteredSOPs.length === 0 ? (
          <div className="sop-state">
            <ClipboardList size={32} />
            <h3>No SOPs found</h3>
            <p>
              Create an SOP or try another search term.
            </p>
          </div>
        ) : (
          <div className="sop-table-wrapper">
            <table className="sop-table">
              <thead>
                <tr>
                  <th>SOP TITLE</th>
                  <th>DEPARTMENT</th>
                  <th>CHECKLIST</th>
                  <th>STATUS</th>
                  <th>CREATED BY</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {filteredSOPs.map((sop) => (
                  <tr key={sop.id}>
                    <td>
                      <strong>{sop.title}</strong>
                      <span className="sop-description">
                        {sop.description || "No description"}
                      </span>
                    </td>

                    <td>
                      {sop.department?.name || "Company-wide"}
                    </td>

                    <td>{sop.checklistItems.length} items</td>

                    <td>
                      <span className={getStatusClass(sop.status)}>
                        {sop.status}
                      </span>
                    </td>

                    <td>{sop.creator?.name || "—"}</td>

                    <td>
                      <div className="sop-actions">
                        <button
                          type="button"
                          title={
                            sop.status === "PUBLISHED"
                              ? "Deactivate SOP"
                              : "Publish SOP"
                          }
                          onClick={() =>
                            void handleStatusChange(sop)
                          }
                          disabled={statusUpdatingId === sop.id}
                        >
                          <Power size={16} />
                        </button>

                        <span className="sop-action-note">
                          {sop.status === "DRAFT"
                            ? "Publish"
                            : sop.status === "PUBLISHED"
                              ? "Deactivate"
                              : "Republish"}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Create SOP modal */}
      {showCreateModal && (
        <div className="sop-modal-overlay">
          <div
            className="sop-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Create SOP"
          >
            <div className="sop-modal-heading">
              <div>
                <h2>Create Standard Operating Procedure</h2>
                <p>
                  Add the instructions and checklist for your team.
                </p>
              </div>

              <button
                type="button"
                className="sop-close-button"
                onClick={() => setShowCreateModal(false)}
                disabled={formLoading}
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateSOP}>
              <div className="sop-form-grid">
                <label>
                  SOP Title
                  <input
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    placeholder="Example: Employee Onboarding"
                    minLength={3}
                    maxLength={150}
                    required
                  />
                </label>

                <label>
                  Department
                  <select
                    name="departmentId"
                    value={formData.departmentId ?? ""}
                    onChange={handleInputChange}
                  >
                    <option value="">Company-wide</option>

                    {departments.map((department) => (
                      <option
                        key={department.id}
                        value={department.id}
                      >
                        {department.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="sop-full-width">
                  Description
                  <textarea
                    name="description"
                    value={formData.description ?? ""}
                    onChange={handleInputChange}
                    placeholder="Briefly describe this SOP..."
                    rows={2}
                    maxLength={1000}
                  />
                </label>

                <label className="sop-full-width">
                  Instructions
                  <textarea
                    name="instructions"
                    value={formData.instructions}
                    onChange={handleInputChange}
                    placeholder="Write the detailed procedure..."
                    rows={5}
                    minLength={10}
                    maxLength={10000}
                    required
                  />
                </label>
              </div>

              <div className="sop-checklist-editor">
                <div className="sop-checklist-heading">
                  <div>
                    <h3>Checklist Items</h3>
                    <p>Break the procedure into actionable steps.</p>
                  </div>

                  <button
                    type="button"
                    onClick={addChecklistField}
                    disabled={
                      (formData.checklistItems?.length ?? 0) >= 50
                    }
                  >
                    <Plus size={15} />
                    Add item
                  </button>
                </div>

                {formData.checklistItems?.map((item, index) => (
                  <div className="sop-checklist-input" key={index}>
                    <span>{index + 1}</span>

                    <input
                      value={item.description}
                      onChange={(event) =>
                        handleChecklistChange(
                          index,
                          event.target.value
                        )
                      }
                      placeholder={`Checklist item ${index + 1}`}
                      maxLength={500}
                    />

                    <button
                      type="button"
                      onClick={() => removeChecklistField(index)}
                      aria-label={`Remove checklist item ${index + 1}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>

              {formError && (
                <p className="sop-form-error">{formError}</p>
              )}

              <div className="sop-form-actions">
                <button
                  type="button"
                  className="sop-cancel-button"
                  onClick={() => setShowCreateModal(false)}
                  disabled={formLoading}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="sop-create-button"
                  disabled={formLoading}
                >
                  {formLoading ? "Creating..." : "Create SOP"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default SOPManagementPage;
