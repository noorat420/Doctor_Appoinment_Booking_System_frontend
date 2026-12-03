import { Avatar, Card, CardHeader } from "../ui";
import { ChatIcon, PhoneIcon, WarningIcon } from "../icons";
import { formatPhone } from "../../lib/phone";
import { formatLongDate, formatTime, relativeDay } from "../../lib/time";
import { needsCall, whatsappProblem } from "../../lib/whatsapp";

// Patients are messaged on WhatsApp when they book and when an appointment is cancelled
// (doctors are never messaged). When that message couldn't reach the patient, the API
// sets whatsapp.needs_call and the clinic manager should phone them instead.

const callReason = (a) =>
  a.whatsapp?.kind === "cancellation" ? "Tell them it's cancelled" : "Confirm the booking";

/** Phone link (or "no number"), styled for inline use. */
export function CallLink({ phone, className = "" }) {
  if (!phone) return <span className={`text-ink-subtle ${className}`}>No number on file</span>;
  return (
    <a
      href={`tel:${phone}`}
      className={`inline-flex items-center gap-1 font-semibold text-primary-700 tabular-nums hover:underline ${className}`}
    >
      <PhoneIcon className="size-3.5" />
      {formatPhone(phone)}
    </a>
  );
}

/** Compact per-appointment status for tables/lists. */
export function WhatsAppStatus({ appt }) {
  const w = appt.whatsapp;
  if (!w) return null;
  if (needsCall(appt)) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-warn-soft px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-600/15 ring-inset">
        <WarningIcon className="size-3.5" />
        {whatsappProblem(w)} · call patient
      </span>
    );
  }
  if (w.needs_call) return null; // past appointment: nothing to do
  const label = { queued: "WhatsApp sent", sent: "WhatsApp sent", delivered: "WhatsApp delivered", read: "WhatsApp read" }[w.status];
  return label ? (
    <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700">
      <ChatIcon className="size-3.5" />
      {label}
    </span>
  ) : null;
}

/** Dashboard card: patients the clinic must phone because WhatsApp didn't reach them. */
export function CallListCard({ appointments }) {
  const list = appointments
    .filter(needsCall)
    .sort((a, b) => (a.date === b.date ? a.start_time.localeCompare(b.start_time) : a.date.localeCompare(b.date)));
  if (list.length === 0) return null;

  return (
    <Card className="mb-8 overflow-hidden ring-1 ring-amber-300/70">
      <CardHeader
        title={
          <span className="flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-lg bg-warn-soft text-amber-600">
              <PhoneIcon className="size-4" />
            </span>
            Patients to call ({list.length})
          </span>
        }
        description="We couldn't reach these patients on WhatsApp. Please phone them."
      />
      <ul className="divide-y divide-slate-100">
        {list.map((a) => (
          <li key={a.appointment_id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3 sm:px-6">
            <Avatar name={a.patient_name} fallback="P" className="size-9 text-xs" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-ink">{a.patient_name}</p>
              <p className="text-xs text-ink-muted" title={formatLongDate(a.date)}>
                {callReason(a)} · {relativeDay(a.date)} at {formatTime(a.start_time)}
                {a.status === "cancelled" && " (cancelled)"}
              </p>
            </div>
            <span className="rounded-full bg-warn-soft px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
              {whatsappProblem(a.whatsapp)}
            </span>
            <CallLink phone={a.patient_phone} className="text-sm" />
          </li>
        ))}
      </ul>
    </Card>
  );
}
