import { motion } from "framer-motion";
import { FEATURED_SPECIALTIES } from "../../lib/specialties";

/**
 * Horizontal, swipeable specialty chips ("All" + featured specialties).
 * `value` is the active specialization ("" = all); `onChange(value)`.
 * If `value` isn't a featured one (e.g. from a URL), it's shown as an extra chip.
 */
function SpecialtyFilter({ value = "", onChange, className = "" }) {
  const options = [{ value: "", label: "All" }, ...FEATURED_SPECIALTIES];
  if (value && !options.some((o) => o.value === value)) options.push({ value, label: value });

  return (
    <div
      role="radiogroup"
      aria-label="Filter by specialty"
      className={`-mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 ${className}`}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value || "all"}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(opt.value)}
            className={`relative flex h-10 shrink-0 snap-start items-center gap-2 rounded-full px-4 text-sm font-semibold whitespace-nowrap ring-1 transition-colors ${
              active
                ? "text-white ring-primary-600"
                : "bg-white text-ink-muted ring-slate-200 hover:text-ink hover:ring-slate-300"
            }`}
          >
            {active && (
              <motion.span
                layoutId="specialty-chip-active"
                className="absolute inset-0 rounded-full bg-linear-to-b from-primary-500 to-primary-600 shadow-glow"
                transition={{ type: "spring", stiffness: 500, damping: 40 }}
              />
            )}
            {opt.Icon && <opt.Icon className="relative size-4" />}
            <span className="relative">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export default SpecialtyFilter;
