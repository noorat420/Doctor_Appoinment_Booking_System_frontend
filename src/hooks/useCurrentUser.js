import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchUserProfile, getCurrentUser, logout, PORTAL_LOGIN } from "../services/authService";

/**
 * Signed-in user for layouts/pages: role comes from the token immediately,
 * name/email/phone from /auth/me. `signOut()` returns to the user's own portal login.
 */
export function useCurrentUser() {
  const navigate = useNavigate();
  const [user, setUser] = useState(() => {
    const session = getCurrentUser();
    return { name: "", email: "", phone: null, role: session?.role ?? null, loading: true };
  });

  useEffect(() => {
    let cancelled = false;
    if (!getCurrentUser()) return undefined;
    fetchUserProfile()
      .then((p) => !cancelled && setUser({ name: p.name, email: p.email, phone: p.phone ?? null, role: p.role, loading: false }))
      .catch(() => !cancelled && setUser((u) => ({ ...u, loading: false })));
    return () => {
      cancelled = true;
    };
  }, []);

  const signOut = useCallback(() => {
    const loginPath = PORTAL_LOGIN[user.role] || "/login";
    logout();
    navigate(loginPath, { replace: true });
  }, [navigate, user.role]);

  // Local update after a successful save (e.g. phone), without refetching /auth/me.
  const updateUser = useCallback((patch) => setUser((u) => ({ ...u, ...patch })), []);

  return { user, signOut, updateUser };
}
