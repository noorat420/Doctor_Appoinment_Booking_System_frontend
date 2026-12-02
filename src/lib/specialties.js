import {
  EyeIcon,
  FaceSmileIcon,
  HeartIcon,
  LightbulbIcon,
  ShieldIcon,
  SparklesIcon,
  UserIcon,
  UsersIcon,
} from "../components/icons";

// Plain constants (no zod) so patient pages can use them without pulling the
// validation library into the patient chunk. schemas/profile.js re-uses them.

export const DESIGNATIONS = [
  "Dr.", "MBBS", "MD", "MS", "BDS", "MDS", "BAMS", "BHMS", "DM", "MCh", "DNB", "PhD",
];

// Must match the values doctors pick in their profile — the backend filters
// `?specialization=` by exact (case-insensitive) match.
export const SPECIALIZATIONS = [
  "General Practitioner", "Cardiologist", "Dermatologist", "Endocrinologist",
  "Gastroenterologist", "Neurologist", "Oncologist", "Ophthalmologist",
  "Orthopedic Surgeon", "Pediatrician", "Psychiatrist", "Pulmonologist",
  "Radiologist", "Urologist", "Gynecologist", "ENT Specialist", "Dentist",
  "Physiotherapist", "Other",
];

// Shown as tiles/chips on Home and the landing page (most-searched first).
export const FEATURED_SPECIALTIES = [
  { value: "General Practitioner", label: "General care", Icon: UserIcon },
  { value: "Cardiologist", label: "Cardiology", Icon: HeartIcon },
  { value: "Pediatrician", label: "Pediatrics", Icon: FaceSmileIcon },
  { value: "Dermatologist", label: "Dermatology", Icon: SparklesIcon },
  { value: "Neurologist", label: "Neurology", Icon: LightbulbIcon },
  { value: "Ophthalmologist", label: "Eye care", Icon: EyeIcon },
  { value: "Gynecologist", label: "Gynecology", Icon: UsersIcon },
  { value: "Orthopedic Surgeon", label: "Orthopedics", Icon: ShieldIcon },
];
