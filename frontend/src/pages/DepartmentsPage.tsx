import { useCallback, useEffect, useMemo, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";

import {
  Building2,
  Search,
  RefreshCw,
  Users,
} from "lucide-react";

import { apiRequest } from "../services/api";
import Sidebar from "../components/Sidebar";

import "./DepartmentsPage.css";

interface Department {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
}

type StatusFilter = "ALL" | "ACTIVE" | "INACTIVE";

function DepartmentsPage() {
  // ==================== STATES ====================

  const [departments, setDepartments] = useState<Department[]>([]);
  const [userRole, setUserRole] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("ALL");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const [successMessage, setSuccessMessage] = useState("");

  // ==================== ADD DEPARTMENT ====================

  const [showAddModal, setShowAddModal] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
  });

  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState("");

  // ==================== EDIT DEPARTMENT ====================

  const [showEditModal, setShowEditModal] = useState(false);

  const [selectedDepartment, setSelectedDepartment] =
    useState<Department | null>(null);

  const [editFormData, setEditFormData] = useState({
    name: "",
    description: "",
  });

  const [editLoading, setEditLoading] = useState(false);

  // ==================== STATUS UPDATE ====================

  const [statusUpdatingId, setStatusUpdatingId] =
    useState<string | null>(null);

  // ==================== LOAD DEPARTMENTS ====================

  const loadDepartments = useCallback(async () => {
    setLoading(true);

    try {
      const [departmentResponse, profileResponse] =
        await Promise.all([
          apiRequest("/departments"),
          apiRequest("/auth/me"),
        ]);

      setDepartments(departmentResponse.data);
      setUserRole(profileResponse.user.role);

      setError("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load departments."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // ==================== INITIAL LOAD ====================

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadDepartments();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [loadDepartments]);

  // ==================== FILTER DEPARTMENTS ====================

  const filteredDepartments = useMemo(() => {
    const searchText = search.toLowerCase().trim();

    return departments.filter((department) => {
      const matchesSearch =
        department.name.toLowerCase().includes(searchText) ||
        (department.description || "")
          .toLowerCase()
          .includes(searchText);

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" && department.isActive) ||
        (statusFilter === "INACTIVE" && !department.isActive);

      return matchesSearch && matchesStatus;
    });
  }, [departments, search, statusFilter]);

  // ==================== DEPARTMENT COUNTS ====================

  const activeCount = departments.filter(
    (department) => department.isActive
  ).length;

  const inactiveCount = departments.length - activeCount;

  // ==================== SEARCH ====================

  const handleSearchChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    setSearch(event.target.value);
  };

  // ==================== LOGOUT ====================

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  // ==================== ADD FORM CHANGE ====================

  const handleFormChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ==================== OPEN ADD MODAL ====================

  const openAddModal = () => {
    setFormData({
      name: "",
      description: "",
    });

    setFormError("");
    setSuccessMessage("");
    setShowAddModal(true);
  };

  // ==================== ADD DEPARTMENT ====================

  const handleAddDepartment = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const name = formData.name.trim();
    const description = formData.description.trim();

    if (name.length < 2) {
      setFormError(
        "Department name must contain at least 2 characters."
      );
      return;
    }

    setFormLoading(true);
    setFormError("");
    setSuccessMessage("");

    try {
      await apiRequest("/departments", {
        method: "POST",
        body: JSON.stringify({
          name,
          description: description || undefined,
        }),
      });

      setShowAddModal(false);

      setFormData({
        name: "",
        description: "",
      });

      setSuccessMessage(
        "Department created successfully."
      );

      await loadDepartments();
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Unable to create department."
      );
    } finally {
      setFormLoading(false);
    }
  };

  // ==================== OPEN EDIT MODAL ====================

  const openEditModal = (department: Department) => {
    setSelectedDepartment(department);

    setEditFormData({
      name: department.name,
      description: department.description || "",
    });

    setFormError("");
    setSuccessMessage("");
    setShowEditModal(true);
  };

  // ==================== EDIT FORM CHANGE ====================

  const handleEditFormChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = event.target;

    setEditFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ==================== UPDATE DEPARTMENT ====================

  const handleUpdateDepartment = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!selectedDepartment) return;

    const name = editFormData.name.trim();
    const description = editFormData.description.trim();

    if (name.length < 2) {
      setFormError(
        "Department name must contain at least 2 characters."
      );
      return;
    }

    setEditLoading(true);
    setFormError("");
    setSuccessMessage("");

    try {
      await apiRequest(
        `/departments/${selectedDepartment.id}`,
        {
          method: "PUT",
          body: JSON.stringify({
            name,
            description: description || undefined,
          }),
        }
      );

      setShowEditModal(false);
      setSelectedDepartment(null);

      setSuccessMessage(
        "Department updated successfully."
      );

      await loadDepartments();
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Unable to update department."
      );
    } finally {
      setEditLoading(false);
    }
  };

  // ==================== TOGGLE DEPARTMENT STATUS ====================

  const handleToggleDepartmentStatus = async (
    department: Department
  ) => {
    const nextStatus = !department.isActive;

    const confirmed = window.confirm(
      `Are you sure you want to ${
        nextStatus ? "activate" : "deactivate"
      } ${department.name}?`
    );

    if (!confirmed) return;

    setStatusUpdatingId(department.id);
    setError("");
    setSuccessMessage("");

    try {
      await apiRequest(
        `/departments/${department.id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({
            isActive: nextStatus,
          }),
        }
      );

      setSuccessMessage(
        `Department ${
          nextStatus ? "activated" : "deactivated"
        } successfully.`
      );

      await loadDepartments();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update department status."
      );
    } finally {
      setStatusUpdatingId(null);
    }
  };

  // ==================== CLOSE EDIT MODAL ====================

  const closeEditModal = () => {
    if (editLoading) return;

    setShowEditModal(false);
    setSelectedDepartment(null);
    setFormError("");
  };

  // ==================== JSX ====================

  return (
    <div className="dashboard-layout">

      {/* ==================== SIDEBAR ==================== */}

      <Sidebar
        collapsed={sidebarCollapsed}
        onToggle={() =>
          setSidebarCollapsed((previous) => !previous)
        }
        userRole={userRole}
        onLogout={handleLogout}
      />

      {/* ==================== MAIN CONTENT ==================== */}

      <main className="dashboard-main departments-page">

        <div className="departments-container">

          {/* ==================== HEADER ==================== */}

          <header className="departments-header">

            <div>
              <span className="departments-eyebrow">
                WORKSPACE / ORGANIZATION
              </span>

              <h1>Departments</h1>

              <p>
                Organize and manage your company's departments.
              </p>
            </div>

            <button
              className="departments-refresh-button"
              type="button"
              onClick={() => void loadDepartments()}
              disabled={loading}
            >
              <RefreshCw size={16} />
              Refresh
            </button>

            {userRole === "COMPANY_OWNER" && (
              <button
                className="primary-button"
                type="button"
                onClick={openAddModal}
              >
                + Add Department
              </button>
            )}

          </header>

          {/* ==================== SUMMARY CARDS ==================== */}

          <section className="department-summary-grid">

            {/* TOTAL DEPARTMENTS */}

            <article className="department-summary-card">

              <div className="department-summary-icon">
                <Building2 size={21} />
              </div>

              <div>
                <span>Total Departments</span>
                <h2>{departments.length}</h2>
              </div>

            </article>

            {/* ACTIVE DEPARTMENTS */}

            <article className="department-summary-card">

              <div className="department-summary-icon active-icon">
                <Users size={21} />
              </div>

              <div>
                <span>Active Departments</span>
                <h2>{activeCount}</h2>
              </div>

            </article>

            {/* INACTIVE DEPARTMENTS */}

            <article className="department-summary-card">

              <div className="department-summary-icon inactive-icon">
                <Building2 size={21} />
              </div>

              <div>
                <span>Inactive Departments</span>
                <h2>{inactiveCount}</h2>
              </div>

            </article>

          </section>

          {/* ==================== DEPARTMENTS CONTENT ==================== */}

          <section className="departments-content-card">

            <div className="departments-section-heading">

              <div>
                <h2>All Departments</h2>

                <p>
                  View your company's department directory.
                </p>
              </div>

              <span className="department-count">
                {filteredDepartments.length} results
              </span>

            </div>

            {/* ==================== SEARCH AND FILTER ==================== */}

            <div className="departments-toolbar">

              <div className="department-search">

                <Search size={18} />

                <input
                  type="text"
                  placeholder="Search departments..."
                  value={search}
                  onChange={handleSearchChange}
                />

              </div>

              <select
                className="department-status-filter"
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(
                    event.target.value as StatusFilter
                  )
                }
              >
                <option value="ALL">All Status</option>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>

            </div>

            {/* ==================== SUCCESS MESSAGE ==================== */}

            {successMessage && (
              <div className="departments-success" role="status">
                {successMessage}
              </div>
            )}

            {/* ==================== LOADING / ERROR / EMPTY ==================== */}

            {loading ? (

              <div className="departments-message">
                Loading departments...
              </div>

            ) : error ? (

              <div className="departments-error" role="alert">

                {error}

                <button
                  type="button"
                  onClick={() => void loadDepartments()}
                >
                  Try again
                </button>

              </div>

            ) : filteredDepartments.length === 0 ? (

              <div className="departments-message">

                <Building2 size={32} />

                <h3>No departments found</h3>

                <p>
                  {search || statusFilter !== "ALL"
                    ? "Try changing your search or status filter."
                    : "Your company has not added any departments yet."}
                </p>

              </div>

            ) : (

              /* ==================== DEPARTMENTS TABLE ==================== */

              <div className="departments-table-wrapper">

                <table className="departments-table">

                  <thead>
                    <tr>

                      <th>Department</th>
                      <th>Description</th>
                      <th>Status</th>

                      {userRole === "COMPANY_OWNER" && (
                        <th>Actions</th>
                      )}

                    </tr>
                  </thead>

                  <tbody>

                    {filteredDepartments.map((department) => (

                      <tr key={department.id}>

                        {/* DEPARTMENT NAME */}

                        <td>

                          <div className="department-name-cell">

                            <div className="department-row-icon">
                              <Building2 size={17} />
                            </div>

                            <strong>
                              {department.name}
                            </strong>

                          </div>

                        </td>

                        {/* DESCRIPTION */}

                        <td>
                          {department.description || "No description"}
                        </td>

                        {/* STATUS */}

                        <td>

                          <span
                            className={`department-status ${
                              department.isActive
                                ? "status-active"
                                : "status-inactive"
                            }`}
                          >
                            {department.isActive
                              ? "Active"
                              : "Inactive"}
                          </span>

                        </td>

                        {/* ACTION BUTTONS */}

                        {userRole === "COMPANY_OWNER" && (

                          <td>

                            <div className="department-actions">

                              {/* EDIT BUTTON */}

                              <button
                                type="button"
                                className="department-action-button"
                                onClick={() =>
                                  openEditModal(department)
                                }
                                disabled={
                                  statusUpdatingId === department.id
                                }
                              >
                                Edit
                              </button>

                              {/* ACTIVATE / DEACTIVATE BUTTON */}

                              <button
                                type="button"
                                className={
                                  department.isActive
                                    ? "department-deactivate-button"
                                    : "department-activate-button"
                                }
                                onClick={() =>
                                  void handleToggleDepartmentStatus(
                                    department
                                  )
                                }
                                disabled={
                                  statusUpdatingId === department.id
                                }
                              >
                                {statusUpdatingId === department.id
                                  ? "Updating..."
                                  : department.isActive
                                  ? "Deactivate"
                                  : "Activate"}
                              </button>

                            </div>

                          </td>

                        )}

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

            )}

          </section>

        </div>

      </main>

      {/* ==================== ADD DEPARTMENT MODAL ==================== */}

      {showAddModal && (

        <div className="employee-modal-overlay">

          <div
            className="employee-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-department-title"
          >

            <div className="employee-modal-heading">

              <div>

                <h2 id="add-department-title">
                  Add Department
                </h2>

                <p>
                  Create a new department for your company.
                </p>

              </div>

              <button
                type="button"
                className="modal-close-button"
                aria-label="Close add department dialog"
                onClick={() => {
                  setShowAddModal(false);
                  setFormError("");
                }}
                disabled={formLoading}
              >
                ×
              </button>

            </div>

            <form onSubmit={handleAddDepartment}>

              <div className="employee-form-grid">

                <label>

                  Department Name

                  <input
                    type="text"
                    name="name"
                    placeholder="e.g. Engineering"
                    value={formData.name}
                    onChange={handleFormChange}
                    required
                    minLength={2}
                    maxLength={100}
                  />

                </label>

                <label>

                  Description

                  <textarea
                    name="description"
                    placeholder="Enter department description"
                    value={formData.description}
                    onChange={handleFormChange}
                    rows={4}
                  />

                </label>

              </div>

              {formError && (
                <p className="employee-form-error" role="alert">
                  {formError}
                </p>
              )}

              <div className="employee-form-actions">

                <button
                  type="button"
                  className="employee-cancel-button"
                  onClick={() => {
                    setShowAddModal(false);
                    setFormError("");
                  }}
                  disabled={formLoading}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={formLoading}
                >
                  {formLoading
                    ? "Creating..."
                    : "Create Department"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

      {/* ==================== EDIT DEPARTMENT MODAL ==================== */}

      {showEditModal && selectedDepartment && (

        <div className="employee-modal-overlay">

          <div
            className="employee-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-department-title"
          >

            <div className="employee-modal-heading">

              <div>

                <h2 id="edit-department-title">
                  Edit Department
                </h2>

                <p>
                  Update department information.
                </p>

              </div>

              <button
                type="button"
                className="modal-close-button"
                aria-label="Close edit department dialog"
                onClick={closeEditModal}
                disabled={editLoading}
              >
                ×
              </button>

            </div>

            <form onSubmit={handleUpdateDepartment}>

              <div className="employee-form-grid">

                {/* DEPARTMENT NAME */}

                <label>

                  Department Name

                  <input
                    type="text"
                    name="name"
                    value={editFormData.name}
                    onChange={handleEditFormChange}
                    required
                    minLength={2}
                    maxLength={100}
                  />

                </label>

                {/* DESCRIPTION */}

                <label>

                  Description

                  <textarea
                    name="description"
                    value={editFormData.description}
                    onChange={handleEditFormChange}
                    rows={4}
                  />

                </label>

              </div>

              {/* ERROR MESSAGE */}

              {formError && (
                <p className="employee-form-error" role="alert">
                  {formError}
                </p>
              )}

              {/* FORM BUTTONS */}

              <div className="employee-form-actions">

                <button
                  type="button"
                  className="employee-cancel-button"
                  onClick={closeEditModal}
                  disabled={editLoading}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={editLoading}
                >
                  {editLoading
                    ? "Updating..."
                    : "Update Department"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}

export default DepartmentsPage;