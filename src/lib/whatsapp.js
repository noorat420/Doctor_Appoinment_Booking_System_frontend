import { isPastSlot } from "./time";

// Helpers for the manager portal's WhatsApp status display (components/manager/WhatsAppStatus.jsx).
// Shape from GET /manager/appointments: whatsapp = { kind, status, error_code, needs_call } | null.

const NOT_ON_WHATSAPP = "63003";

/** Why the patient wasn't reached, in plain words. */
export function whatsappProblem(w) {
  if (!w?.needs_call) return null;
  switch (w.status) {
    case "no_number":
      return "No mobile number";
    case "not_configured":
      return "WhatsApp not set up";
    case "failed":
      return w.error_code === NOT_ON_WHATSAPP ? "Not on WhatsApp" : "WhatsApp not delivered";
    default:
      return "WhatsApp failed";
  }
}

/** Only still-relevant appointments need a call (nothing to do for past visits). */
export const needsCall = (a) => Boolean(a.whatsapp?.needs_call) && !isPastSlot(a.date, a.start_time);
