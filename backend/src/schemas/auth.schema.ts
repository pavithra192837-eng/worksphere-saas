import { z } from "zod";

export const registerCompanySchema = z
  .object({
    companyName: z.string().trim().min(2),
    companyEmail: z.string().trim().email(),
    contactNumber: z.string().trim().min(10),
    website: z.string().trim().optional().or(z.literal("")),

    ownerName: z.string().trim().min(2),
    ownerEmail: z.string().trim().email(),

    password: z.string().min(8),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });
  export const loginSchema = z.object({
  identifier: z.string().trim().min(1, "Email or Employee ID is required"),
  password: z.string().min(1, "Password is required"),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, "Current password is required"),

    newPassword: z
      .string()
      .min(8, "New password must contain at least 8 characters"),

    confirmPassword: z
      .string()
      .min(1, "Please confirm your new password"),
  })
  .refine(
    (data) => data.newPassword === data.confirmPassword,
    {
      message: "Passwords do not match",
      path: ["confirmPassword"],
    }
  )
  .refine(
    (data) => data.currentPassword !== data.newPassword,
    {
      message: "New password must be different from current password",
      path: ["newPassword"],
    }
  );