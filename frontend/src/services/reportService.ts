
import { apiRequest } from "./api";

// Report status values defined by the backend
export type ReportStatus =
  | "DRAFT"
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "APPROVED"
  | "REVISION_REQUESTED";

// Daily report structure
export interface DailyReport {
  id: string;
  employeeId: string;
  companyId: string;
  reportDate: string;
  workSummary: string;
  tasksCompleted: string;
  workInProgress: string | null;
  pendingTasks: string | null;
  challenges: string | null;
  additionalComments: string | null;
  status: ReportStatus;
  managerFeedback: string | null;
  reviewedBy: string | null;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

// Data required when creating a report
export interface CreateReportData {
  reportDate: string;
  workSummary?: string;
  tasksCompleted?: string;
  workInProgress?: string;
  pendingTasks?: string;
  challenges?: string;
  additionalComments?: string;
}

// Data accepted when updating a report
export interface UpdateReportData {
  workSummary?: string;
  tasksCompleted?: string;
  workInProgress?: string;
  pendingTasks?: string;
  challenges?: string;
  additionalComments?: string;
}

// Create a new daily report
export const createReport = (data: CreateReportData) =>
  apiRequest("/reports", {
    method: "POST",
    body: JSON.stringify(data),
  });

// Fetch employee's own reports
export const getMyReports = () =>
  apiRequest("/reports/my");

// Fetch one report by ID
export const getReportById = (id: string) =>
  apiRequest(`/reports/${id}`);

// Update an existing draft or revision-requested report
export const updateReport = (
  id: string,
  data: UpdateReportData
) =>
  apiRequest(`/reports/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

// Submit a report for manager review
export const submitReport = (id: string) =>
  apiRequest(`/reports/${id}/submit`, {
    method: "PATCH",
  });
// Filters for manager report listing
export interface ReportFilters {
  status?: ReportStatus;
  reportDate?: string;
}

// Data required when a manager reviews a report
export interface ReviewReportData {
  status: "APPROVED" | "REVISION_REQUESTED";
  managerFeedback?: string;
}

// Fetch reports for managers and company owners
export const getReports = (filters: ReportFilters = {}) => {
  const params = new URLSearchParams();

  if (filters.status) {
    params.append("status", filters.status);
  }

  if (filters.reportDate) {
    params.append("reportDate", filters.reportDate);
  }

  const query = params.toString();

  return apiRequest(`/reports${query ? `?${query}` : ""}`);
};

// Approve a report or request revisions
export const reviewReport = (
  id: string,
  data: ReviewReportData
) =>
  apiRequest(`/reports/${id}/review`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });

 // Employees who have not submitted their daily reports

export interface MissingSubmissionEmployee {
  id: string;
  employeeId: string | null;
  name: string;
  designation: string | null;
  department: {
    name: string;
  } | null;
}

export interface MissingSubmissionsResponse {
  success: boolean;
  reportDate: string;
  count: number;
  employees: MissingSubmissionEmployee[];
}

export const getMissingSubmissions = (
  reportDate: string
): Promise<MissingSubmissionsResponse> =>
  apiRequest(
    `/reports/missing-submissions?reportDate=${encodeURIComponent(reportDate)}`
  );
