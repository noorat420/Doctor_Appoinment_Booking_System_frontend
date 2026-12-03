import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { cancelAppointment, listAppointments, listDoctors } from "../../../services/managerService";
import AppModal from "../../../components/AppModal";
import BookAppointmentModal from "../../../components/manager/BookAppointmentModal";
import { CallLink, CallListCard, WhatsAppStatus } from "../../../components/manager/WhatsAppStatus";
import { useToast } from "../../../components/ui/toast-context";
import { Avatar, Badge, Button, Card, EmptyState, Input, PageHeader, Select, Skeleton } from "../../../components/ui";
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon, CloseIcon, PlusIcon } from "../../../components/icons";
import { needsCall } from "../../../lib/whatsapp";
import { formatDay, formatLongDate, formatTime, formatTimeRange, relativeDay } from "../../../lib/time";

const PAGE_SIZE = 25;

const STATUS_FILTERS = [
  { key: "scheduled", label: "Upcoming" },
  { key: "completed", label: "Completed" },
  { key: "cancelled", label: "Cancelled" },
  { key: "all", label: "All" },
];

const CANCELLED_BY = { patient: "by patient", manager: "by clinic", doctor: "by clinic" };

function StatusCell({ a }) {
  if (a.status === "cancelled") {
    return <Badge tone="danger">Cancelled {CANCELLED_BY[a.cancelled_by] ?? ""}</Badge>;
  }
  if (a.status === "completed") return <Badge tone="info">Completed</Badge>;
  return <Badge tone="success">Scheduled</Badge>;
}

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

