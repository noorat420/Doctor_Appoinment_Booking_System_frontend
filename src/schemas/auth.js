import { z } from "zod";
import { normalizePhone, PHONE_ERROR } from "../lib/phone";

// Shared field rules (also used by schemas/manager.js).
export const emailField = z
  .string()
  .trim()
  .min(1, "Email is required")
  .pipe(z.email("Please enter a valid email address"));

export const newPasswordField = z
  .string()
  .min(1, "Password is required")
  .min(6, "Password must be at least 6 characters")
  .max(128, "Password must be at most 128 characters");

export const nameField = z
  .string()
  .trim()
  .min(1, "Name is required")
  .min(3, "Name must be at least 3 characters")
  .max(100, "Name must be at most 100 characters");

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Password is required"),
});

// Patient's mobile (WhatsApp) number. Sent as typed; the API stores it normalised.
export const phoneField = z
  .string()
  .trim()
  .min(1, "Mobile number is required")
  .refine((v) => normalizePhone(v) !== null, PHONE_ERROR);

export const phoneSchema = z.object({ phone: phoneField });

// Optional mobile (doctors): blank = none.
export const optionalPhoneField = z
  .string()
  .trim()
  .refine((v) => v === "" || normalizePhone(v) !== null, PHONE_ERROR);

// Forgot password (all portals).
export const forgotEmailSchema = z.object({ email: emailField });

export const resetPasswordSchema = z.object({
  code: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit code"),
  password: newPasswordField,
});

export const patientRegisterSchema = z.object({
  name: nameField,
  email: emailField,
  phone: phoneField,
  password: newPasswordField,
});
