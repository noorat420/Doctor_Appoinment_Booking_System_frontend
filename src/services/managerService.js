import api from "../api/axios";

// Manager (clinic coordinator) API. Only imported by the lazy manager chunk.
// Errors are the normalised axios errors (err.message / err.status / err.fields).

/* ------------------------------------------------------------------ doctors */

/** GET /manager/doctors?q=&status=all|active|inactive → [{ id, name, email, designation, specialization, is_active }] */
export const listDoctors = async ({ q, status } = {}) => {
  const params = {};
  if (q) params.q = q;
  if (status && status !== "all") params.status = status;
  const res = await api.get("/manager/doctors", { params });
  return res.data.data;
};

/** POST /manager/doctors { name, email, password, designation, specialization } */
export const createDoctor = async (body) => {
  const res = await api.post("/manager/doctors", body);
  return res.data.data;
};

/** PATCH /manager/doctors/:id — any subset of the create fields; blank password = unchanged. */
export const updateDoctor = async (doctorId, body) => {
  const res = await api.patch(`/manager/doctors/${doctorId}`, body);
  return res.data.data;
};

/** PATCH /manager/doctors/:id/status → doctor incl. `upcoming_appointments` still scheduled. */
export const setDoctorActive = async (doctorId, isActive) => {
  const res = await api.patch(`/manager/doctors/${doctorId}/status`, { is_active: isActive });
  return res.data.data;
};

/* -------------------------------------------------------------------- slots */

/** GET /manager/doctors/:id/slots?week_start= → { slots, weekStart, weekEnd } */
export const getWeekSlots = async (doctorId, weekStart) => {
  const res = await api.get(`/manager/doctors/${doctorId}/slots`, {
    params: weekStart ? { week_start: weekStart } : {},
  });
  return { slots: res.data.data, weekStart: res.data.week_start, weekEnd: res.data.week_end };
};

/** POST /manager/doctors/:id/slots/bulk → { created, skipped }. Existing slots are skipped, never duplicated. */
export const bulkCreateSlots = async (doctorId, settings) => {
  const res = await api.post(`/manager/doctors/${doctorId}/slots/bulk`, settings);
  return res.data;
};

/** PATCH /manager/slots/:id { status: "available" | "blocked" } */
export const setSlotStatus = async (slotId, status) => {
  const res = await api.patch(`/manager/slots/${slotId}`, { status });
  return res.data.data;
};

/** POST /manager/doctors/:id/slots/block-day → { blocked, skipped_booked, date } */
export const blockDay = async (doctorId, date) => {
  const res = await api.post(`/manager/doctors/${doctorId}/slots/block-day`, { date });
  return res.data;
};

/** GET /manager/doctors/:id/availability?from=&to= → bookable slots (same rules patients see). */
export const getBookableSlots = async (doctorId, { from, to } = {}) => {
  const params = {};
  if (from) params.from = from;
  if (to) params.to = to;
  const res = await api.get(`/manager/doctors/${doctorId}/availability`, { params });
  return res.data.data;
};

/* ------------------------------------------------------------- appointments */

/**
 * GET /manager/appointments?doctor_id=&date=&status=&page=&limit=
 * status: scheduled | completed | cancelled (omit for all). → { data, page, total, total_pages }
 */
export const listAppointments = async (filters = {}) => {
  const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== "" && v != null));
  const res = await api.get("/manager/appointments", { params });
  return res.data;
};

/** POST /manager/appointments { patient_id, slot_id } → { appointment_id, whatsapp_status } */
export const bookForPatient = async (patientId, slotId) => {
  const res = await api.post("/manager/appointments", { patient_id: patientId, slot_id: slotId });
  return res.data;
};

/** POST /manager/appointments/:id/cancel → { slot_reopened } */
export const cancelAppointment = async (appointmentId) => {
  const res = await api.post(`/manager/appointments/${appointmentId}/cancel`);
  return res.data;
};

/** GET /manager/patients?q= → up to 20 patients { id, name, email, phone } */
export const searchPatients = async (q) => {
  const res = await api.get("/manager/patients", { params: q ? { q } : {} });
  return res.data.data;
};
