import { BoltIcon, CalendarIcon, UsersIcon } from "../../../components/icons";

// Look & copy for the manager sign-in screen (manager chunk only).
export const managerAuthTheme = {
  panel: "bg-slate-950",
  glowA: "bg-emerald-500/20",
  glowB: "bg-primary-500/15",
  pattern:
    "bg-[linear-gradient(rgb(255_255_255/0.05)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.05)_1px,transparent_1px)] bg-size-[40px_40px]",
  canvas: "bg-slate-50",
  logo: "bg-slate-900 ring-1 ring-slate-700",
  tag: "Clinic manager",
  headline: "Run the whole clinic from one place.",
  lead: "Add doctors, open their schedules and handle every booking and cancellation.",
  features: [
    { Icon: UsersIcon, title: "Doctor profiles", text: "Create, edit and activate or deactivate doctors." },
    { Icon: BoltIcon, title: "Bulk slots", text: "Generate weeks of appointment slots in one go." },
    { Icon: CalendarIcon, title: "Every appointment", text: "Book for patients and cancel on anyone's behalf." },
  ],
};
