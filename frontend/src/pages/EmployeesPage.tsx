import { useCallback, useEffect, useMemo, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";

import {
  Search,
  Users,
  UserPlus,
  RefreshCw,
  Pencil,
  Power,
} from "lucide-react";
import { Link } from "react-router-dom";
import { apiRequest } from "../services/api";
import "./EmployeesPage.css";

// ==================== INTERFACES ====================

interface Employee {
  id: string;
  employeeId: string;
  name: string;
  email: string;
  contactNumber: string;
  designation: string;
  role: "MANAGER" | "EMPLOYEE";
  isActive: boolean;
  mustChangePassword: boolean;
  createdAt: string;
  department: {
    id: string;
    name: string;
  } | null;
}

interface Department {
  id: string;
  name: string;
  isActive: boolean;
}

interface NewEmployee {
  name: string;
  email: string;
  contactNumber: string;
  departmentId: string;
  designation: string;
  role: "MANAGER" | "EMPLOYEE";
}

interface EditEmployeeData {
  name: string;
  contactNumber: string;
  departmentId: string;
  designation: string;
  role: "MANAGER" | "EMPLOYEE";
}

interface CreatedEmployeeResponse {
  employee: Employee;
  temporaryPassword: string;
}

type StatusFilter = "ALL" | "ACTIVE" | "INACTIVE";

// ==================== COMPONENT ====================

function EmployeesPage() {
  // Employee states
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("ALL");

  const [userRole, setUserRole] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  const [departments, setDepartments] = useState<Department[]>([]);

  // Add employee form
  const [formData, setFormData] = useState<NewEmployee>({
    name: "",
    email: "",
    contactNumber: "",
    departmentId: "",
    designation: "",
    role: "EMPLOYEE",
  });

  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState("");

  const [createdCredentials, setCreatedCredentials] =
    useState<CreatedEmployeeResponse | null>(null);

  // Edit employee states
  const [selectedEmployee, setSelectedEmployee] =
    useState<Employee | null>(null);

  const [editFormData, setEditFormData] =
    useState<EditEmployeeData>({
      name: "",
      contactNumber: "",
      departmentId: "",
      designation: "",
      role: "EMPLOYEE",
    });

  const [editLoading, setEditLoading] = useState(false);

  // Employee status state
  const [statusUpdatingId, setStatusUpdatingId] =
    useState<string | null>(null);

  // ==================== LOAD EMPLOYEES ====================

  const loadEmployees = useCallback(async () => {
    setLoading(true);

    try {
      const [employeeResponse, profileResponse] =
        await Promise.all([
          apiRequest("/employees"),
          apiRequest("/auth/me"),
        ]);

      setEmployees(employeeResponse.data);
      setUserRole(profileResponse.user.role);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load employees."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // ==================== USE EFFECT ====================

  useEffect(() => {
    void loadEmployees();
  }, [loadEmployees]);

  // ==================== OPEN ADD MODAL ====================

  const openAddEmployeeModal = async () => {
    setFormError("");
    setCreatedCredentials(null);

    setFormData({
      name: "",
      email: "",
      contactNumber: "",
      departmentId: "",
      designation: "",
      role: "EMPLOYEE",
    });

    setDepartments([]);
    setShowAddModal(true);

    try {
      const response = await apiRequest("/departments");

      const activeDepartments = response.data.filter(
        (department: Department) => department.isActive
      );

      setDepartments(activeDepartments);

      if (activeDepartments.length === 0) {
        setFormError(
          "Create an active department before adding employees."
        );
      }
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Unable to load departments."
      );
    }
  };

  // ==================== ADD FORM CHANGE ====================

  const handleFormChange = (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ==================== CREATE EMPLOYEE ====================

  const handleAddEmployee = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setFormError("");
    setFormLoading(true);

    try {
      const response = await apiRequest("/employees", {
        method: "POST",
        body: JSON.stringify({
          ...formData,
          name: formData.name.trim(),
          email: formData.email.trim(),
          contactNumber: formData.contactNumber.trim(),
          designation: formData.designation.trim(),
        }),
      });

      setCreatedCredentials(response.data);

      await loadEmployees();
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Unable to create employee."
      );
    } finally {
      setFormLoading(false);
    }
  };

  // ==================== OPEN EDIT MODAL ====================

  const openEditEmployee = async (employee: Employee) => {
    setSelectedEmployee(employee);
    setFormError("");

    setEditFormData({
      name: employee.name,
      contactNumber: employee.contactNumber,
      departmentId: employee.department?.id || "",
      designation: employee.designation,
      role: employee.role,
    });

    setShowEditModal(true);
    setEditLoading(true);
    setDepartments([]);

    try {
      const response = await apiRequest("/departments");

      const activeDepartments = response.data.filter(
        (department: Department) => department.isActive
      );

      setDepartments(activeDepartments);

      if (activeDepartments.length === 0) {
        setFormError("No active departments available.");
      }
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Unable to load departments."
      );
    } finally {
      setEditLoading(false);
    }
  };

  // ==================== EDIT FORM CHANGE ====================

  const handleEditFormChange = (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = event.target;

    setEditFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ==================== UPDATE EMPLOYEE ====================

  const handleUpdateEmployee = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!selectedEmployee) return;

    setFormLoading(true);
    setFormError("");

    try {
      await apiRequest(`/employees/${selectedEmployee.id}`, {
        method: "PUT",
        body: JSON.stringify({
          ...editFormData,
          name: editFormData.name.trim(),
          contactNumber: editFormData.contactNumber.trim(),
          designation: editFormData.designation.trim(),
        }),
      });

      setShowEditModal(false);
      setSelectedEmployee(null);

      await loadEmployees();
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Unable to update employee."
      );
    } finally {
      setFormLoading(false);
    }
  };

  // ==================== TOGGLE EMPLOYEE STATUS ====================

  const handleToggleEmployeeStatus = async (
    employee: Employee
  ) => {
    const nextStatus = !employee.isActive;

    const confirmed = window.confirm(
      `Are you sure you want to ${
        nextStatus ? "activate" : "deactivate"
      } ${employee.name}?`
    );

    if (!confirmed) return;

    setStatusUpdatingId(employee.id);

    try {
      await apiRequest(`/employees/${employee.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({
          isActive: nextStatus,
        }),
      });

      await loadEmployees();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update employee status."
      );
    } finally {
      setStatusUpdatingId(null);
    }
  };

  // ==================== FILTER EMPLOYEES ====================

  const filteredEmployees = useMemo(() => {
    return employees.filter((employee) => {
      const searchValue = search.trim().toLowerCase();

      const matchesSearch =
        employee.name.toLowerCase().includes(searchValue) ||
        employee.email.toLowerCase().includes(searchValue) ||
        employee.employeeId.toLowerCase().includes(searchValue) ||
        employee.designation.toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" && employee.isActive) ||
        (statusFilter === "INACTIVE" && !employee.isActive);

      return matchesSearch && matchesStatus;
    });
  }, [employees, search, statusFilter]);

  // ==================== EMPLOYEE COUNTS ====================

  const activeCount = employees.filter(
    (employee) => employee.isActive
  ).length;

  const inactiveCount = employees.length - activeCount;

  // ==================== JSX ====================

  return (
    <>
      <div className="employees-page">

        {/* ================= HEADER ================= */}

        <header className="employees-header">
          <div>
            <nav className="employee-breadcrumb">
              <Link to="/dashboard">Overview</Link>
              <span>/</span>
              <span>Employees</span>
            </nav>

            <span className="employees-eyebrow">
              WORKSPACE / PEOPLE
            </span>

            <h1>Employee Management</h1>

            <p>
              Manage your team members and their workspace
              information.
            </p>
          </div>

          <div className="employees-header-actions">
            <button
              type="button"
              className="employee-refresh-button"
              onClick={() => {
                setLoading(true);
                void loadEmployees();
              }}
              disabled={loading}
              aria-label="Refresh employees"
            >
              <RefreshCw size={17} />
            </button>

            {userRole === "COMPANY_OWNER" && (
              <button
                type="button"
                className="employee-add-button"
                onClick={() => void openAddEmployeeModal()}
              >
                <UserPlus size={17} />
                Add Employee
              </button>
            )}
          </div>
        </header>

        {/* ================= SUMMARY CARDS ================= */}

        <section className="employee-summary">

          <article className="employee-summary-card">
            <div className="employee-summary-icon">
              <Users size={20} />
            </div>

            <div>
              <span>Total Employees</span>
              <h2>{employees.length}</h2>
            </div>
          </article>

          <article className="employee-summary-card">
            <div className="employee-summary-icon active-icon">
              <Users size={20} />
            </div>

            <div>
              <span>Active Employees</span>
              <h2>{activeCount}</h2>
            </div>
          </article>

          <article className="employee-summary-card">
            <div className="employee-summary-icon inactive-icon">
              <Users size={20} />
            </div>

            <div>
              <span>Inactive Employees</span>
              <h2>{inactiveCount}</h2>
            </div>
          </article>

        </section>

        {/* ================= EMPLOYEE DIRECTORY ================= */}

        <section className="employee-directory">

          <div className="directory-heading">
            <div>
              <h2>Team Directory</h2>

              <p>
                View and find employees in your company.
              </p>
            </div>

            <span className="employee-count">
              {filteredEmployees.length} members
            </span>
          </div>

          {/* ================= SEARCH AND FILTER ================= */}

          <div className="employee-toolbar">

            <div className="employee-search">
              <Search size={18} />

              <input
                type="search"
                placeholder="Search by name, email, ID or designation..."
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
              />
            </div>

            <select
              className="employee-status-filter"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(
                  event.target.value as StatusFilter
                )
              }
              aria-label="Filter employees by status"
            >
              <option value="ALL">All statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>

          </div>

          {/* ================= EMPLOYEE LIST ================= */}

          {loading ? (

            <div className="employee-state">
              <span className="employee-loader" />
              <p>Loading employees...</p>
            </div>

          ) : error ? (

            <div className="employee-state employee-error">
              <p>{error}</p>

              <button
                type="button"
                onClick={() => void loadEmployees()}
              >
                Try again
              </button>
            </div>

          ) : filteredEmployees.length === 0 ? (

            <div className="employee-state">
              <Users size={30} />

              <h3>No employees found</h3>

              <p>
                {search || statusFilter !== "ALL"
                  ? "Try changing your search or status filter."
                  : "Employees added to your company will appear here."}
              </p>
            </div>

          ) : (

            <div className="employee-table-wrapper">

              <table className="employee-table">

                <thead>
                  <tr>
                    <th>EMPLOYEE</th>
                    <th>EMPLOYEE ID</th>
                    <th>DEPARTMENT</th>
                    <th>DESIGNATION</th>
                    <th>ROLE</th>
                    <th>STATUS</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredEmployees.map((employee) => (

                    <tr key={employee.id}>

                      <td>
                        <div className="employee-name-cell">

                          <div className="employee-avatar">
                            {employee.name.charAt(0).toUpperCase()}
                          </div>

                          <div>
                            <strong>{employee.name}</strong>
                            <span>{employee.email}</span>
                          </div>

                        </div>
                      </td>

                      <td>{employee.employeeId}</td>

                      <td>
                        {employee.department?.name || "Unassigned"}
                      </td>

                      <td>{employee.designation}</td>

                      <td>
                        {employee.role.replace("_", " ")}
                      </td>

                      <td>
                        <span
                          className={`employee-status ${
                            employee.isActive
                              ? "status-active"
                              : "status-inactive"
                          }`}
                        >
                          {employee.isActive
                            ? "Active"
                            : "Inactive"}
                        </span>
                      </td>

                      {/* ================= ACTIONS ================= */}

                      <td>
                        <div className="employee-actions">

                          <button
                            type="button"
                            title="Edit employee"
                            aria-label={`Edit ${employee.name}`}
                            onClick={() =>
                              void openEditEmployee(employee)
                            }
                            disabled={
                              statusUpdatingId === employee.id
                            }
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            title={
                              employee.isActive
                                ? "Deactivate employee"
                                : "Activate employee"
                            }
                            aria-label={`${
                              employee.isActive
                                ? "Deactivate"
                                : "Activate"
                            } ${employee.name}`}
                            onClick={() =>
                              void handleToggleEmployeeStatus(employee)
                            }
                            disabled={
                              statusUpdatingId === employee.id
                            }
                          >
                            {statusUpdatingId === employee.id ? (
                              "..."
                            ) : (
                              <Power size={16} />
                            )}
                          </button>

                        </div>
                      </td>

                    </tr>

                  ))}
                </tbody>

              </table>

            </div>

          )}

        </section>

      </div>

      {/* ================= ADD EMPLOYEE MODAL ================= */}

      {showAddModal && (

        <div className="employee-modal-overlay">

          <div
            className="employee-modal"
            role="dialog"
            aria-modal="true"
            aria-label={
              createdCredentials
                ? "Employee created successfully"
                : "Add new employee"
            }
          >

            {createdCredentials ? (

              <>
                <h2>Employee Created Successfully!</h2>

                <p>
                  Share these login credentials securely
                  with the employee.
                </p>

                <div className="credential-box">

                  <label>Employee ID</label>

                  <strong>
                    {createdCredentials.employee.employeeId}
                  </strong>

                  <label>Temporary Password</label>

                  <strong>
                    {createdCredentials.temporaryPassword}
                  </strong>

                </div>

                <p>
                  The employee must change their temporary
                  password during their first login.
                </p>

                <button
                  type="button"
                  className="employee-add-button"
                  onClick={() => {
                    setShowAddModal(false);
                    setCreatedCredentials(null);
                  }}
                >
                  Done
                </button>
              </>

            ) : (

              <>
                <div className="employee-modal-heading">

                  <div>
                    <h2>Add New Employee</h2>

                    <p>
                      Enter the employee's workspace details.
                    </p>
                  </div>

                  <button
                    type="button"
                    className="modal-close-button"
                    onClick={() => setShowAddModal(false)}
                    disabled={formLoading}
                    aria-label="Close modal"
                  >
                    ×
                  </button>

                </div>

                <form onSubmit={handleAddEmployee}>

                  <div className="employee-form-grid">

                    <label>
                      Full Name
                      <input
                        name="name"
                        value={formData.name}
                        onChange={handleFormChange}
                        placeholder="Enter full name"
                        required
                        minLength={2}
                      />
                    </label>

                    <label>
                      Email Address
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleFormChange}
                        placeholder="Enter email"
                        required
                      />
                    </label>

                    <label>
                      Contact Number
                      <input
                        type="tel"
                        name="contactNumber"
                        value={formData.contactNumber}
                        onChange={handleFormChange}
                        placeholder="Enter contact number"
                        required
                        minLength={10}
                      />
                    </label>

                    <label>
                      Designation
                      <input
                        name="designation"
                        value={formData.designation}
                        onChange={handleFormChange}
                        placeholder="e.g. Software Developer"
                        required
                        minLength={2}
                      />
                    </label>

                    <label>
                      Department
                      <select
                        name="departmentId"
                        value={formData.departmentId}
                        onChange={handleFormChange}
                        required
                      >
                        <option value="">
                          Select department
                        </option>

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

                    <label>
                      Role
                      <select
                        name="role"
                        value={formData.role}
                        onChange={handleFormChange}
                      >
                        <option value="EMPLOYEE">
                          Employee
                        </option>

                        <option value="MANAGER">
                          Manager
                        </option>
                      </select>
                    </label>

                  </div>

                  {formError && (
                    <p className="employee-form-error">
                      {formError}
                    </p>
                  )}

                  <div className="employee-form-actions">

                    <button
                      type="button"
                      className="employee-cancel-button"
                      onClick={() => setShowAddModal(false)}
                      disabled={formLoading}
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      className="employee-add-button"
                      disabled={
                        formLoading ||
                        departments.length === 0
                      }
                    >
                      {formLoading
                        ? "Creating..."
                        : "Create Employee"}
                    </button>

                  </div>

                </form>
              </>

            )}

          </div>

        </div>

      )}

      {/* ================= EDIT EMPLOYEE MODAL ================= */}

      {showEditModal && selectedEmployee && (

        <div className="employee-modal-overlay">

          <div
            className="employee-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Edit employee"
          >

            <div className="employee-modal-heading">

              <div>
                <h2>Edit Employee</h2>

                <p>
                  Update employee workspace information.
                </p>
              </div>

              <button
                type="button"
                className="modal-close-button"
                onClick={() => setShowEditModal(false)}
                disabled={formLoading}
                aria-label="Close edit modal"
              >
                ×
              </button>

            </div>

            <form onSubmit={handleUpdateEmployee}>

              <div className="employee-form-grid">

                <label>
                  Full Name
                  <input
                    name="name"
                    value={editFormData.name}
                    onChange={handleEditFormChange}
                    required
                    minLength={2}
                  />
                </label>

                <label>
                  Email Address
                  <input
                    type="email"
                    value={selectedEmployee.email}
                    disabled
                  />
                </label>

                <label>
                  Contact Number
                  <input
                    type="tel"
                    name="contactNumber"
                    value={editFormData.contactNumber}
                    onChange={handleEditFormChange}
                    required
                    minLength={10}
                  />
                </label>

                <label>
                  Designation
                  <input
                    name="designation"
                    value={editFormData.designation}
                    onChange={handleEditFormChange}
                    required
                    minLength={2}
                  />
                </label>

                <label>
                  Department
                  <select
                    name="departmentId"
                    value={editFormData.departmentId}
                    onChange={handleEditFormChange}
                    required
                    disabled={editLoading}
                  >
                    <option value="">
                      {editLoading
                        ? "Loading departments..."
                        : "Select department"}
                    </option>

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

                <label>
                  Role
                  <select
                    name="role"
                    value={editFormData.role}
                    onChange={handleEditFormChange}
                  >
                    <option value="EMPLOYEE">
                      Employee
                    </option>

                    <option value="MANAGER">
                      Manager
                    </option>
                  </select>
                </label>

              </div>

              {formError && (
                <p className="employee-form-error">
                  {formError}
                </p>
              )}

              <div className="employee-form-actions">

                <button
                  type="button"
                  className="employee-cancel-button"
                  onClick={() => setShowEditModal(false)}
                  disabled={formLoading}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="employee-add-button"
                  disabled={
                    formLoading ||
                    editLoading ||
                    departments.length === 0
                  }
                >
                  {formLoading
                    ? "Saving..."
                    : "Save Changes"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </>
  );
}

export default EmployeesPage;