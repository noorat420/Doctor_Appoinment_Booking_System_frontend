import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { cancelAppointment, getMyAppointments } from "../../../services/appointmentService";
import AppModal from "../../../components/AppModal";
import { AppointmentSectionSkeleton, DateTile } from "../../../components/AppointmentSection";
import { useToast } from "../../../components/ui/toast-context";
import { Badge, Button, Card, EmptyState, PageHeader } from "../../../components/ui";
import {
  ArrowPathIcon,
  CalendarIcon,
  ClockIcon,
  PlusIcon,
  SearchIcon,
} from "../../../components/icons";
import { splitAppointments } from "../../../lib/appointments";
import { formatLongDate, formatTime, formatTimeRange, relativeDay } from "../../../lib/time";

const TABS = [
  {
    key: "upcoming",
    label: "Upcoming",
    empty: { title: "No upcoming visits", text: "When you book an appointment, it will show up here." },
  },
  {
    key: "past",
    label: "Past",
    empty: { title: "No past visits yet", text: "Appointments you've attended will appear here." },
  },
  {
    key: "cancelled",
    label: "Cancelled",
    empty: { title: "Nothing cancelled", text: "Cancelled appointments will be listed here." },
  },
];

const BADGES = {
  upcoming: { tone: "success", label: "Confirmed" },
  past: { tone: "info", label: "Completed" },
  cancelled: { tone: "danger", label: "Cancelled" },
};

function AppointmentRow({ appt, tab, onCancel }) {
  const muted = tab !== "upcoming";
  const when = relativeDay(appt.date);
  const soon = tab === "upcoming" && (when === "Today" || when === "Tomorrow");

  return (
    <li className="flex flex-col gap-4 px-5 py-4 transition-colors hover:bg-slate-50/60 sm:flex-row sm:items-center sm:justify-between sm:px-6">
      <div className="flex min-w-0 items-center gap-4">
        <DateTile iso={appt.date} muted={muted} />
        <div className="min-w-0">
          <p className={`truncate font-semibold ${muted ? "text-ink-muted" : "text-ink"}`}>
            Dr. {appt.doctor_name}
          </p>
          {appt.specialization && (
            <p className="truncate text-xs text-ink-subtle">{appt.specialization}</p>
          )}
          <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-muted" title={formatLongDate(appt.date)}>
            <ClockIcon className="size-4 text-ink-subtle" />
            {soon ? <span className="font-semibold text-primary-600">{when}</span> : when}
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {formatTimeRange(appt.start_time, appt.end_time)}
            </span>
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 self-end sm:self-auto">
        <Badge tone={BADGES[tab].tone}>{BADGES[tab].label}</Badge>
        {tab === "upcoming" ? (
          appt.can_cancel !== false && (
            <Button variant="danger-soft" size="sm" onClick={() => onCancel(appt)}>
              Cancel
            </Button>
          )
        ) : (
          appt.doctor_id && (
            <Link
              to={`/patient/doctors/${appt.doctor_id}`}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-[13px] font-semibold text-primary-700 transition-colors hover:bg-primary-50"
            >
              <ArrowPathIcon className="size-4" />
              Book again
            </Link>
          )
        )}
      </div>
    </li>
  );
}

function MyAppointments() {
  const toast = useToast();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const tab = TABS.some((t) => t.key === params.get("tab")) ? params.get("tab") : "upcoming";

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toCancel, setToCancel] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const load = useCallback(async () => {
    try {
      setAppointments(await getMyAppointments());
    } catch (err) {
      toast.error(err.message, { title: "Couldn't load appointments" });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const confirmCancel = async () => {
    setCancelling(true);
    try {
      await cancelAppointment(toCancel.appointment_id);
      toast.success("The clinic has been notified and the time is free again.", {
        title: "Appointment cancelled",
      });
      setToCancel(null);
      load();
    } catch (err) {
      toast.error(err.message, { title: "Couldn't cancel" });
      if (err.status === 409) {
        setToCancel(null);
        load(); // already cancelled elsewhere → refresh
      }
    } finally {
      setCancelling(false);
    }
  };

  const groups = splitAppointments(appointments);
  const list = groups[tab];
  const current = TABS.find((t) => t.key === tab);

  return (
    <div>
      <PageHeader
        eyebrow="Bookings"
        title="My appointments"
        subtitle="Track upcoming visits and review your history."
        actions={
          <Button onClick={() => navigate("/patient/doctors")}>
            <PlusIcon className="size-4" />
            New booking
          </Button>
        }
      />

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Appointment filter"
        className="mb-6 grid grid-cols-3 gap-1 rounded-2xl bg-slate-100/80 p-1 sm:inline-grid sm:min-w-[26rem]"
      >
        {TABS.map((t) => {
          const active = t.key === tab;
          return (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setParams(t.key === "upcoming" ? {} : { tab: t.key }, { replace: true })}
              className={`relative flex h-10 items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-colors ${
                active ? "text-ink" : "text-ink-muted hover:text-ink"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="appointments-tab-active"
                  className="absolute inset-0 rounded-xl bg-white shadow-sm ring-1 ring-slate-900/[0.06]"
                  transition={{ type: "spring", stiffness: 500, damping: 40 }}
                />
              )}
              <span className="relative">{t.label}</span>
              {!loading && (
                <span
                  className={`relative min-w-5 rounded-full px-1.5 text-[11px] leading-5 ${
                    active ? "bg-primary-50 text-primary-700" : "bg-slate-200/70 text-ink-subtle"
                  }`}
                >
                  {groups[t.key].length}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {loading ? (
        <AppointmentSectionSkeleton />
      ) : (
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={tab}
            role="tabpanel"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
          >
            {list.length === 0 ? (
              <Card>
                <EmptyState
                  icon={<CalendarIcon className="size-7" />}
                  title={current.empty.title}
                  action={
                    tab === "upcoming" && (
                      <Button onClick={() => navigate("/patient/doctors")}>
                        <SearchIcon className="size-4" />
                        Find a doctor
                      </Button>
                    )
                  }
                >
                  {current.empty.text}
                </EmptyState>
              </Card>
            ) : (
              <Card className="overflow-hidden">
                <ul className="divide-y divide-slate-100">
                  {list.map((appt) => (
                    <AppointmentRow key={appt.appointment_id} appt={appt} tab={tab} onCancel={setToCancel} />
                  ))}
                </ul>
              </Card>
            )}
          </motion.div>
        </AnimatePresence>
      )}

      <AppModal
        show={toCancel !== null}
        title="Cancel this appointment?"
        message={
          toCancel
            ? `Dr. ${toCancel.doctor_name} · ${formatLongDate(toCancel.date)} at ${formatTime(toCancel.start_time)}. The time will be released and we'll confirm the cancellation on WhatsApp.`
            : ""
        }
        type="danger"
        confirmText={cancelling ? "Cancelling..." : "Yes, cancel it"}
        cancelText="Keep it"
        onConfirm={confirmCancel}
        onClose={() => !cancelling && setToCancel(null)}
        disableConfirm={cancelling}
      />
    </div>
  );
}

export default MyAppointments;
