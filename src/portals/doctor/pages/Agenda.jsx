import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getWeekSlots } from "../../../services/slotService";
import { getDoctorAppointments } from "../../../services/appointmentService";
import { CallListCard } from "../../../components/doctor/WhatsAppStatus";
import { useToast } from "../../../components/ui/toast-context";
import {
  Avatar,
  Button,
  Card,
  CardHeader,
  EmptyState,
  PageHeader,
  Skeleton,
  StatCard,
} from "../../../components/ui";
import {
  ArrowRightIcon,
  BoltIcon,
  CalendarIcon,
  CheckCircleIcon,
  ClockIcon,
  UsersIcon,
} from "../../../components/icons";
import { useCurrentUser } from "../../../hooks/useCurrentUser";
import {
  addDays,
  clinicNowTime,
  clinicToday,
  formatDay,
  formatLongDate,
  isPastSlot,
  startOfWeek,
} from "../../../lib/time";

const DAYS_AHEAD = 7;

const greeting = () => {
  const hour = Number(clinicNowTime().slice(0, 2));
  return hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
};

const countBy = (list) => ({
  booked: list.filter((s) => s.status === "booked").length,
  available: list.filter((s) => s.status === "available").length,
  blocked: list.filter((s) => s.status === "blocked").length,
});

const byTime = (a, b) => a.start_time.localeCompare(b.start_time);

