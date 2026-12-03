import { z } from "zod";
import { emailField, nameField, newPasswordField } from "./auth";
import { DESIGNATIONS, SPECIALIZATIONS } from "../lib/specialties";

export { DESIGNATIONS, SPECIALIZATIONS };

const profileFields = {
  name: nameField,
  email: emailField,
  designation: z.enum(DESIGNATIONS, "Select a designation"),
  specialization: z.enum(SPECIALIZATIONS, "Select a specialization"),
};

/** POST /manager/doctors — creates the doctor's login too. */
export const doctorCreateSchema = z.object({ ...profileFields, password: newPasswordField });

/** PATCH /manager/doctors/:id — blank password = keep the current one. */
export const doctorEditSchema = z.object({
  ...profileFields,
  password: z.union([z.literal(""), newPasswordField]),
});
