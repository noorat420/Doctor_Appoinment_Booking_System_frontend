import api from "../api/axios";

// Patient appointment calls. (Manager calls live in managerService.js.)

export const bookAppointment = async (slotId) => {
  const res = await api.post("/appointments", { slot_id: slotId });
  return res.data;
};

/** status: scheduled | completed | cancelled; `can_cancel` = scheduled and not started yet. */
export const getMyAppointments = async () => {
  const res = await api.get("/appointments/my");
  return res.data.data;
};

export const cancelAppointment = async (appointmentId) => {
  const res = await api.post(`/appointments/${appointmentId}/cancel`);
  return res.data;
};
