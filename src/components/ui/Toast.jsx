import { useCallback, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ToastContext } from "./toast-context";
import { CheckCircleIcon, CloseIcon, InfoIcon, WarningIcon } from "../icons";

const tones = {
  success: { Icon: CheckCircleIcon, iconClass: "text-success bg-success-soft", bar: "bg-success" },
  error: { Icon: WarningIcon, iconClass: "text-danger bg-danger-soft", bar: "bg-danger" },
  info: { Icon: InfoIcon, iconClass: "text-primary-600 bg-primary-50", bar: "bg-primary-500" },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(0);

  const dismiss = useCallback((id) => {
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (tone, message, { title, duration = 4000 } = {}) => {
      const id = ++nextId.current;
      // Keep at most 4 on screen.
      setToasts((list) => [...list.slice(-3), { id, tone, title, message, duration }]);
      if (duration > 0) setTimeout(() => dismiss(id), duration);
      return id;
    },
    [dismiss]
  );

  const api = useMemo(
    () => ({
      success: (message, opts) => push("success", message, opts),
      error: (message, opts) => push("error", message, opts),
      info: (message, opts) => push("info", message, opts),
      dismiss,
    }),
    [push, dismiss]
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 top-4 z-[60] flex flex-col items-center gap-2.5 sm:inset-x-auto sm:top-auto sm:right-6 sm:bottom-6 sm:items-end"
      >
        <AnimatePresence initial={false}>
          {toasts.map((t) => {
            const { Icon, iconClass, bar } = tones[t.tone];
            return (
              <motion.div
                key={t.id}
                layout
                initial={{ opacity: 0, y: 16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.15 } }}
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                role={t.tone === "error" ? "alert" : "status"}
                className="pointer-events-auto relative flex w-full max-w-sm items-start gap-3 overflow-hidden rounded-2xl bg-white/95 p-4 pr-10 shadow-elevated ring-1 ring-slate-900/[0.06] backdrop-blur"
              >
                <span className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${iconClass}`}>
                  <Icon className="size-5" />
                </span>
                <div className="min-w-0 pt-0.5">
                  {t.title && <p className="text-sm font-semibold text-ink">{t.title}</p>}
                  <p className={`text-sm ${t.title ? "text-ink-muted" : "font-medium text-ink"}`}>
                    {t.message}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Dismiss notification"
                  onClick={() => dismiss(t.id)}
                  className="absolute top-3 right-3 rounded-lg p-1 text-ink-subtle transition-colors hover:bg-slate-100 hover:text-ink"
                >
                  <CloseIcon className="size-4" />
                </button>
                {t.duration > 0 && (
                  <motion.span
                    className={`absolute bottom-0 left-0 h-0.5 ${bar} opacity-60`}
                    initial={{ width: "100%" }}
                    animate={{ width: "0%" }}
                    transition={{ duration: t.duration / 1000, ease: "linear" }}
                  />
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
