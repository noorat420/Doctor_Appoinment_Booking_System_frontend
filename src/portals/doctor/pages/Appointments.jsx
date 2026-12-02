import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { cancelAppointment, getDoctorAppointments } from "../../../services/appointmentService";
import AppModal from "../../../components/AppModal";
import { useToast } from "../../../components/ui/toast-context";
import { Avatar, Badge, Button, Card, EmptyState, Input, PageHeader, Skeleton } from "../../../components/ui";
import { CalendarIcon, CloseIcon, SearchIcon } from "../../../components/icons";
import { splitAppointments } from "../../../lib/appointments";
import { CallLink, WhatsAppStatus } from "../../../components/doctor/WhatsAppStatus";
import { needsCall } from "../../../lib/whatsapp";
import { formatDay, formatLongDate, relativeDay } from "../../../lib/time";

const FILTERS = [
  { key: "upcoming", label: "Upcoming" },
  { key: "past", label: "Past" },
  { key: "cancelled", label: "Cancelled" },
  { key: "all", label: "All" },
];

const BADGE = {
  upcoming: { tone: "success", label: "Confirmed" },
  past: { tone: "neutral", label: "Past" },
  cancelled: { tone: "danger", label: "Cancelled" },
};

const byStartDesc = (a, b) =>
  b.date === a.date ? b.start_time.localeCompare(a.start_time) : b.date.localeCompare(a.date);

function TableSkeleton() {
  return (
    <div className="divide-y divide-slate-100">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="flex items-center gap-4 px-5 py-3.5 sm:px-6">
          <Skeleton className="size-8 rounded-full" />
          <Skeleton className="h-4 w-40" />
          <Skeleton className="ml-auto h-4 w-24" />
          <Skeleton className="hidden h-6 w-20 rounded-full sm:block" />
        </div>
      ))}
    </div>
  );
}

