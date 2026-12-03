import { z } from "zod";
import { emailField, nameField, newPasswordField, optionalPhoneField } from "./auth";
import { DESIGNATIONS, SPECIALIZATIONS } from "../lib/specialties";

export { DESIGNATIONS, SPECIALIZATIONS };

const profileFields = {
  name: nameField,
  email: emailField,
  designation: z.enum(DESIGNATIONS, "Select a designation"),
  specialization: z.enum(SPECIALIZATIONS, "Select a specialization"),
  // Optional; blank clears the value on the server.
  qualifications: z.string().trim().max(255, "Qualifications must be at most 255 characters"),
  about: z.string().trim().max(1000, "About must be at most 1000 characters"),
  phone: optionalPhoneField, // WhatsApp, for password-reset codes
};

/** POST /manager/doctors — creates the doctor's login too. */
export const doctorCreateSchema = z.object({ ...profileFields, password: newPasswordField });

/** PATCH /manager/doctors/:id — blank password = keep the current one. */
export const doctorEditSchema = z.object({
  ...profileFields,
  password: z.union([z.literal(""), newPasswordField]),
});
