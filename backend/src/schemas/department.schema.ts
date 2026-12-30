import { z } from "zod";

export const createDepartmentSchema = z.object({
  name: z.string().trim().min(2, "Department name must contain at least 2 characters"),

  description: z.string().trim().optional(),
});

export const updateDepartmentSchema = z.object({
  name: z.string().trim().min(2, "Department name must contain at least 2 characters"),

  description: z.string().trim().optional(),
});

export const updateDepartmentStatusSchema = z.object({
  isActive: z.boolean(),
});