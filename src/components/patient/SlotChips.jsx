import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Skeleton } from "../ui";
import { CheckIcon } from "../icons";
import { dayPeriod, groupSlotsByDate } from "../../lib/appointments";
import { clinicToday, dateParts, formatLongDate, formatTime, formatTimeRange, WEEKDAYS, weekdayIndex } from "../../lib/time";

const PERIODS = [
  { key: "morning", label: "Morning", hint: "before 12 PM", tone: "bg-amber-50 text-amber-700 ring-amber-200/70" },
  { key: "afternoon", label: "Afternoon", hint: "12 PM – 5 PM", tone: "bg-sky-50 text-sky-700 ring-sky-200/70" },
  { key: "evening", label: "Evening", hint: "after 5 PM", tone: "bg-indigo-50 text-indigo-700 ring-indigo-200/70" },
];

function StepLabel({ n, title, done }) {
  return (
    <div className="mb-3.5 flex items-center gap-2.5">
      <span
        className={`flex size-6 items-center justify-center rounded-full text-xs font-bold transition-colors ${
          done ? "bg-primary-600 text-white" : "bg-primary-50 text-primary-700 ring-1 ring-primary-200"
        }`}
      >
        {done ? <CheckIcon className="size-3.5" /> : n}
      </span>
      <h3 className="text-sm font-semibold text-ink">{title}</h3>
    </div>
  );
}

function DateChip({ iso, count, active, onClick }) {
  const { month, day } = dateParts(iso);
  const label = iso === clinicToday() ? "Today" : WEEKDAYS[weekdayIndex(iso)].short;
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      aria-label={`${formatLongDate(iso)}, ${count} ${count === 1 ? "time" : "times"} available`}
      onClick={onClick}
      className={`relative flex w-[4.25rem] shrink-0 snap-start flex-col items-center rounded-2xl pt-2.5 pb-2 transition-all ${
        active
          ? "text-white"
          : "bg-slate-50 text-ink ring-1 ring-transparent hover:bg-white hover:ring-primary-200 hover:shadow-sm"
      }`}
    >
      {active && (
        <motion.span
          layoutId="slot-date-active"
          className="absolute inset-0 rounded-2xl bg-linear-to-b from-primary-500 to-primary-700 shadow-glow"
          transition={{ type: "spring", stiffness: 500, damping: 40 }}
        />
      )}
      <span className={`relative text-[11px] font-semibold ${active ? "text-primary-100" : "text-ink-subtle"}`}>
        {label}
      </span>
      <span className="relative mt-1 text-xl leading-none font-bold">{day}</span>
      <span className={`relative mt-1 text-[10px] font-bold tracking-wider ${active ? "text-primary-100" : "text-ink-subtle"}`}>
        {month}
      </span>
      <span className="relative mt-2 flex gap-0.5" aria-hidden="true">
        {Array.from({ length: Math.min(count, 4) }, (_, i) => (
          <span key={i} className={`size-1 rounded-full ${active ? "bg-white/80" : "bg-emerald-500"}`} />
        ))}
      </span>
    </button>
  );
}

function TimeChip({ slot, selected, disabled, onSelect }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={disabled}
      onClick={() => onSelect(slot)}
      title={formatTimeRange(slot.start_time, slot.end_time)}
      className={`flex h-12 min-w-[5.5rem] shrink-0 snap-start flex-col items-center justify-center rounded-xl px-3 tabular-nums ring-1 transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
        selected
          ? "bg-primary-600 text-white shadow-glow ring-primary-600"
          : "bg-white text-ink ring-slate-200 hover:-translate-y-px hover:bg-primary-50 hover:text-primary-700 hover:ring-primary-300"
      }`}
    >
      <span className="flex items-center gap-1 text-sm leading-tight font-semibold">
        {selected && <CheckIcon className="size-3.5" />}
        {formatTime(slot.start_time)}
      </span>
      <span className={`text-[10px] leading-tight ${selected ? "text-primary-100" : "text-ink-subtle"}`}>
        to {formatTime(slot.end_time)}
      </span>
    </button>
  );
}

// Mobile: one swipeable, scroll-snapping row. sm+: wraps into a grid.
const chipRow =
  "-mx-4 flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:grid sm:overflow-visible sm:px-0 sm:pb-0";

/**
 * Two-step slot picker: date chips, then time chips grouped by part of day.
 * `slots` = flat API list ({slot_id, date, start_time, end_time}), chronological.
 */
function SlotChips({ slots, selectedId, onSelect, disabled = false }) {
  const groups = groupSlotsByDate(slots);
  const dates = [...groups.keys()];

  const [activeDate, setActiveDate] = useState(null);
  // Fall back to the first date if the chosen one disappeared after a refetch.
  const currentDate = dates.includes(activeDate) ? activeDate : dates[0];
  const daySlots = groups.get(currentDate) || [];

  return (
    <div>
      <StepLabel n={1} title="Select a date" done />
      <div
        role="tablist"
        aria-label="Choose a date"
        className="-mx-4 flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0"
      >
        {dates.map((iso) => (
          <DateChip
            key={iso}
            iso={iso}
            count={groups.get(iso).length}
            active={iso === currentDate}
            onClick={() => setActiveDate(iso)}
          />
        ))}
      </div>

      <div className="mt-7 border-t border-slate-100 pt-6">
        <StepLabel n={2} title="Select a time" done={!!selectedId} />
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={currentDate}
            role="tabpanel"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16 }}
            className="space-y-5"
          >
            {currentDate && (
              <p className="text-sm text-ink-muted">
                <span className="font-semibold text-ink">{formatLongDate(currentDate)}</span> ·{" "}
                {daySlots.length} {daySlots.length === 1 ? "time" : "times"} open
              </p>
            )}
            {PERIODS.map(({ key, label, hint, tone }) => {
              const list = daySlots.filter((s) => dayPeriod(s.start_time) === key);
              if (list.length === 0) return null;
              return (
                <section key={key} aria-label={label}>
                  <div className="mb-2.5 flex items-center gap-2">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${tone}`}>
                      {label}
                    </span>
                    <span className="text-xs text-ink-subtle">{hint}</span>
                  </div>
                  <div className={`${chipRow} sm:grid-cols-4 md:grid-cols-5`}>
                    {list.map((slot) => (
                      <TimeChip
                        key={slot.slot_id}
                        slot={slot}
                        selected={slot.slot_id === selectedId}
                        disabled={disabled}
                        onSelect={onSelect}
                      />
                    ))}
                  </div>
                </section>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

export function SlotChipsSkeleton() {
  return (
    <div aria-hidden="true">
      <Skeleton className="mb-4 h-5 w-32" />
      <div className="flex gap-2 overflow-hidden">
        {Array.from({ length: 8 }, (_, i) => (
          <Skeleton key={i} className="h-[5.75rem] w-[4.25rem] shrink-0 rounded-2xl" />
        ))}
      </div>
      <Skeleton className="mt-8 h-5 w-32" />
      <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-5">
        {Array.from({ length: 10 }, (_, i) => (
          <Skeleton key={i} className="h-12 rounded-xl" />
        ))}
      </div>
    </div>
  );
}

export default SlotChips;
