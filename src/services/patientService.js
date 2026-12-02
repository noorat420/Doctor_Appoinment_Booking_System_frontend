import api from "../api/axios";

/** GET /patient/doctors — `specialization` exact match, `q` searches name + specialty. */
export const getDoctors = async ({ page = 1, limit = 9, specialization, q } = {}) => {
  const params = { page, limit };
  if (specialization) params.specialization = specialization;
  if (q?.trim()) params.q = q.trim();

  const res = await api.get("/patient/doctors", { params });
  return {
    data: res.data.data,
    page: res.data.page,
    totalPages: res.data.total_pages,
    total: res.data.total,
  };
};

/** GET /patient/doctors/:id → { id, name, designation, specialization } (404 if inactive/unknown). */
export const getDoctor = async (doctorId) => {
  const res = await api.get(`/patient/doctors/${doctorId}`);
  return res.data.data;
};

/**
 * GET /patient/doctors/:id/availability — bookable future slots only.
 * Window defaults to the next 14 days; returns { slots, from, to }.
 */
export const getDoctorAvailability = async (doctorId, { from, to } = {}) => {
  const params = {};
  if (from) params.from = from;
  if (to) params.to = to;

  const res = await api.get(`/patient/doctors/${doctorId}/availability`, { params });
  return { slots: res.data.data || [], from: res.data.from, to: res.data.to };
};

/** PUT /patient/profile/phone → { phone } (normalised E.164). 400 { fields: { phone } } if invalid. */
export const updatePhone = async (phone) => {
  const res = await api.put("/patient/profile/phone", { phone });
  return res.data.phone;
};
