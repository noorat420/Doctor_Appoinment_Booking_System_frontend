import { ClockIcon, LockIcon, UsersIcon } from "../../../components/icons";

// Look & copy for the clinician sign-in screens. Lives in the doctor chunk so
// none of it ships to patients.
export const doctorAuthTheme = {
  panel: "bg-slate-950",
  glowA: "bg-primary-500/25",
  glowB: "bg-cyan-400/10",
  pattern:
    "bg-[linear-gradient(rgb(255_255_255/0.05)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.05)_1px,transparent_1px)] bg-size-[40px_40px]",
  canvas: "bg-slate-50",
  logo: "bg-slate-900 ring-1 ring-slate-700",
  tag: "Clinician portal",
  headline: "Your practice, organised.",
  lead: "Manage your schedule, open availability and keep track of every patient visit.",
  features: [
    { Icon: ClockIcon, title: "Control your availability", text: "Open, block and manage slots in a few clicks." },
    { Icon: UsersIcon, title: "Every patient, one view", text: "Upcoming and past appointments at a glance." },
    { Icon: LockIcon, title: "Restricted access", text: "Invitation-only. Patient accounts can't sign in here." },
  ],
};
