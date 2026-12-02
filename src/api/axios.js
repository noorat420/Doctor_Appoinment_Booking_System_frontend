import axios from "axios";
import { clearToken, getRole, getToken, PORTAL_LOGIN } from "../lib/auth";

// API address comes from VITE_API_URL (set it in Vercel / .env.production when deploying).
// Defaults to the local Flask server. 127.0.0.1 rather than "localhost": on Windows
// "localhost" can resolve to IPv6 (::1) while Flask listens on IPv4 only.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:5000",
  timeout: 20_000,
});

const FALLBACK_MESSAGES = {
  400: "Please check the highlighted fields.",
  401: "Your session has expired. Please sign in again.",
  403: "You don't have permission to do that.",
  404: "We couldn't find what you were looking for.",
  409: "That conflicts with a recent change. Please refresh and try again.",
  429: "Too many attempts. Please wait a moment and try again.",
  500: "Something went wrong on our side. Please try again.",
};

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/**
 * Every failed request rejects with the axios error, normalised so callers can
 * just use:
 *   err.message — human-readable (backend `error`, or a friendly fallback)
 *   err.fields  — { field: message } from backend validation, or null
 *   err.status  — HTTP status, or 0 when the server couldn't be reached
 * (`err.response` stays intact.)
 */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status ?? 0;
    const data = error.response?.data;

    error.status = status;
    error.fields = data?.fields ?? null;
    error.message =
      (typeof data?.error === "string" && data.error) ||
      (status === 0
        ? error.code === "ECONNABORTED"
          ? "The server took too long to respond. Please try again."
          : "Can't reach the server. Check your connection and try again."
        : FALLBACK_MESSAGES[status] || (status >= 500 ? FALLBACK_MESSAGES[500] : "Request failed."));

    // Session expired/invalid on an authenticated call → back to *that portal's* login.
    // (Login's own 401 "Invalid email or password" carries no token, so it's left alone.)
    const sentToken = Boolean(error.config?.headers?.Authorization);
    if (status === 401 && sentToken) {
      const loginPath = PORTAL_LOGIN[getRole()] || "/login";
      clearToken();
      if (window.location.pathname !== loginPath) {
        window.location.assign(`${loginPath}?expired=1`);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
