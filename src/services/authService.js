import api from "../api/axios";
import {
  clearToken,
  decodeToken,
  getSession,
  getToken,
  setToken,
  PORTAL_HOME,
  PORTAL_LOGIN,
} from "../lib/auth";

export { PORTAL_HOME, PORTAL_LOGIN, getToken };

// Errors thrown here are the normalised axios errors (see api/axios.js):
// use err.message / err.status / err.fields.

/**
 * Portal-aware login: the backend returns 403 if the account's role doesn't match
 * `portal`, so a patient can never sign in through the doctor screen (and vice versa).
 */
export const login = async (email, password, portal) => {
  const res = await api.post("/auth/login", { email, password, portal });
  const token = res.data.access_token;
  const role = decodeToken(token)?.role;

  // Defence in depth: never store a token for the wrong portal.
  if (portal && role !== portal) {
    const err = new Error("This account cannot sign in here");
    err.status = 403;
    throw err;
  }

  setToken(token);
  return { token, role };
};

export const registerPatient = async ({ name, email, password, phone }) => {
  // Legacy endpoint still expects `role`; always "patient" from the public form.
  const res = await api.post("/auth/register", { name, email, password, phone, role: "patient" });
  return res.data;
};

// Doctor sign-up lives in doctorService.js (doctor-only chunk).

export const logout = () => clearToken();

/** { id, role } from a valid, unexpired token — otherwise null. */
export const getCurrentUser = () => getSession();

export const fetchUserProfile = async () => {
  const res = await api.get("/auth/me");
  return res.data;
};

export const isAuthenticated = () => getSession() !== null;
