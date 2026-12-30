import { z } from "zod";

export const createEmployeeSchema = z.object({
  name: z.string().trim().min(2, "Name must contain at least 2 characters"),

  email: z.string().trim().email("Invalid email address"),

  contactNumber: z.string().trim().min(10, "Invalid contact number"),

  departmentId: z.string().uuid("Invalid department ID"),

  designation: z.string().trim().min(2, "Designation is required"),

  role: z.enum(["MANAGER", "EMPLOYEE"]),
});

export const updateEmployeeSchema = z.object({
  name: z.string().trim().min(2).optional(),

  contactNumber: z.string().trim().min(10).optional(),

  departmentId: z.string().uuid().optional(),

  designation: z.string().trim().min(2).optional(),

  role: z.enum(["MANAGER", "EMPLOYEE"]).optional(),
});

export const updateEmployeeStatusSchema = z.object({
  isActive: z.boolean(),
});