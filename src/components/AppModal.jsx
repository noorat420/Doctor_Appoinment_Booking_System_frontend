import { useEffect } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "./ui";
import { CloseIcon, InfoIcon, WarningIcon } from "./icons";

/**
 * Animated dialog. Used for confirmations (cancel appointment, delete account)
 * and for custom content (e.g. the slot picker via `children` + no footer).
 */
function AppModal({
  show,
  title,
  message,
  type = "primary",
  confirmText = "Confirm",
  cancelText = "Cancel",
  onConfirm,
  onClose,
  disableConfirm = false,
  hideFooter = false,
  size = "md",
  children,
}) {
  // Close on Escape while open.
  useEffect(() => {
    if (!show) return;
    const onKey = (e) => e.key === "Escape" && onClose?.();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [show, onClose]);

  const isDanger = type === "danger";
  const width = size === "lg" ? "max-w-xl" : "max-w-md";

  // No DOM (server render / tests): nothing to portal into.
  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {show && (
        <motion.div
          key="backdrop"
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="app-modal-title"
            className={`flex max-h-[90vh] w-full ${width} flex-col overflow-hidden rounded-t-3xl bg-white shadow-elevated ring-1 ring-slate-900/[0.06] sm:rounded-3xl`}
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-4 px-6 pt-6">
              {!children && (
                <span
                  className={`flex size-11 shrink-0 items-center justify-center rounded-2xl ${
                    isDanger ? "bg-danger-soft text-danger" : "bg-primary-50 text-primary-600"
                  }`}
                >
                  {isDanger ? <WarningIcon className="size-6" /> : <InfoIcon className="size-6" />}
                </span>
              )}
              <div className="min-w-0 flex-1 pt-1">
                <h2 id="app-modal-title" className="text-lg font-semibold text-ink">
                  {title}
                </h2>
                {message && <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{message}</p>}
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={onClose}
                className="-mt-1 -mr-2 rounded-xl p-2 text-ink-subtle transition-colors hover:bg-slate-100 hover:text-ink"
              >
                <CloseIcon className="size-5" />
              </button>
            </div>

            {children && <div className="overflow-y-auto px-6 pt-4 pb-6">{children}</div>}

            {!hideFooter && (
              <div
                className={`${children ? "" : "mt-6"} flex flex-col-reverse gap-2 border-t border-slate-100 bg-slate-50/60 px-6 py-4 sm:flex-row sm:justify-end`}
              >
                {onConfirm && (
                  <Button variant="secondary" onClick={onClose}>
                    {cancelText}
                  </Button>
                )}
                <Button
                  variant={isDanger ? "danger" : "primary"}
                  onClick={onConfirm ? onConfirm : onClose}
                  disabled={disableConfirm}
                >
                  {confirmText || "OK"}
                </Button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

export default AppModal;