function DoctorAppointments() {
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const filter = FILTERS.some((f) => f.key === params.get("status")) ? params.get("status") : "upcoming";
  const date = params.get("date") || "";
  const [search, setSearch] = useState("");

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toCancel, setToCancel] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const load = useCallback(async () => {
    try {
      setAppointments(await getDoctorAppointments());
    } catch (err) {
      toast.error(err.message, { title: "Couldn't load appointments" });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const setParam = (key, value) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value) next.set(key, value);
        else next.delete(key);
        return next;
      },
      { replace: true }
    );

  const confirmCancel = async () => {
    setCancelling(true);
    try {
      await cancelAppointment(toCancel.appointment_id);
      toast.success(`We'll let ${toCancel.patient_name} know on WhatsApp.`, { title: "Appointment cancelled" });
      setToCancel(null);
      load();
    } catch (err) {
      toast.error(err.message, { title: "Couldn't cancel" });
      if (err.status === 409) {
        setToCancel(null);
        load();
      }
    } finally {
      setCancelling(false);
    }
  };

  // Tag each appointment with its group, then filter.
  const groups = splitAppointments(appointments);
  const tagged = [
    ...groups.upcoming.map((a) => ({ ...a, group: "upcoming" })),
    ...groups.past.map((a) => ({ ...a, group: "past" })),
    ...groups.cancelled.map((a) => ({ ...a, group: "cancelled" })),
  ];
  const needle = search.trim().toLowerCase();
  let rows = filter === "all" ? [...tagged].sort(byStartDesc) : tagged.filter((a) => a.group === filter);
  if (date) rows = rows.filter((a) => a.date === date);
  if (needle) rows = rows.filter((a) => a.patient_name?.toLowerCase().includes(needle));
  const hasExtraFilters = Boolean(date || needle);

  return (
    <div>
      <PageHeader eyebrow="Patients" title="Appointments" subtitle="Every booking with you, in one place." />

      <Card className="overflow-hidden">
        {/* Filters */}
        <div className="flex flex-col gap-3 border-b border-slate-100 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div role="tablist" aria-label="Status" className="grid grid-cols-4 gap-1 rounded-xl bg-slate-100/80 p-1 lg:inline-grid">
            {FILTERS.map((f) => {
              const active = f.key === filter;
              const count = f.key === "all" ? appointments.length : groups[f.key].length;
              return (
                <button
                  key={f.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setParam("status", f.key === "upcoming" ? "" : f.key)}
                  className={`flex h-9 items-center justify-center gap-1.5 rounded-lg px-3 text-[13px] font-semibold transition-colors ${
                    active ? "bg-white text-ink shadow-sm ring-1 ring-slate-900/[0.06]" : "text-ink-muted hover:text-ink"
                  }`}
                >
                  {f.label}
                  {!loading && <span className="text-[11px] text-ink-subtle">{count}</span>}
                </button>
              );
            })}
          </div>
          <div className="flex gap-2">
            <div className="flex-1 lg:w-56">
              <label htmlFor="appt-search" className="sr-only">Search patients</label>
              <Input
                id="appt-search"
                type="search"
                placeholder="Search patient"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                icon={<SearchIcon className="size-[18px]" />}
                className="h-10"
              />
            </div>
            <div className="relative w-44">
              <label htmlFor="appt-date" className="sr-only">Filter by date</label>
              <Input
                id="appt-date"
                type="date"
                value={date}
                onChange={(e) => setParam("date", e.target.value)}
                className={`h-10 ${date ? "pr-9" : ""}`}
              />
              {date && (
                <button
                  type="button"
                  aria-label="Clear date"
                  onClick={() => setParam("date", "")}
                  className="absolute top-1/2 right-1.5 -translate-y-1/2 rounded-md p-1.5 text-ink-subtle hover:bg-slate-100 hover:text-ink"
                >
                  <CloseIcon className="size-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {loading ? (
          <TableSkeleton />
        ) : rows.length === 0 ? (
          <EmptyState
            icon={<CalendarIcon className="size-7" />}
            title={hasExtraFilters ? "No matching appointments" : "Nothing here yet"}
            action={
              hasExtraFilters && (
                <Button
                  variant="secondary"
                  onClick={() => {
                    setSearch("");
                    setParam("date", "");
                  }}
                >
                  Clear filters
                </Button>
              )
            }
          >
            {hasExtraFilters
              ? "Try another date or patient name."
              : "Appointments will appear here once patients book with you."}
          </EmptyState>
        ) : (
          <>
            {/* Desktop table */}
            <table className="hidden w-full text-sm md:table">
              <thead>
                <tr className="border-b border-slate-100 text-left text-xs font-semibold tracking-wide text-ink-subtle uppercase">
                  <th scope="col" className="px-6 py-3">Patient</th>
                  <th scope="col" className="px-3 py-3">Date</th>
                  <th scope="col" className="px-3 py-3">Time</th>
                  <th scope="col" className="px-3 py-3">Status</th>
                  <th scope="col" className="px-6 py-3"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((a) => (
                  <tr key={a.appointment_id} className={`transition-colors hover:bg-slate-50/70 ${a.group !== "upcoming" ? "text-ink-muted" : ""}`}>
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={a.patient_name} fallback="P" className="size-8 text-[11px]" />
                        <div className="min-w-0">
                          <p className={`font-semibold ${a.group === "upcoming" ? "text-ink" : ""}`}>{a.patient_name}</p>
                          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                            {needsCall(a) && <CallLink phone={a.patient_phone} />}
                            <WhatsAppStatus appt={a} />
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3" title={formatLongDate(a.date)}>
                      {a.group === "upcoming" ? relativeDay(a.date) : formatDay(a.date)}
                    </td>
                    <td className="px-3 py-3 tabular-nums">{a.start_time} – {a.end_time}</td>
                    <td className="px-3 py-3"><Badge tone={BADGE[a.group].tone}>{BADGE[a.group].label}</Badge></td>
                    <td className="px-6 py-3 text-right">
                      {a.group === "upcoming" && (
                        <Button variant="danger-soft" size="sm" onClick={() => setToCancel(a)}>Cancel</Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Mobile list */}
            <ul className="divide-y divide-slate-100 md:hidden">
              {rows.map((a) => (
                <li key={a.appointment_id} className="flex items-center gap-3 px-4 py-3.5">
                  <Avatar name={a.patient_name} fallback="P" className="size-9 text-xs" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-ink">{a.patient_name}</p>
                    <p className="text-xs text-ink-muted tabular-nums">
                      {a.group === "upcoming" ? relativeDay(a.date) : formatDay(a.date)} · {a.start_time}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                      {needsCall(a) && <CallLink phone={a.patient_phone} />}
                      <WhatsAppStatus appt={a} />
                    </div>
                  </div>
                  {a.group === "upcoming" ? (
                    <Button variant="danger-soft" size="sm" onClick={() => setToCancel(a)}>Cancel</Button>
                  ) : (
                    <Badge tone={BADGE[a.group].tone}>{BADGE[a.group].label}</Badge>
                  )}
                </li>
              ))}
            </ul>
          </>
        )}
      </Card>

      <AppModal
        show={toCancel !== null}
        title="Cancel this appointment?"
        message={
          toCancel
            ? `${toCancel.patient_name} · ${formatLongDate(toCancel.date)} at ${toCancel.start_time}. The patient will be told on WhatsApp and the slot reopened.`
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

export default DoctorAppointments;
