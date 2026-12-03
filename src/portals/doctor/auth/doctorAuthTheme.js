import { CalendarIcon, ClockIcon, LockIcon } from "../../../components/icons";

// Look & copy for the clinician sign-in screen. Lives in the doctor chunk so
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
  headline: "Your day, at a glance.",
  lead: "Today's appointments in order — the clinic team takes care of scheduling.",
  features: [
    { Icon: CalendarIcon, title: "Today's list", text: "Every visit booked with you today, in time order." },
    { Icon: ClockIcon, title: "Always current", text: "Refreshes on its own as the clinic makes changes." },
    { Icon: LockIcon, title: "Staff only", text: "Accounts are issued by your clinic manager." },
  ],
};
