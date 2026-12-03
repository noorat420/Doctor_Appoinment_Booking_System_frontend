import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { getSchedule } from "../../../services/doctorService";
import { Button, Card, EmptyState, Skeleton } from "../../../components/ui";
import {
  ArrowPathIcon,
  CalendarIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  InfoIcon,
} from "../../../components/icons";
import { addDays, clinicNowTime, dateParts, formatLongDate, formatTime, WEEKDAYS, weekdayIndex } from "../../../lib/time";

const REFRESH_MS = 60_000;
const HORIZON_DAYS = 30; // must match the backend's SCHEDULE_HORIZON_DAYS

const STATUS = {
  scheduled: { label: "Scheduled", dot: "bg-primary-500", text: "text-ink" },
  completed: { label: "Done", dot: "bg-slate-300", text: "text-ink-subtle" },
};

function ScheduleSkeleton() {
  return (
    <ul aria-hidden="true" className="divide-y divide-slate-100">
      {Array.from({ length: 5 }, (_, i) => (
        <li key={i} className="flex items-center gap-5 px-5 py-4 sm:px-6">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-5 w-40" />
          <Skeleton className="ml-auto h-5 w-16" />
        </li>
      ))}
    </ul>
  );
}

function DayChip({ iso, count, today, active, onClick }) {
  const { day, month } = dateParts(iso);
  const label = iso === today ? "Today" : WEEKDAYS[weekdayIndex(iso)].short;
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      aria-label={`${formatLongDate(iso)}, ${count} ${count === 1 ? "appointment" : "appointments"}`}
      onClick={onClick}
      data-date={iso}
      className={`relative flex w-16 shrink-0 snap-start flex-col items-center rounded-2xl py-2.5 ring-1 transition-colors ${
        active ? "text-white ring-slate-900" : "bg-white text-ink ring-slate-200 hover:bg-slate-50 hover:ring-slate-300"
      }`}
    >
      {active && (
        <motion.span
          layoutId="doctor-day-active"
          className="absolute inset-0 rounded-2xl bg-slate-900"
          transition={{ type: "spring", stiffness: 500, damping: 40 }}
        />
      )}
      <span className={`relative text-[11px] font-semibold ${active ? "text-slate-300" : "text-ink-subtle"}`}>
        {label}
      </span>
      <span className="relative mt-0.5 text-lg leading-none font-bold">{day}</span>
      <span className={`relative mt-0.5 text-[10px] font-bold tracking-wider ${active ? "text-slate-400" : "text-ink-subtle"}`}>
        {month}
      </span>
      <span
        className={`relative mt-1.5 min-w-6 rounded-full px-1.5 text-[11px] font-semibold tabular-nums ${
          count === 0
            ? active
              ? "text-slate-400"
              : "text-ink-subtle/60"
            : active
              ? "bg-white/15 text-white"
              : "bg-primary-50 text-primary-700"
        }`}
      >
        {count === 0 ? "–" : count}
      </span>
    </button>
  );
}

/**
 * The doctor's only screen. Opens on the clinic's today; the strip and date picker let the
 * doctor look ahead up to 30 days. Read-only — the clinic manager handles all changes.
 * The server decides "today" (clinic timezone), so the browser's clock can't shift it.
 */
