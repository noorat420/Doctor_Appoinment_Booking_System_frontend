import { createContext, useContext } from "react";

export const ToastContext = createContext(null);

/**
 * const toast = useToast();
 * toast.success("Appointment booked");
 * toast.error("Slot already taken", { title: "Booking failed" });
 * toast.info("Saved", { duration: 2000 });
 */
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider>");
  return ctx;
}
