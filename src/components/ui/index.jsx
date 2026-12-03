// Shared UI primitives (Tailwind + Framer Motion).
// Toasts: ./Toast.jsx + ./toast-context.js · Page transitions: ./PageTransition.jsx
// Reduced motion is respected globally via <MotionConfig reducedMotion="user"> in main.jsx.
import { useState } from "react";
import { motion } from "framer-motion";
import { EyeIcon, EyeSlashIcon } from "../icons";

const cx = (...classes) => classes.filter(Boolean).join(" ");

/* ---------------------------------------------------------------- Spinner */

export function Spinner({ className = "size-5" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      role="status"
      aria-label="Loading"
      className={cx("animate-spin", className)}
    >
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.2" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/* ----------------------------------------------------------------- Button */

const buttonVariants = {
  primary:
    "bg-linear-to-b from-primary-500 to-primary-600 text-white shadow-glow " +
    "hover:from-primary-500 hover:to-primary-700 " +
    "focus-visible:ring-primary-500/30",
  secondary:
    "bg-white text-ink ring-1 ring-slate-200 shadow-sm hover:bg-slate-50 hover:ring-slate-300 " +
    "focus-visible:ring-primary-500/30",
  clinic:
    "bg-linear-to-b from-slate-800 to-slate-950 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.1),0_10px_24px_-10px_rgb(15_23_42/0.6)] " +
    "hover:from-slate-700 hover:to-slate-900 focus-visible:ring-slate-500/30",
  soft: "bg-primary-50 text-primary-700 hover:bg-primary-100 focus-visible:ring-primary-500/30",
  danger:
    "bg-linear-to-b from-red-500 to-red-600 text-white shadow-[0_10px_24px_-10px_rgb(220_53_69/0.55)] " +
    "hover:to-red-700 focus-visible:ring-red-500/30",
  "danger-soft": "bg-danger-soft text-danger hover:bg-red-100 focus-visible:ring-red-500/30",
  ghost: "text-ink-muted hover:bg-slate-100 hover:text-ink focus-visible:ring-slate-400/30",
};

const buttonSizes = {
  sm: "h-9 rounded-xl px-3.5 text-[13px] gap-1.5",
  md: "h-11 rounded-control px-5 text-sm gap-2",
  lg: "h-12 rounded-control px-6 text-[15px] gap-2",
  icon: "size-10 rounded-xl",
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  className,
  children,
  disabled,
  type = "button",
  ...props
}) {
  const isDisabled = disabled || loading;
  return (
    <motion.button
      whileTap={isDisabled ? undefined : { scale: 0.97 }}
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={cx(
        "inline-flex shrink-0 items-center justify-center font-semibold whitespace-nowrap",
        "transition-[background-color,box-shadow,color,opacity] duration-200",
        "focus-visible:ring-4 focus-visible:outline-none",
        "disabled:cursor-not-allowed disabled:opacity-55 disabled:shadow-none",
        buttonVariants[variant],
        buttonSizes[size],
        className
      )}
      {...props}
    >
      {loading && <Spinner className="size-4" />}
      {children}
    </motion.button>
  );
}

/* ------------------------------------------------------------------- Card */

export function Card({ className, interactive = false, children }) {
  return (
    <div
      className={cx(
        "rounded-card bg-white shadow-card ring-1 ring-slate-900/[0.06]",
        interactive &&
          "transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-elevated",
        className
      )}
    >
      {children}
    </div>
  );
}

export function CardHeader({ title, description, action, className }) {
  return (
    <div
      className={cx(
        "flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-5",
        className
      )}
    >
      <div>
        <h2 className="text-[15px] font-semibold text-ink">{title}</h2>
        {description && <p className="mt-0.5 text-sm text-ink-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}

/* ------------------------------------------------------------------ Badge */

const badgeTones = {
  success: "bg-success-soft text-green-700 ring-green-600/15",
  info: "bg-primary-50 text-primary-700 ring-primary-600/15",
  warn: "bg-warn-soft text-amber-700 ring-amber-600/15",
  danger: "bg-danger-soft text-red-700 ring-red-600/15",
  neutral: "bg-slate-100 text-slate-600 ring-slate-500/15",
};

const badgeDots = {
  success: "bg-success",
  info: "bg-primary-500",
  warn: "bg-warn",
  danger: "bg-danger",
  neutral: "bg-slate-400",
};

export function Badge({ tone = "neutral", dot = true, className, children }) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset",
        badgeTones[tone] || badgeTones.neutral,
        className
      )}
    >
      {dot && <span className={cx("size-1.5 rounded-full", badgeDots[tone] || badgeDots.neutral)} />}
      {children}
    </span>
  );
}

