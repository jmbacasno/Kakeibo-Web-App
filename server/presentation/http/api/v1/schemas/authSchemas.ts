import { z } from "zod";

const emailValidator = z.string().email("Please enter a valid email address");

export const registerSchema = z
  .object({
    firstName: z
      .string()
      .trim()
      .min(1, "First name is required")
      .max(50, "First name is too long"),
    lastName: z
      .string()
      .trim()
      .max(50, "Last name is too long")
      .default(""),
    email: z
      .string()
      .trim()
      .email("Please enter a valid email address")
      .toLowerCase(),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .refine(
        (val) => Buffer.byteLength(val, "utf8") <= 72,
        "Password must not exceed 72 bytes"
      ),
    repeatPassword: z
      .string()
      .min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.repeatPassword, {
    message: "Passwords do not match",
    path: ["repeatPassword"],
  });

export const loginSchema = z.object({
  email: z.string().trim().min(1, "Email or username is required").toLowerCase(),
  password: z.string().min(1, "Password is required"),
  keepSignedIn: z.boolean().optional().default(true),
});

export const updateAccountSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(1, "First name is required")
    .max(50, "First name is too long"),
  lastName: z
    .string()
    .trim()
    .max(50, "Last name is too long")
    .default(""),
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .max(120, "Email is too long")
    .toLowerCase()
    .refine(
      (val) => val === "admin" || emailValidator.safeParse(val).success,
      "Please enter a valid email address"
    ),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z
      .string()
      .min(8, "New password must be at least 8 characters")
      .refine(
        (val) => Buffer.byteLength(val, "utf8") <= 72,
        "New password must not exceed 72 bytes"
      ),
    repeatPassword: z.string().min(1, "Please confirm your new password"),
  })
  .refine((data) => data.newPassword === data.repeatPassword, {
    message: "New passwords do not match",
    path: ["repeatPassword"],
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: "New password must be different from your current password",
    path: ["newPassword"],
  });
