import { isPastSlot } from "./time";

const byStartAsc = (a, b) =>
  a.date === b.date ? a.start_time.localeCompare(b.start_time) : a.date.localeCompare(b.date);
const byStartDesc = (a, b) => byStartAsc(b, a);

/**
 * Split a patient's appointments into the three My Appointments tabs (clinic time):
 *  - upcoming:  booked and not started yet (soonest first)
 *  - past:      booked but already started (most recent first)
 *  - cancelled: cancelled by either side (most recent first)
 */
export function splitAppointments(appointments = []) {
  const upcoming = [];
  const past = [];
  const cancelled = [];

  for (const appt of appointments) {
    if (appt.status === "cancelled") cancelled.push(appt);
    else if (isPastSlot(appt.date, appt.start_time)) past.push(appt);
    else upcoming.push(appt);
  }

  return {
    upcoming: upcoming.sort(byStartAsc),
    past: past.sort(byStartDesc),
    cancelled: cancelled.sort(byStartDesc),
  };
}

/** Group slots by date, preserving the API's chronological order. */
export function groupSlotsByDate(slots = []) {
  const groups = new Map();
  for (const slot of slots) {
    if (!groups.has(slot.date)) groups.set(slot.date, []);
    groups.get(slot.date).push(slot);
  }
  return groups;
}

/** "morning" < 12:00 ≤ "afternoon" < 17:00 ≤ "evening" */
export const dayPeriod = (hhmm) => (hhmm < "12:00" ? "morning" : hhmm < "17:00" ? "afternoon" : "evening");
