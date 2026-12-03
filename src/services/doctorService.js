import api from "../api/axios";

// Doctor portal API: read-only, today only. Doctor chunk only.
// Errors are the normalised axios errors (err.message / err.status / err.fields).

/** GET /doctor/schedule/today → { date, doctor: {name, designation, specialization}, appointments: [...] } */
export const getTodaySchedule = async () => {
  const res = await api.get("/doctor/schedule/today");
  return res.data.data;
};
