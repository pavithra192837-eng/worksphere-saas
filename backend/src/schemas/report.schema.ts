
import { z } from "zod";

// Create a new daily report
export const createReportSchema = z.object({
  reportDate: z.iso.date(),

  workSummary: z.string().max(5000).optional(),
  tasksCompleted: z.string().max(5000).optional(),
  workInProgress: z.string().max(5000).optional(),
  pendingTasks: z.string().max(5000).optional(),
  challenges: z.string().max(5000).optional(),
  additionalComments: z.string().max(5000).optional(),
});

// Update an existing draft or revision-requested report
export const updateReportSchema = z.object({
  workSummary: z.string().max(5000).optional(),
  tasksCompleted: z.string().max(5000).optional(),
  workInProgress: z.string().max(5000).optional(),
  pendingTasks: z.string().max(5000).optional(),
  challenges: z.string().max(5000).optional(),
  additionalComments: z.string().max(5000).optional(),
}).refine(
  (data) => Object.values(data).some((value) => value !== undefined),
  { message: "At least one field must be provided" }
);

// Manager review request
export const reviewReportSchema = z.object({
  status: z.enum(["APPROVED", "REVISION_REQUESTED"]),
  managerFeedback: z.string().max(5000).optional(),
}).refine(
  (data) =>
    data.status !== "REVISION_REQUESTED" ||
    Boolean(data.managerFeedback?.trim()),
  {
    message: "Feedback is required when requesting a revision",
    path: ["managerFeedback"],
  }
);
export const reportListQuerySchema = z.object({
  status: z.enum([
    "DRAFT",
    "SUBMITTED",
    "UNDER_REVIEW",
    "APPROVED",
    "REVISION_REQUESTED",
  ]).optional(),

  reportDate: z.iso.date().optional(),
});