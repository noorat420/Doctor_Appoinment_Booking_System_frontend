/**
 * Token helpers (no React, no network) — shared by authService, the axios
 * interceptor and route guards. The JWT is only *decoded* here for routing/UI;
 * the backend verifies it on every request.
 */

const TOKEN_KEY = "token";

// Where each portal's sign-in screen and home live.
export const PORTAL_LOGIN = { patient: "/login", doctor: "/doctor/login", manager: "/manager/login" };
export const PORTAL_HOME = { patient: "/patient/home", doctor: "/doctor/today", manager: "/manager/appointments" };

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

/** JWT payload, or null if missing/garbled. Handles base64url. */
export const decodeToken = (token = getToken()) => {
  if (!token) return null;
  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=")));
  } catch {
    return null;
  }
};

/** True if missing, garbled, or past its `exp` (with a few seconds of clock skew allowance). */
export const isExpired = (token = getToken(), skewSeconds = 10) => {
  const payload = decodeToken(token);
  if (!payload) return true;
  if (!payload.exp) return false;
  return payload.exp * 1000 <= Date.now() + skewSeconds * 1000;
};

/** "patient" | "doctor" | "manager" from the stored token — even an expired one (used to pick a login page). */
export const getRole = (token = getToken()) => decodeToken(token)?.role ?? null;

/** { id, role } from a valid, unexpired token — otherwise null. */
export const getSession = () => {
  const token = getToken();
  if (!token || isExpired(token)) return null;
  const payload = decodeToken(token);
  return payload ? { id: payload.sub, role: payload.role } : null;
};