// Appointment + slot statuses → badge tone.
const statusTones = {
  booked: "success",
  scheduled: "success",
  available: "success",
  completed: "info",
  cancelled: "danger",
  blocked: "neutral",
};

export function StatusBadge({ status }) {
  const label = status ? status.charAt(0).toUpperCase() + status.slice(1) : "";
  return <Badge tone={statusTones[status]}>{label}</Badge>;
}

/* --------------------------------------------------------------- Skeleton */

// Shimmering placeholder. Size/shape via className, e.g. "h-4 w-32" or "size-14 rounded-full".
export function Skeleton({ className = "" }) {
  return (
    <div
      aria-hidden="true"
      className={cx(
        !className.includes("rounded") && "rounded-lg",
        "bg-slate-200/70 bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.65),transparent)]",
        "animate-shimmer bg-size-[200%_100%] bg-no-repeat motion-reduce:animate-none",
        className
      )}
    />
  );
}

/* ------------------------------------------------------- Alert / Empty */

const alertTones = {
  danger: "bg-danger-soft text-red-800 ring-red-600/15",
  success: "bg-success-soft text-green-800 ring-green-600/15",
  info: "bg-primary-50 text-primary-800 ring-primary-600/15",
};

export function Alert({ tone = "danger", icon, children, className }) {
  return (
    <div
      role="alert"
      className={cx(
        "flex items-start gap-2.5 rounded-control px-4 py-3 text-sm font-medium ring-1 ring-inset",
        alertTones[tone],
        className
      )}
    >
      {icon}
      <span>{children}</span>
    </div>
  );
}

export function EmptyState({ icon, title, children, action }) {
  return (
    <div className="flex flex-col items-center px-6 py-16 text-center">
      <div className="relative mb-5">
        <div className="absolute inset-0 scale-150 rounded-full bg-primary-100/60 blur-xl" />
        <div className="relative flex size-16 items-center justify-center rounded-2xl bg-linear-to-br from-white to-primary-50 text-primary-500 shadow-card ring-1 ring-primary-100">
          {icon}
        </div>
      </div>
      <h3 className="text-lg font-semibold text-ink">{title}</h3>
      {children && <p className="mt-1.5 max-w-sm text-sm text-ink-muted">{children}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

/* ------------------------------------------------------------ PageHeader */

export function PageHeader({ eyebrow, title, subtitle, actions }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && (
          <p className="mb-1.5 text-xs font-semibold tracking-[0.14em] text-primary-600 uppercase">
            {eyebrow}
          </p>
        )}
        <h1 className="text-2xl font-bold text-ink sm:text-[28px]">{title}</h1>
        {subtitle && <p className="mt-1.5 text-[15px] text-ink-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex gap-2">{actions}</div>}
    </div>
  );
}

/* ----------------------------------------------------------------- Avatar */

const initialsOf = (name, fallback) =>
  name
    ? name
        .split(" ")
        .filter(Boolean)
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : fallback;

export function Avatar({ name, fallback = "U", className = "size-11 text-sm" }) {
  return (
    <div
      className={cx(
        "flex shrink-0 items-center justify-center rounded-full font-semibold text-white",
        "bg-linear-to-br from-primary-400 to-primary-700 ring-4 ring-white shadow-sm",
        className
      )}
    >
      {initialsOf(name, fallback)}
    </div>
  );
}

/* --------------------------------------------------------------- StatCard */

const statTones = {
  primary: "from-primary-400 to-primary-600 shadow-primary-500/30",
  success: "from-emerald-400 to-green-600 shadow-green-500/30",
  warn: "from-amber-400 to-orange-500 shadow-orange-500/30",
};

export function StatCard({ icon, value, label, tone = "primary", loading = false }) {
  return (
    <Card className="relative overflow-hidden p-5">
      <div className="pointer-events-none absolute -top-10 -right-10 size-32 rounded-full bg-primary-50" />
      <div className="relative flex items-center gap-4">
        <div
          className={cx(
            "flex size-12 items-center justify-center rounded-2xl bg-linear-to-br text-white shadow-lg",
            statTones[tone]
          )}
        >
          {icon}
        </div>
        <div>
          {loading ? (
            <Skeleton className="mb-1 h-7 w-12" />
          ) : (
            <p className="text-2xl leading-tight font-bold text-ink">{value}</p>
          )}
          <p className="text-sm font-medium text-ink-muted">{label}</p>
        </div>
      </div>
    </Card>
  );
}

/* ---------------------------------------------------------------- Forms */

// Inline error under a field (React Hook Form: <FieldError message={errors.x?.message} />).
export function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-1.5 text-[13px] font-medium text-danger">
      {message}
    </p>
  );
}

