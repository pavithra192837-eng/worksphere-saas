
import { apiRequest } from "./api";

// -----------------------------
// Types
// -----------------------------

export type SOPStatus = "DRAFT" | "PUBLISHED" | "INACTIVE";

export interface SOPChecklistItem {
  id: string;
  description: string;
  order: number;
}

export interface SOP {
  id: string;
  title: string;
  description: string | null;
  instructions: string;
  status: SOPStatus;
  departmentId: string | null;
  companyId: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  department?: {
    name: string;
  } | null;
  creator?: {
    name: string;
  };
  checklistItems: SOPChecklistItem[];
}

export interface CreateSOPData {
  title: string;
  description?: string;
  instructions: string;
  departmentId?: string | null;
  checklistItems?: {
    description: string;
  }[];
}

export interface UpdateSOPData {
  title?: string;
  description?: string | null;
  instructions?: string;
  departmentId?: string | null;
}

export interface SOPProgress {
  sopId: string;
  title: string;
  acknowledged: boolean;
  totalItems: number;
  completedItems: number;
  remainingItems: number;
  completionPercentage: number;
  checklist: {
    id: string;
    description: string;
    order: number;
    completed: boolean;
  }[];
}

// -----------------------------
// SOP API functions
// -----------------------------

// Get all SOPs accessible to the logged-in user
export async function getSOPs() {
  return apiRequest("/sops");
}

// Get details of a particular SOP
export async function getSOPById(id: string) {
  return apiRequest(`/sops/${id}`);
}

// Create a new SOP
export async function createSOP(data: CreateSOPData) {
  return apiRequest("/sops", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

// Update an existing draft SOP
export async function updateSOP(id: string, data: UpdateSOPData) {
  return apiRequest(`/sops/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

// Publish or deactivate an SOP
export async function updateSOPStatus(
  id: string,
  status: "PUBLISHED" | "INACTIVE"
) {
  return apiRequest(`/sops/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

// Employee acknowledges an SOP
export async function acknowledgeSOP(id: string) {
  return apiRequest(`/sops/${id}/acknowledge`, {
    method: "POST",
  });
}

// Mark a checklist item as completed or incomplete
export async function updateChecklistItem(
  sopId: string,
  itemId: string,
  completed: boolean
) {
  return apiRequest(`/sops/${sopId}/checklist/${itemId}`, {
    method: "PATCH",
    body: JSON.stringify({ completed }),
  });
}

// Get employee's progress for a particular SOP
export async function getSOPProgress(id: string): Promise<SOPProgress> {
  return apiRequest(`/sops/${id}/progress`);
}