function ManagerAppointments() {
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const status = STATUS_FILTERS.some((f) => f.key === params.get("status")) ? params.get("status") : "scheduled";
  const date = params.get("date") || "";
  const doctorId = params.get("doctor") || "";
  const page = Math.max(Number(params.get("page")) || 1, 1);

  const [doctors, setDoctors] = useState([]);
  const [result, setResult] = useState({ key: null, rows: [], total: 0, totalPages: 1 });
  const [toCancel, setToCancel] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [booking, setBooking] = useState(false);
  const ticket = useRef(0);

  const key = `${status}|${date}|${doctorId}|${page}`;

  useEffect(() => {
    listDoctors().then(setDoctors, (err) => toast.error(err.message, { title: "Couldn't load doctors" }));
  }, [toast]);

  const load = useCallback(() => {
    const id = ++ticket.current;
    listAppointments({
      status: status === "all" ? "" : status,
      date,
      doctor_id: doctorId,
      page,
      limit: PAGE_SIZE,
    }).then(
      (res) =>
        id === ticket.current &&
        setResult({ key, rows: res.data, total: res.total, totalPages: Math.max(res.total_pages, 1) }),
      (err) => {
        if (id !== ticket.current) return;
        setResult({ key, rows: [], total: 0, totalPages: 1 });
        toast.error(err.message, { title: "Couldn't load appointments" });
      }
    );
  }, [status, date, doctorId, page, key, toast]);

  useEffect(() => {
    load();
  }, [load]);

  const setFilter = (patch) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        for (const [k, v] of Object.entries(patch)) {
          if (v) next.set(k, v);
          else next.delete(k);
        }
        if (!("page" in patch)) next.delete("page"); // new filter → first page
        return next;
      },
      { replace: true }
    );

  const confirmCancel = async () => {
    setCancelling(true);
    try {
      const res = await cancelAppointment(toCancel.appointment_id);
      toast.success(
        `${toCancel.patient_name} will be told on WhatsApp.${res.slot_reopened ? " The slot is open for booking again." : ""}`,
        { title: "Appointment cancelled" }
      );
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

  const onBooked = ({ patient, slot, doctor, whatsapp_status: wa }) => {
    setBooking(false);
    const reached = ["queued", "sent", "delivered", "read"].includes(wa);
    toast.success(
      `${patient.name} with Dr. ${doctor?.name} · ${relativeDay(slot.date)} at ${formatTime(slot.start_time)}. ${
        reached ? "Confirmation sent on WhatsApp." : "WhatsApp couldn't be sent — please call the patient."
      }`,
      { title: "Appointment booked" }
    );
    load();
  };

  const loading = result.key !== key;
  const rows = result.rows;
  const hasExtraFilters = Boolean(date || doctorId);

  return (
    <div>
      <PageHeader
        eyebrow="Clinic"
        title="Appointments"
        subtitle="Every booking across all doctors. Book for patients and cancel on anyone's behalf."
        actions={
          <Button variant="clinic" onClick={() => setBooking(true)}>
            <PlusIcon className="size-4" />
            Book for patient
          </Button>
        }
      />

      {status === "scheduled" && !loading && <CallListCard appointments={rows} />}

      <Card className="overflow-hidden">
        {/* Filters */}
        <div className="flex flex-col gap-3 border-b border-slate-100 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div role="tablist" aria-label="Status" className="grid grid-cols-4 gap-1 rounded-xl bg-slate-100/80 p-1 lg:inline-grid">
            {STATUS_FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                role="tab"
                aria-selected={f.key === status}
                onClick={() => setFilter({ status: f.key === "scheduled" ? "" : f.key })}
                className={`flex h-9 items-center justify-center rounded-lg px-3 text-[13px] font-semibold transition-colors ${
                  f.key === status ? "bg-white text-ink shadow-sm ring-1 ring-slate-900/[0.06]" : "text-ink-muted hover:text-ink"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="sm:w-60">
              <label htmlFor="appt-doctor" className="sr-only">Filter by doctor</label>
              <Select id="appt-doctor" value={doctorId} onChange={(e) => setFilter({ doctor: e.target.value })} className="h-10">
                <option value="">All doctors</option>
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    Dr. {d.name}{d.is_active ? "" : " (inactive)"}
                  </option>
                ))}
              </Select>
            </div>
            <div className="relative sm:w-44">
              <label htmlFor="appt-date" className="sr-only">Filter by date</label>
              <Input
                id="appt-date"
                type="date"
                value={date}
                onChange={(e) => setFilter({ date: e.target.value })}
                className={`h-10 ${date ? "pr-9" : ""}`}
              />
              {date && (
                <button
                  type="button"
                  aria-label="Clear date"
                  onClick={() => setFilter({ date: "" })}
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
                <Button variant="secondary" onClick={() => setFilter({ date: "", doctor: "" })}>
                  Clear filters
                </Button>
              )
            }
          >
            {hasExtraFilters ? "Try another doctor or date." : "Appointments will appear here as they are booked."}
          </EmptyState>
        ) : (
          <>
            {/* Desktop table */}
            <table className="hidden w-full text-sm md:table">
              <thead>
                <tr className="border-b border-slate-100 text-left text-xs font-semibold tracking-wide text-ink-subtle uppercase">
                  <th scope="col" className="px-6 py-3">Patient</th>
                  <th scope="col" className="px-3 py-3">Doctor</th>
                  <th scope="col" className="px-3 py-3">When</th>
                  <th scope="col" className="px-3 py-3">Status</th>
                  <th scope="col" className="px-6 py-3"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((a) => {
                  const live = a.status === "scheduled";
                  return (
                    <tr key={a.appointment_id} className={`transition-colors hover:bg-slate-50/70 ${live ? "" : "text-ink-muted"}`}>
                      <td className="px-6 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar name={a.patient_name} fallback="P" className="size-8 text-[11px]" />
                          <div className="min-w-0">
                            <p className={`font-semibold ${live ? "text-ink" : ""}`}>{a.patient_name}</p>
                            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                              {needsCall(a) && <CallLink phone={a.patient_phone} />}
                              <WhatsAppStatus appt={a} />
                              {a.booked_by === "manager" && <span className="text-ink-subtle">Booked by clinic</span>}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <p className={live ? "font-medium text-ink" : ""}>Dr. {a.doctor_name}</p>
                        <p className="text-xs text-ink-subtle">
                          {a.specialization}
                          {!a.doctor_active && " · inactive"}
                        </p>
                      </td>
                      <td className="px-3 py-3" title={formatLongDate(a.date)}>
                        <p>{live ? relativeDay(a.date) : formatDay(a.date)}</p>
                        <p className="text-xs tabular-nums text-ink-subtle">{formatTimeRange(a.start_time, a.end_time)}</p>
                      </td>
                      <td className="px-3 py-3"><StatusCell a={a} /></td>
                      <td className="px-6 py-3 text-right">
                        {live && (
                          <Button variant="danger-soft" size="sm" onClick={() => setToCancel(a)}>Cancel</Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Mobile list */}
            <ul className="divide-y divide-slate-100 md:hidden">
              {rows.map((a) => (
                <li key={a.appointment_id} className="flex items-center gap-3 px-4 py-3.5">
                  <Avatar name={a.patient_name} fallback="P" className="size-9 text-xs" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-ink">{a.patient_name}</p>
                    <p className="truncate text-xs text-ink-muted">
                      Dr. {a.doctor_name} · {a.status === "scheduled" ? relativeDay(a.date) : formatDay(a.date)} · {formatTime(a.start_time)}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                      {needsCall(a) && <CallLink phone={a.patient_phone} />}
                      <WhatsAppStatus appt={a} />
                    </div>
                  </div>
                  {a.status === "scheduled" ? (
                    <Button variant="danger-soft" size="sm" onClick={() => setToCancel(a)}>Cancel</Button>
                  ) : (
                    <StatusCell a={a} />
                  )}
                </li>
              ))}
            </ul>

            {/* Pagination */}
            {result.totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-sm sm:px-6">
                <p className="text-ink-muted">
                  Page {page} of {result.totalPages} · {result.total} appointments
                </p>
                <div className="flex gap-2">
                  <Button variant="secondary" size="icon" aria-label="Previous page" disabled={page <= 1}
                          onClick={() => setFilter({ page: page - 1 > 1 ? String(page - 1) : "" })}>
                    <ChevronLeftIcon className="size-4" />
                  </Button>
                  <Button variant="secondary" size="icon" aria-label="Next page" disabled={page >= result.totalPages}
                          onClick={() => setFilter({ page: String(page + 1) })}>
                    <ChevronRightIcon className="size-4" />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </Card>

      <BookAppointmentModal
        show={booking}
        doctors={doctors}
        defaultDoctorId={Number(doctorId) || null}
        onBooked={onBooked}
        onClose={() => setBooking(false)}
      />

      <AppModal
        show={toCancel !== null}
        title="Cancel this appointment?"
        message={
          toCancel
            ? `${toCancel.patient_name} with Dr. ${toCancel.doctor_name} · ${formatLongDate(toCancel.date)} at ${formatTime(toCancel.start_time)}. The patient is told on WhatsApp; the slot reopens if it hasn't started yet.`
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

export default ManagerAppointments;
