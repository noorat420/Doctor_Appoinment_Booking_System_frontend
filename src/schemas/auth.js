import { z } from "zod";
import { normalizePhone, PHONE_ERROR } from "../lib/phone";

// Shared field rules (also used by schemas/doctorAuth.js).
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

export const patientRegisterSchema = z.object({
  name: nameField,
  email: emailField,
  phone: phoneField,
  password: newPasswordField,
});