function Today() {
  const [selected, setSelected] = useState(null); // null = today (server decides)
  const [state, setState] = useState({ loading: true, error: null, data: null });
  const stripRef = useRef(null);

  const load = useCallback(async (date, { quiet = false } = {}) => {
    if (!quiet) setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const data = await getSchedule(date);
      setState({ loading: false, error: null, data });
    } catch (err) {
      setState((s) => ({ ...s, loading: false, error: err.message }));
    }
  }, []);

  useEffect(() => {
    load(selected);
  }, [load, selected]);

  // Refresh every minute so the manager's changes (and visits finishing) show up.
  useEffect(() => {
    const id = setInterval(() => load(selected, { quiet: true }), REFRESH_MS);
    return () => clearInterval(id);
  }, [load, selected]);

  const { loading, error, data } = state;
  const today = data?.today;
  const current = selected ?? today;
  const lastDay = today ? addDays(today, HORIZON_DAYS) : null;
  const isToday = current && current === today;

  // Keep the selected chip in view when it changes (arrows / date picker).
  useEffect(() => {
    if (!current || !stripRef.current) return;
    stripRef.current
      .querySelector(`[data-date="${current}"]`)
      ?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [current, today]);

  const pick = (iso) => {
    if (!today || !iso || iso < today || iso > lastDay) return;
    setSelected(iso === today ? null : iso);
  };

  // Only show the list once it belongs to the selected day (avoids a flash of the old day).
  const showing = data && data.date === current ? data : null;
  const appointments = showing?.appointments ?? [];
  const now = clinicNowTime();
  const nextId = isToday
    ? appointments.find((a) => a.status === "scheduled" && a.end_time > now)?.appointment_id
    : null;
  const remaining = appointments.filter((a) => a.status === "scheduled").length;
  const upcomingTotal = data?.days?.slice(1).reduce((n, d) => n + d.count, 0) ?? 0;

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1.5 text-xs font-semibold tracking-[0.14em] text-primary-600 uppercase">
            {isToday ? "Today's schedule" : "Upcoming schedule"}
          </p>
          {current ? (
            <h1 className="text-2xl font-bold text-ink sm:text-[28px]">{formatLongDate(current)}</h1>
          ) : (
            <Skeleton className="h-8 w-64" />
          )}
          {showing && (
            <p className="mt-1.5 text-[15px] text-ink-muted">
              {appointments.length === 0
                ? "No appointments booked."
                : isToday
                  ? `${appointments.length} ${appointments.length === 1 ? "appointment" : "appointments"} · ${remaining} still to come`
                  : `${appointments.length} ${appointments.length === 1 ? "appointment" : "appointments"}`}
            </p>
          )}
        </div>

        {today && (
          <div className="flex items-center gap-2">
            {!isToday && (
              <Button variant="secondary" size="sm" onClick={() => setSelected(null)}>
                Today
              </Button>
            )}
            <label className="relative">
              <span className="sr-only">Pick a date</span>
              <CalendarIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-subtle" />
              <input
                type="date"
                value={current}
                min={today}
                max={lastDay}
                onChange={(e) => pick(e.target.value)}
                className="h-9 rounded-xl bg-white pr-3 pl-9 text-[13px] font-semibold text-ink shadow-sm ring-1 ring-slate-200 hover:ring-slate-300 focus:ring-2 focus:ring-slate-400 focus:outline-none"
              />
            </label>
          </div>
        )}
      </div>

      {/* 31-day strip: today + 30 days ahead, with booking counts */}
      {data?.days && (
        <div className="mb-5 flex items-center gap-2">
          <button
            type="button"
            aria-label="Previous day"
            disabled={isToday}
            onClick={() => pick(addDays(current, -1))}
            className="hidden size-9 shrink-0 items-center justify-center rounded-xl bg-white text-ink-muted ring-1 ring-slate-200 hover:text-ink disabled:opacity-40 sm:flex"
          >
            <ChevronLeftIcon className="size-4" />
          </button>
          <div
            ref={stripRef}
            role="tablist"
            aria-label="Choose a day"
            className="-mx-4 flex min-w-0 flex-1 snap-x gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none] sm:mx-0 sm:px-1"
          >
            {data.days.map((d) => (
              <DayChip
                key={d.date}
                iso={d.date}
                count={d.count}
                today={today}
                active={d.date === current}
                onClick={() => pick(d.date)}
              />
            ))}
          </div>
          <button
            type="button"
            aria-label="Next day"
            disabled={current === lastDay}
            onClick={() => pick(addDays(current, 1))}
            className="hidden size-9 shrink-0 items-center justify-center rounded-xl bg-white text-ink-muted ring-1 ring-slate-200 hover:text-ink disabled:opacity-40 sm:flex"
          >
            <ChevronRightIcon className="size-4" />
          </button>
        </div>
      )}

      <Card className="overflow-hidden">
        {loading && !showing ? (
          <ScheduleSkeleton />
        ) : error && !showing ? (
          <EmptyState
            icon={<ArrowPathIcon className="size-7" />}
            title="Couldn't load the schedule"
            action={<Button variant="secondary" onClick={() => load(selected)}>Try again</Button>}
          >
            {error}
          </EmptyState>
        ) : appointments.length === 0 ? (
          <EmptyState
            icon={<CalendarIcon className="size-7" />}
            title={isToday ? "Nothing booked today" : "Nothing booked this day"}
          >
            New bookings made by patients or the clinic will appear here automatically.
          </EmptyState>
        ) : (
          <AnimatePresence mode="wait" initial={false}>
            <motion.ol
              key={current}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="divide-y divide-slate-100"
            >
              {appointments.map((a) => {
                const s = STATUS[a.status] ?? STATUS.scheduled;
                const isNext = a.appointment_id === nextId;
                return (
                  <li
                    key={a.appointment_id}
                    className={`flex items-center gap-4 px-5 py-4 sm:gap-6 sm:px-6 ${isNext ? "bg-primary-50/60" : ""}`}
                  >
                    <p className={`w-40 shrink-0 font-semibold tabular-nums ${s.text}`}>
                      {formatTime(a.start_time)}
                      <span className="font-normal text-ink-subtle"> – {formatTime(a.end_time)}</span>
                    </p>
                    <p className={`min-w-0 flex-1 truncate font-medium ${s.text}`}>{a.patient_name}</p>
                    <span className="flex shrink-0 items-center gap-1.5 text-xs font-semibold text-ink-muted">
                      <span className={`size-2 rounded-full ${s.dot}`} />
                      {isNext ? "Next" : s.label}
                    </span>
                  </li>
                );
              })}
            </motion.ol>
          </AnimatePresence>
        )}
      </Card>

      {data && (
        <p className="mt-4 text-sm text-ink-muted">
          <span className="font-semibold text-ink">{upcomingTotal}</span>{" "}
          {upcomingTotal === 1 ? "booking" : "bookings"} in the next {HORIZON_DAYS} days.
        </p>
      )}

      <p className="mt-2 flex items-start gap-2 text-xs text-ink-subtle">
        <InfoIcon className="mt-px size-4 shrink-0" />
        Read-only view. For cancellations, schedule changes or time off, please contact the clinic manager.
      </p>
    </div>
  );
}

export default Today;
