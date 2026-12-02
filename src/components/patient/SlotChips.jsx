import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Skeleton } from "../ui";
import { CheckIcon } from "../icons";
import { dayPeriod, groupSlotsByDate } from "../../lib/appointments";
import { clinicToday, dateParts, formatLongDate, WEEKDAYS, weekdayIndex } from "../../lib/time";

const PERIODS = [
  { key: "morning", label: "Morning" },
  { key: "afternoon", label: "Afternoon" },
  { key: "evening", label: "Evening" },
];

// Mobile: one swipeable, scroll-snapping row. sm+: wraps into a grid.
const chipRow =
  "-mx-4 flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:grid sm:overflow-visible sm:px-0 sm:pb-0";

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
      className={`relative flex w-[4.5rem] shrink-0 snap-start flex-col items-center rounded-2xl py-2.5 ring-1 transition-colors sm:w-auto ${
        active
          ? "text-white ring-primary-600"
          : "bg-white text-ink ring-slate-200 hover:bg-primary-50/60 hover:ring-primary-200"
      }`}
    >
      {active && (
        <motion.span
          layoutId="slot-date-active"
          className="absolute inset-0 rounded-2xl bg-linear-to-b from-primary-500 to-primary-600 shadow-glow"
          transition={{ type: "spring", stiffness: 500, damping: 40 }}
        />
      )}
      <span className={`relative text-[11px] font-semibold ${active ? "text-primary-100" : "text-ink-subtle"}`}>
        {label}
      </span>
      <span className="relative mt-0.5 text-xl leading-none font-bold">{day}</span>
      <span className={`relative mt-1 text-[10px] font-bold tracking-wider ${active ? "text-primary-100" : "text-ink-subtle"}`}>
        {month}
      </span>
      <span
        className={`relative mt-1.5 rounded-full px-1.5 text-[10px] font-semibold ${
          active ? "bg-white/20 text-white" : "bg-success-soft text-green-700"
        }`}
      >
        {count} open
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
      title={`${slot.start_time} – ${slot.end_time}`}
      className={`flex h-11 min-w-[5.5rem] shrink-0 snap-start items-center justify-center gap-1.5 rounded-xl px-3 text-sm font-semibold tabular-nums ring-1 transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
        selected
          ? "bg-primary-600 text-white shadow-glow ring-primary-600"
          : "bg-white text-ink ring-slate-200 hover:-translate-y-px hover:bg-primary-50 hover:text-primary-700 hover:ring-primary-300"
      }`}
    >
      {selected && <CheckIcon className="size-4" />}
      {slot.start_time}
    </button>
  );
}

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
      <div role="tablist" aria-label="Choose a date" className={`${chipRow} sm:grid-cols-5 lg:grid-cols-7`}>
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

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={currentDate}
          role="tabpanel"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.16 }}
          className="mt-6 space-y-5"
        >
          {currentDate && (
            <p className="text-sm font-semibold text-ink">{formatLongDate(currentDate)}</p>
          )}
          {PERIODS.map(({ key, label }) => {
            const list = daySlots.filter((s) => dayPeriod(s.start_time) === key);
            if (list.length === 0) return null;
            return (
              <section key={key} aria-label={label}>
                <h4 className="mb-2.5 text-xs font-semibold tracking-wider text-ink-subtle uppercase">
                  {label} <span className="text-ink-subtle/70">· {list.length}</span>
                </h4>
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
  );
}

export function SlotChipsSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="flex gap-2 overflow-hidden">
        {Array.from({ length: 7 }, (_, i) => (
          <Skeleton key={i} className="h-[6.25rem] w-[4.5rem] shrink-0 rounded-2xl sm:flex-1" />
        ))}
      </div>
      <Skeleton className="mt-6 h-4 w-48" />
      <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-5">
        {Array.from({ length: 10 }, (_, i) => (
          <Skeleton key={i} className="h-11 rounded-xl" />
        ))}
      </div>
    </div>
  );
}

export default SlotChips;
