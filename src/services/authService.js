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

/** Public sign-up is patients only (doctors are added by a manager; managers by the operator CLI). */
export const registerPatient = async ({ name, email, password, phone }) => {
  const res = await api.post("/auth/register", { name, email, password, phone });
  return res.data;
};

/**
 * Forgot password, step 1: ask for a 6-digit code on WhatsApp. Always resolves with the same
 * generic message (the API never reveals whether the account exists).
 */
export const requestPasswordReset = async (email, portal) => {
  const res = await api.post("/auth/password/forgot", { email, portal });
  return res.data.message;
};

/** Forgot password, step 2: code + new password. 400 with err.fields.code if the code is wrong/expired. */
export const resetPassword = async ({ email, portal, code, password }) => {
  const res = await api.post("/auth/password/reset", { email, portal, code, password });
  return res.data.message;
};

export const logout = () => clearToken();

/** { id, role } from a valid, unexpired token — otherwise null. */
export const getCurrentUser = () => getSession();

export const fetchUserProfile = async () => {
  const res = await api.get("/auth/me");
  return res.data;
};

export const isAuthenticated = () => getSession() !== null;
