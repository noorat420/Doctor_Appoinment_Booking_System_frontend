import api from "../api/axios";

// Doctor slot management (Phase 4 API). Doctor chunk only.

/** GET /doctor/slots?week_start= → { slots, weekStart, weekEnd }. Omit weekStart for this week. */
export const getWeekSlots = async (weekStart) => {
  const res = await api.get("/doctor/slots", { params: weekStart ? { week_start: weekStart } : {} });
  return { slots: res.data.data, weekStart: res.data.week_start, weekEnd: res.data.week_end };
};

/** POST /doctor/slots/bulk → { created, skipped, data: {from, to} }. Server generates the slots. */
export const bulkCreateSlots = async (settings) => {
  const res = await api.post("/doctor/slots/bulk", settings);
  return res.data;
};

/** PATCH /doctor/slots/:id { status: "available" | "blocked" } */
export const setSlotStatus = async (slotId, status) => {
  const res = await api.patch(`/doctor/slots/${slotId}`, { status });
  return res.data.data;
};

/** POST /doctor/slots/block-day → { blocked, skipped_booked, date } */
export const blockDay = async (date) => {
  const res = await api.post("/doctor/slots/block-day", { date });
  return res.data;
};
