import api from "../api/axios";

// Doctor-only API calls. Only imported by lazy-loaded doctor pages, so none of
// this ships in the patient bundle.

// Errors are the normalised axios errors (err.message / err.status / err.fields).
export const registerDoctor = async ({ name, email, password, invitation_code }) => {
  const res = await api.post("/auth/register/doctor", { name, email, password, invitation_code });
  return res.data;
};

export const getDoctorDashboard = async () => {
  const res = await api.get("/doctor/dashboard");
  return res.data;
};


export const getDoctorProfile = async () => {
  const res = await api.get("/doctor/profile");
  return res.data;
};

export const updateDoctorProfile = async (profileData) => {
  const res = await api.post("/doctor/profile", profileData);
  return res.data;
};


export const deleteDoctorAccount = async () => {
  const res = await api.delete("/doctor/account");
  return res.data;
};
