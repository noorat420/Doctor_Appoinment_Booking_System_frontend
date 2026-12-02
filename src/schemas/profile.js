import { z } from "zod";
import { DESIGNATIONS, SPECIALIZATIONS } from "../lib/specialties";

export { DESIGNATIONS, SPECIALIZATIONS };

/** POST /doctor/profile */
export const doctorProfileSchema = z.object({
  designation: z.enum(DESIGNATIONS, "Select your designation"),
  specialization: z.enum(SPECIALIZATIONS, "Select your specialization"),
});
