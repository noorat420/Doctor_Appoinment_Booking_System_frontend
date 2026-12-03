import api from "../api/axios";

// Doctor portal API: read-only. Doctor chunk only.
// Errors are the normalised axios errors (err.message / err.status / err.fields).

/** GET /doctor/schedule/today → { date, doctor: {name, designation, specialization}, appointments: [...] } */
export const getTodaySchedule = async () => {
  const res = await api.get("/doctor/schedule/today");
  return res.data.data;
};

/**
 * GET /doctor/schedule?date=YYYY-MM-DD (today .. today+30, clinic time; default today)
 * → { date, today, doctor, appointments: [...], days: [{date, count}] × 31 }
 */
export const getSchedule = async (date) => {
  const res = await api.get("/doctor/schedule", { params: date ? { date } : {} });
  return res.data.data;
};