function TodayTimeline({ slots }) {
  const nextBooked = slots.find((s) => s.status === "booked" && !isPastSlot(s.date, s.start_time));

  if (slots.length === 0) {
    return (
      <EmptyState icon={<CalendarIcon className="size-7" />} title="Nothing scheduled today">
        You have no slots today. Open some from the bulk generator.
      </EmptyState>
    );
  }

  return (
    <ol className="divide-y divide-slate-100">
      {slots.map((s) => {
        const past = isPastSlot(s.date, s.start_time);
        const isNext = s === nextBooked;
        return (
          <li
            key={s.slot_id}
            className={`flex items-center gap-4 px-5 py-3 sm:px-6 ${past ? "opacity-50" : ""} ${isNext ? "bg-primary-50/60" : ""}`}
          >
            <span className="w-24 shrink-0 text-sm font-semibold text-ink tabular-nums">
              {s.start_time}
              <span className="font-normal text-ink-subtle">–{s.end_time}</span>
            </span>
            {s.status === "booked" ? (
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <Avatar name={s.patient_name} fallback="P" className="size-8 text-[11px]" />
                <span className="truncate text-sm font-semibold text-ink">{s.patient_name || "Patient"}</span>
                {isNext && (
                  <span className="ml-auto shrink-0 rounded-full bg-primary-600 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                    Up next
                  </span>
                )}
              </div>
            ) : (
              <span
                className={`flex-1 text-sm ${s.status === "available" ? "text-emerald-700" : "text-ink-subtle"}`}
              >
                {s.status === "available" ? "Open" : "Blocked"}
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

function DayRow({ iso, slots }) {
  const c = countBy(slots);
  const total = slots.length || 1;
  return (
    <li>
      <Link
        to={`/doctor/availability?week=${startOfWeek(iso)}`}
        className="group flex items-center gap-4 px-5 py-3 transition-colors hover:bg-slate-50 sm:px-6"
      >
        <span className="w-24 shrink-0 text-sm font-semibold text-ink">{formatDay(iso)}</span>
        <div className="min-w-0 flex-1">
          {slots.length === 0 ? (
            <span className="text-xs text-ink-subtle">No slots</span>
          ) : (
            <>
              {/* Widths are data-driven, hence inline style. */}
              <div className="flex h-2 overflow-hidden rounded-full bg-slate-100">
                <span className="bg-primary-500" style={{ width: `${(c.booked / total) * 100}%` }} />
                <span className="bg-emerald-400" style={{ width: `${(c.available / total) * 100}%` }} />
                <span className="bg-slate-300" style={{ width: `${(c.blocked / total) * 100}%` }} />
              </div>
              <p className="mt-1.5 text-xs text-ink-muted">
                <span className="font-semibold text-primary-700">{c.booked} booked</span> · {c.available} open
                {c.blocked > 0 && <> · {c.blocked} blocked</>}
              </p>
            </>
          )}
        </div>
        <ArrowRightIcon className="size-4 shrink-0 text-ink-subtle opacity-0 transition-opacity group-hover:opacity-100" />
      </Link>
    </li>
  );
}

function Agenda() {
  const toast = useToast();
  const navigate = useNavigate();
  const { user } = useCurrentUser();
  const today = clinicToday();
  const lastDay = addDays(today, DAYS_AHEAD);
  const [state, setState] = useState({ loading: true, slots: [] });
  const [appointments, setAppointments] = useState([]); // for the "patients to call" list

  useEffect(() => {
    let ignore = false;
    // Today + 7 days can span two Monday-based weeks.
    const weeks = [...new Set([startOfWeek(today), startOfWeek(lastDay)])];
    Promise.all(weeks.map((w) => getWeekSlots(w)))
      .then((results) => {
        if (ignore) return;
        const slots = results
          .flatMap((r) => r.slots)
          .filter((s) => s.date >= today && s.date <= lastDay);
        setState({ loading: false, slots });
      })
      .catch((err) => {
        if (ignore) return;
        setState({ loading: false, slots: [] });
        toast.error(err.message, { title: "Couldn't load your agenda" });
      });
    return () => {
      ignore = true;
    };
  }, [today, lastDay, toast]);

  useEffect(() => {
    let ignore = false;
    getDoctorAppointments()
      .then((data) => !ignore && setAppointments(data))
      .catch(() => {}); // the call list is a bonus; the agenda still works without it
    return () => {
      ignore = true;
    };
  }, []);

  const { loading, slots } = state;
  const totals = countBy(slots);
  const todaySlots = slots.filter((s) => s.date === today).sort(byTime);
  const todayBooked = todaySlots.filter((s) => s.status === "booked").length;
  const upcomingDays = Array.from({ length: DAYS_AHEAD }, (_, i) => addDays(today, i + 1));

  return (
    <div>
      <PageHeader
        eyebrow={formatLongDate(today)}
        title={`${greeting()}${user.name ? `, Dr. ${user.name.split(" ")[0]}` : ""}`}
        subtitle="Your schedule for today and the next 7 days."
        actions={
          <Button variant="clinic" onClick={() => navigate("/doctor/availability")}>
            <CalendarIcon className="size-4" />
            Availability
          </Button>
        }
      />

      <CallListCard appointments={appointments} />

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard icon={<UsersIcon className="size-6" />} value={totals.booked} label="Booked visits" loading={loading} />
        <StatCard icon={<CheckCircleIcon className="size-6" />} value={totals.available} label="Open slots" tone="success" loading={loading} />
        <StatCard icon={<ClockIcon className="size-6" />} value={totals.blocked} label="Blocked slots" tone="warn" loading={loading} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <Card className="overflow-hidden">
          <CardHeader
            title="Today"
            description={loading ? "Loading..." : `${todayBooked} booked of ${todaySlots.length} slots`}
          />
          {loading ? (
            <div className="space-y-3 p-6">
              {Array.from({ length: 5 }, (_, i) => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="size-8 rounded-full" />
                  <Skeleton className="h-4 flex-1" />
                </div>
              ))}
            </div>
          ) : (
            <TodayTimeline slots={todaySlots} />
          )}
        </Card>

        <Card className="h-fit overflow-hidden">
          <CardHeader title="Next 7 days" description="Tap a day to edit it in the matrix." />
          {loading ? (
            <div className="space-y-4 p-6">
              {Array.from({ length: DAYS_AHEAD }, (_, i) => (
                <Skeleton key={i} className="h-8 w-full" />
              ))}
            </div>
          ) : (
            <>
              <ul className="divide-y divide-slate-100">
                {upcomingDays.map((iso) => (
                  <DayRow key={iso} iso={iso} slots={slots.filter((s) => s.date === iso)} />
                ))}
              </ul>
              {slots.length === 0 && (
                <div className="border-t border-slate-100 p-5">
                  <Button variant="soft" className="w-full" onClick={() => navigate("/doctor/bulk-slots")}>
                    <BoltIcon className="size-4" />
                    Generate this week&apos;s slots
                  </Button>
                </div>
              )}
            </>
          )}
        </Card>
      </div>
    </div>
  );
}

export default Agenda;
