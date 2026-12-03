import { useCallback, useEffect, useState } from "react";
import { getTodaySchedule } from "../../../services/doctorService";
import { Button, Card, EmptyState, Skeleton } from "../../../components/ui";
import { ArrowPathIcon, CalendarIcon, InfoIcon } from "../../../components/icons";
import { clinicNowTime, formatLongDate } from "../../../lib/time";

const REFRESH_MS = 60_000;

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

/**
 * The doctor's only screen: their appointments for the clinic's current day, earliest first.
 * Read-only by design — no cancel/reschedule/slot controls; the clinic manager handles changes.
 * The server decides "today" (clinic timezone), so the browser's clock/timezone can't shift it.
 */
function Today() {
  const [state, setState] = useState({ loading: true, error: null, data: null });

  const load = useCallback(async () => {
    try {
      const data = await getTodaySchedule();
      setState({ loading: false, error: null, data });
    } catch (err) {
      setState((s) => ({ ...s, loading: false, error: err.message }));
    }
  }, []);

  // Refresh every minute so changes made by the manager (and status as visits finish) show up.
  useEffect(() => {
    load();
    const id = setInterval(load, REFRESH_MS);
    return () => clearInterval(id);
  }, [load]);

  const { loading, error, data } = state;
  const appointments = data?.appointments ?? [];
  const now = clinicNowTime();
  const nextId = appointments.find((a) => a.status === "scheduled" && a.end_time > now)?.appointment_id;
  const remaining = appointments.filter((a) => a.status === "scheduled").length;

  return (
    <div>
      <div className="mb-6">
        <p className="mb-1.5 text-xs font-semibold tracking-[0.14em] text-primary-600 uppercase">Today&apos;s schedule</p>
        {data ? (
          <h1 className="text-2xl font-bold text-ink sm:text-[28px]">{formatLongDate(data.date)}</h1>
        ) : (
          <Skeleton className="h-8 w-64" />
        )}
        {data && (
          <p className="mt-1.5 text-[15px] text-ink-muted">
            {appointments.length === 0
              ? "No appointments booked."
              : `${appointments.length} ${appointments.length === 1 ? "appointment" : "appointments"} · ${remaining} still to come`}
          </p>
        )}
      </div>

      <Card className="overflow-hidden">
        {loading ? (
          <ScheduleSkeleton />
        ) : error && !data ? (
          <EmptyState
            icon={<ArrowPathIcon className="size-7" />}
            title="Couldn't load today's schedule"
            action={<Button variant="secondary" onClick={load}>Try again</Button>}
          >
            {error}
          </EmptyState>
        ) : appointments.length === 0 ? (
          <EmptyState icon={<CalendarIcon className="size-7" />} title="Nothing booked today">
            New bookings made by patients or the clinic will appear here automatically.
          </EmptyState>
        ) : (
          <ol className="divide-y divide-slate-100">
            {appointments.map((a) => {
              const s = STATUS[a.status] ?? STATUS.scheduled;
              const isNext = a.appointment_id === nextId;
              return (
                <li
                  key={a.appointment_id}
                  className={`flex items-center gap-4 px-5 py-4 sm:gap-6 sm:px-6 ${isNext ? "bg-primary-50/60" : ""}`}
                >
                  <p className={`w-28 shrink-0 font-semibold tabular-nums ${s.text}`}>
                    {a.start_time}
                    <span className="font-normal text-ink-subtle"> – {a.end_time}</span>
                  </p>
                  <p className={`min-w-0 flex-1 truncate font-medium ${s.text}`}>{a.patient_name}</p>
                  <span className="flex shrink-0 items-center gap-1.5 text-xs font-semibold text-ink-muted">
                    <span className={`size-2 rounded-full ${s.dot}`} />
                    {isNext ? "Next" : s.label}
                  </span>
                </li>
              );
            })}
          </ol>
        )}
      </Card>

      <p className="mt-4 flex items-start gap-2 text-xs text-ink-subtle">
        <InfoIcon className="mt-px size-4 shrink-0" />
        Read-only view. For cancellations, schedule changes or time off, please contact the clinic manager.
      </p>
    </div>
  );
}

export default Today;
