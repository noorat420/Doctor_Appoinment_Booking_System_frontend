import { z } from "zod";
import { patientRegisterSchema } from "./auth";

// Kept out of schemas/auth.js so the patient bundle never contains it
// (a schema object survives tree-shaking even if unused).
export const doctorRegisterSchema = patientRegisterSchema.extend({
  invitation_code: z.string().trim().min(1, "Invitation code is required"),
});
