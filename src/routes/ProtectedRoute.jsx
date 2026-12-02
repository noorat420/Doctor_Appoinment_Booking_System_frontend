import { Navigate } from "react-router-dom";
import { getCurrentUser, logout, PORTAL_HOME, PORTAL_LOGIN } from "../services/authService";

/**
 * - No / expired token → that portal's own sign-in screen.
 * - Signed in with the other role → back to *their* portal home
 *   (a patient can never land on a doctor page, and vice versa).
 */
function ProtectedRoute({ children, allowedRole }) {
  const user = getCurrentUser();

  if (!user) {
    logout(); // clear an expired/garbled token
    return <Navigate to={PORTAL_LOGIN[allowedRole] || "/login"} replace />;
  }

  if (allowedRole && user.role !== allowedRole) {
    return <Navigate to={PORTAL_HOME[user.role] || "/login"} replace />;
  }

  return children;
}

export default ProtectedRoute;
