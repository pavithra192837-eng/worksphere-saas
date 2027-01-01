import { z } from "zod";

// Create a new SOP
export const createSOPSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "SOP title must contain at least 3 characters")
    .max(150),

  description: z
    .string()
    .max(1000)
    .optional(),

  instructions: z
    .string()
    .trim()
    .min(10, "Instructions must contain at least 10 characters")
    .max(10000),

  departmentId: z
    .uuid()
    .nullable()
    .optional(),

  checklistItems: z
    .array(
      z.object({
        description: z
          .string()
          .trim()
          .min(1, "Checklist description is required")
          .max(500),
      })
    )
    .max(50)
    .optional(),
});

// Update an existing SOP
export const updateSOPSchema = z
  .object({
    title: z.string().trim().min(3).max(150).optional(),

    description: z.string().max(1000).nullable().optional(),

    instructions: z.string().trim().min(10).max(10000).optional(),

    departmentId: z.uuid().nullable().optional(),
  })
  .refine(
    (data) => Object.keys(data).length > 0,
    { message: "At least one field must be provided" }
  );

// Publish or deactivate an SOP
export const updateSOPStatusSchema = z.object({
  status: z.enum(["PUBLISHED", "INACTIVE"]),
});

// Add checklist item
export const createSOPChecklistSchema = z.object({
  description: z.string().trim().min(1).max(500),
});

// Complete or undo an SOP checklist item
export const updateSOPChecklistCompletionSchema = z.object({
  completed: z.boolean(),
});