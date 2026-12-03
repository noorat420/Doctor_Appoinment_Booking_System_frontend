/**
 * Clinic-time helpers.
 *
 * Slot `date` ("YYYY-MM-DD") and times ("HH:MM") are clinic-local wall time.
 * Never push them through `new Date("2026-12-03")` / local-time Date maths:
 * that shifts by the browser's timezone. Everything here works on plain
 * strings, using UTC Date objects only as a calendar calculator.
 *
 * Weekdays follow the backend (Python) convention: 0 = Monday … 6 = Sunday.
 */

export const CLINIC_TZ = import.meta.env.VITE_CLINIC_TIMEZONE || "Asia/Kolkata";

export const WEEKDAYS = [
  { value: 0, short: "Mon", long: "Monday" },
  { value: 1, short: "Tue", long: "Tuesday" },
  { value: 2, short: "Wed", long: "Wednesday" },
  { value: 3, short: "Thu", long: "Thursday" },
  { value: 4, short: "Fri", long: "Friday" },
  { value: 5, short: "Sat", long: "Saturday" },
  { value: 6, short: "Sun", long: "Sunday" },
];

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const HH_MM = /^([01]\d|2[0-3]):[0-5]\d$/;

export const isISODate = (v) => typeof v === "string" && ISO_DATE.test(v);
export const isTime = (v) => typeof v === "string" && HH_MM.test(v);

/* ---------------------------------------------------------------- now */

const clinicParts = (date = new Date()) => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: CLINIC_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  return Object.fromEntries(parts.map((p) => [p.type, p.value]));
};

/** Today in the clinic's timezone, "YYYY-MM-DD" — use for `<input type="date" min>`. */
export const clinicToday = () => {
  const p = clinicParts();
  return `${p.year}-${p.month}-${p.day}`;
};

/** Current clinic wall-clock time, "HH:MM". */
export const clinicNowTime = () => {
  const p = clinicParts();
  return `${p.hour}:${p.minute}`;
};

/* ---------------------------------------------------------- date maths */

const toUTC = (iso) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
};

const fromUTC = (dt) => dt.toISOString().slice(0, 10);

export const addDays = (iso, n) => {
  const dt = toUTC(iso);
  dt.setUTCDate(dt.getUTCDate() + n);
  return fromUTC(dt);
};

/** Whole days from `a` to `b` (b - a). */
export const daysBetween = (a, b) => Math.round((toUTC(b) - toUTC(a)) / 86_400_000);

/** 0 = Monday … 6 = Sunday (matches the backend). */
export const weekdayIndex = (iso) => (toUTC(iso).getUTCDay() + 6) % 7;

/** Monday of the week containing `iso`. */
export const startOfWeek = (iso) => addDays(iso, -weekdayIndex(iso));

/** The 7 dates Monday..Sunday starting at `weekStart`. */
export const weekDates = (weekStart) => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

/* ---------------------------------------------------------- time maths */

export const timeToMinutes = (hhmm) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

export const minutesToTime = (mins) =>
  `${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`;

/** True if the slot starting at date+time is not strictly in the future (clinic time). */
export const isPastSlot = (iso, startTime) => {
  const today = clinicToday();
  if (iso !== today) return iso < today;
  return startTime <= clinicNowTime();
};

/* ---------------------------------------------------------- formatting */

const fmt = (iso, options) =>
  new Intl.DateTimeFormat(undefined, { timeZone: "UTC", ...options }).format(toUTC(iso));

/** "Thu, 3 Dec" */
export const formatDay = (iso) => fmt(iso, { weekday: "short", day: "numeric", month: "short" });

/** "Thursday, 3 December 2026" */
export const formatLongDate = (iso) =>
  fmt(iso, { weekday: "long", day: "numeric", month: "long", year: "numeric" });

/** { month: "DEC", day: "3", weekday: "Thursday" } — for calendar-style date tiles. */
export const dateParts = (iso) => ({
  month: fmt(iso, { month: "short" }).toUpperCase(),
  day: String(Number(iso.slice(8, 10))),
  weekday: fmt(iso, { weekday: "long" }),
});

/**
 * Display a "HH:MM" (24h, as stored/sent by the API) in 12-hour form: "14:30" → "2:30 PM".
 * Display only — keep comparing/sending the 24h strings.
 */
export const formatTime = (hhmm) => {
  if (!isTime(hhmm)) return hhmm ?? "";
  const [h, m] = hhmm.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
};

/** "9:00 AM – 9:30 AM" */
export const formatTimeRange = (start, end) => `${formatTime(start)} – ${formatTime(end)}`;

/** "Thu, 3 Dec · 2:30 PM" (or "… · 2:30 PM – 3:00 PM" with an end time). */
export const formatSlot = (iso, start, end) =>
  `${formatDay(iso)} · ${formatTime(start)}${end ? ` – ${formatTime(end)}` : ""}`;

/** "Today" / "Tomorrow" / "Thu, 3 Dec". */
export const relativeDay = (iso) => {
  const diff = daysBetween(clinicToday(), iso);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  return formatDay(iso);
};
