/**
 * Client-side mirror of backend/services/slot_generator.py — used for the live
 * "Will create N slots" preview. Keep the two in sync (rules listed there).
 * Inputs are already-validated values (see schemas/slots.js bulkSlotsSchema).
 */
import { addDays, clinicNowTime, clinicToday, minutesToTime, timeToMinutes, weekdayIndex } from "./time";

export const ALLOWED_INTERVALS = [15, 20, 30, 45, 60];
export const MAX_RANGE_DAYS = 90;
export const MAX_SLOTS = 1000;

/** [start, end] "HH:MM" pairs for one working day (dates and "now" ignored). */
export function daySlots(startTime, endTime, interval, breakStart, breakEnd) {
  const start = timeToMinutes(startTime);
  const end = timeToMinutes(endTime);
  const bStart = breakStart ? timeToMinutes(breakStart) : null;
  const bEnd = breakEnd ? timeToMinutes(breakEnd) : null;

  const out = [];
  let cursor = start;
  while (cursor + interval <= end) {
    const slotEnd = cursor + interval;
    if (bStart !== null && cursor < bEnd && slotEnd > bStart) {
      cursor = Math.max(cursor, bEnd); // resume exactly at break end
      continue;
    }
    out.push([minutesToTime(cursor), minutesToTime(slotEnd)]);
    cursor = slotEnd;
  }
  return out;
}

/**
 * Preview of what POST /doctor/slots/bulk would generate (before overlap skipping).
 * → { pattern, days: [{date, count}], total, tooMany }
 */
export function previewBulk(values, { today = clinicToday(), now = clinicNowTime() } = {}) {
  const pattern = daySlots(
    values.start_time,
    values.end_time,
    values.interval_minutes,
    values.break_start,
    values.break_end
  );
  const wanted = new Set(values.weekdays);
  const days = [];
  let total = 0;

  for (let day = values.start_date; day <= values.end_date; day = addDays(day, 1)) {
    if (!wanted.has(weekdayIndex(day))) continue;
    // Today: only times strictly after now (same as the server).
    const count = day === today ? pattern.filter(([s]) => s > now).length : pattern.length;
    if (count > 0) {
      days.push({ date: day, count });
      total += count;
    }
  }
  return { pattern, days, total, tooMany: total > MAX_SLOTS };
}
