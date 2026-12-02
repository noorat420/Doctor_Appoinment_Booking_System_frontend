import { z } from "zod";
import { clinicToday, daysBetween, isISODate, isTime, timeToMinutes } from "../lib/time";
import { ALLOWED_INTERVALS, MAX_RANGE_DAYS, MAX_SLOTS } from "../lib/slotGenerator";

// Mirrors backend/services/slot_generator.py — keep the two in sync.
export { ALLOWED_INTERVALS, MAX_RANGE_DAYS, MAX_SLOTS };

const dateField = z
  .string()
  .min(1, "Date is required")
  .refine(isISODate, "Use format YYYY-MM-DD");

const timeField = z
  .string()
  .min(1, "Time is required")
  .refine(isTime, "Use 24h format HH:MM");

// "" from an empty <input type="time"> means "not set".
const optionalTime = z
  .string()
  .optional()
  .transform((v) => (v ? v : undefined))
  .refine((v) => v === undefined || isTime(v), "Use 24h format HH:MM");

const notInPast = (iso) => iso >= clinicToday();

/** Legacy single slot (POST /doctor/availability). */
export const singleSlotSchema = z
  .object({
    date: dateField.refine(notInPast, "Date cannot be in the past"),
    start_time: timeField,
    end_time: timeField,
  })
  .refine((v) => v.end_time > v.start_time, {
    path: ["end_time"],
    message: "Must be after the start time",
  });

/** POST /doctor/slots/bulk. Field names = API body. */
export const bulkSlotsSchema = z
  .object({
    start_date: dateField,
    end_date: dateField,
    weekdays: z
      .array(z.number().int().min(0).max(6))
      .min(1, "Pick at least one weekday"),
    start_time: timeField,
    end_time: timeField,
    interval_minutes: z.coerce
      .number()
      .refine((n) => ALLOWED_INTERVALS.includes(n), `Must be one of ${ALLOWED_INTERVALS.join(", ")}`),
    break_start: optionalTime,
    break_end: optionalTime,
  })
  .superRefine((v, ctx) => {
    const issue = (path, message) => ctx.addIssue({ code: "custom", path: [path], message });

    // Dates
    if (!notInPast(v.start_date)) issue("start_date", "Cannot be in the past");
    if (v.end_date < v.start_date) issue("end_date", "Must be on or after the start date");
    else if (daysBetween(v.start_date, v.end_date) + 1 > MAX_RANGE_DAYS) {
      issue("end_date", `Range can be at most ${MAX_RANGE_DAYS} days`);
    }

    // Working hours
    if (v.end_time <= v.start_time) issue("end_time", "Must be after the start time");
    else if (
      ALLOWED_INTERVALS.includes(v.interval_minutes) &&
      timeToMinutes(v.end_time) - timeToMinutes(v.start_time) < v.interval_minutes
    ) {
      issue("end_time", "Working hours must fit at least one slot");
    }

    // Break: both or neither, inside working hours
    const hasStart = v.break_start !== undefined;
    const hasEnd = v.break_end !== undefined;
    if (hasStart !== hasEnd) {
      issue(hasStart ? "break_end" : "break_start", "Give both break start and end, or neither");
    } else if (hasStart) {
      if (v.break_end <= v.break_start) issue("break_end", "Must be after the break start");
      else if (v.break_start < v.start_time || v.break_end > v.end_time) {
        issue("break_start", "Break must be inside working hours");
      }
    }
  });

/** PATCH /doctor/slots/<id> */
export const slotStatusSchema = z.object({
  status: z.enum(["available", "blocked"], "Must be 'available' or 'blocked'"),
});

/** POST /doctor/slots/block-day */
export const blockDaySchema = z.object({
  date: dateField.refine(notInPast, "Cannot be in the past"),
});