const controlBase =
  "block w-full rounded-control border bg-white px-4 text-sm text-ink shadow-xs " +
  "placeholder:text-ink-subtle transition-[border-color,box-shadow] duration-200 " +
  "focus:ring-4 focus:outline-none " +
  "disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-ink-muted disabled:shadow-none";

const controlState = (invalid) =>
  invalid
    ? "border-red-300 focus:border-red-400 focus:ring-red-500/10"
    : "border-slate-200 hover:border-slate-300 focus:border-primary-400 focus:ring-primary-500/10";

// `ref` passes through (React 19), so these work with RHF's register().
export function Input({ invalid = false, icon, className, ...props }) {
  if (icon) {
    return (
      <div className="relative">
        <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-ink-subtle">
          {icon}
        </span>
        <input
          aria-invalid={invalid || undefined}
          className={cx(controlBase, controlState(invalid), "h-11 pl-10", className)}
          {...props}
        />
      </div>
    );
  }
  return (
    <input
      aria-invalid={invalid || undefined}
      className={cx(controlBase, controlState(invalid), "h-11", className)}
      {...props}
    />
  );
}

/** Password field with a show/hide toggle. Same props as <Input> (works with RHF's register()). */
export function PasswordInput({ className, ...props }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <Input {...props} type={visible ? "text" : "password"} className={cx("pr-11", className)} />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
        title={visible ? "Hide password" : "Show password"}
        className="absolute inset-y-0 right-1.5 my-auto flex size-8 items-center justify-center rounded-lg text-ink-subtle transition-colors hover:bg-slate-100 hover:text-ink focus-visible:ring-2 focus-visible:ring-primary-500/40 focus-visible:outline-none"
      >
        {visible ? <EyeSlashIcon className="size-[18px]" /> : <EyeIcon className="size-[18px]" />}
      </button>
    </div>
  );
}

export function Select({ invalid = false, className, children, ...props }) {
  return (
    <div className="relative">
      <select
        aria-invalid={invalid || undefined}
        className={cx(controlBase, controlState(invalid), "h-11 appearance-none pr-10", className)}
        {...props}
      >
        {children}
      </select>
      <svg
        viewBox="0 0 20 20"
        fill="currentColor"
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-ink-subtle"
      >
        <path
          fillRule="evenodd"
          d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06Z"
          clipRule="evenodd"
        />
      </svg>
    </div>
  );
}

export function Field({ label, htmlFor, error, hint, required, className, children }) {
  return (
    <div className={cx("mb-5", className)}>
      {label && (
        <label htmlFor={htmlFor} className="mb-2 block text-[13px] font-semibold text-ink">
          {label}
          {required && <span className="ml-0.5 text-danger">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <FieldError message={error} />
      ) : (
        hint && <p className="mt-1.5 text-xs text-ink-subtle">{hint}</p>
      )}
    </div>
  );
}
