import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  blockDay,
  bulkCreateSlots,
  getWeekSlots,
  listDoctors,
  setSlotStatus,
} from "../../../services/managerService";
import AppModal from "../../../components/AppModal";
import BulkSlotForm from "../../../components/manager/BulkSlotForm";
import SlotMatrix, { MatrixLegend } from "../../../components/manager/SlotMatrix";
import { useToast } from "../../../components/ui/toast-context";
import { Alert, Button, Card, EmptyState, PageHeader, Select, Skeleton } from "../../../components/ui";
import {
  ArrowPathIcon,
  BoltIcon,
  CalendarIcon,
  CheckCircleIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  InfoIcon,
  UsersIcon,
} from "../../../components/icons";
import { addDays, clinicToday, formatDay, formatLongDate, isISODate, isPastSlot, startOfWeek } from "../../../lib/time";

const VIEWS = [
  { key: "week", label: "Week view", Icon: CalendarIcon },
  { key: "bulk", label: "Bulk generate", Icon: BoltIcon },
];

const weekLabel = (start) => {
  const end = addDays(start, 6);
  return `${formatDay(start)} – ${formatDay(end)} ${end.slice(0, 4)}`;
};

function MatrixSkeleton() {
  return (
    <div aria-hidden="true" className="space-y-2">
      {Array.from({ length: 7 }, (_, r) => (
        <div key={r} className="grid grid-cols-8 gap-1.5">
          {Array.from({ length: 8 }, (_, i) => (
            <Skeleton key={i} className={r === 0 ? "h-16 rounded-xl" : "h-11 rounded-lg"} />
          ))}
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ week */

function WeekView({ doctorId, weekStart, thisWeek, goToWeek, onGenerate }) {
  const toast = useToast();
  const [data, setData] = useState({ key: null, slots: [], error: false });
  const [pending, setPending] = useState(() => new Set());
  const [blockTarget, setBlockTarget] = useState(null);
  const [blocking, setBlocking] = useState(false);
  const ticket = useRef(0);
  const key = `${doctorId}:${weekStart}`;

  const fetchWeek = useCallback(() => {
    const id = ++ticket.current;
    return getWeekSlots(doctorId, weekStart).then(
      (res) => id === ticket.current && setData({ key, slots: res.slots, error: false }),
      (err) => {
        if (id !== ticket.current) return;
        setData({ key, slots: [], error: true });
        toast.error(err.message, { title: "Couldn't load this week" });
      }
    );
  }, [doctorId, weekStart, key, toast]);

  useEffect(() => {
    fetchWeek();
  }, [fetchWeek]);

  const markPending = (id, on) =>
    setPending((prev) => {
      const next = new Set(prev);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });

  const patchSlot = (id, status) =>
    setData((prev) => ({ ...prev, slots: prev.slots.map((s) => (s.slot_id === id ? { ...s, status } : s)) }));

  // Optimistic toggle; roll back if the server says no.
  const toggle = async (slot) => {
    const previous = slot.status;
    const next = previous === "available" ? "blocked" : "available";
    patchSlot(slot.slot_id, next);
    markPending(slot.slot_id, true);
    try {
      await setSlotStatus(slot.slot_id, next);
    } catch (err) {
      patchSlot(slot.slot_id, previous);
      toast.error(err.message, { title: "Couldn't update slot" });
      if (err.status === 409 || err.status === 400) fetchWeek(); // booked / passed meanwhile
    } finally {
      markPending(slot.slot_id, false);
    }
  };

  const confirmBlockDay = async () => {
    setBlocking(true);
    try {
      const res = await blockDay(doctorId, blockTarget);
      toast.success(
        res.skipped_booked
          ? `${res.blocked} slots blocked. ${res.skipped_booked} booked ${res.skipped_booked === 1 ? "visit stays" : "visits stay"} — cancel from Appointments if needed.`
          : `${res.blocked} slots blocked.`,
        { title: `${formatDay(blockTarget)} blocked` }
      );
      setBlockTarget(null);
      fetchWeek();
    } catch (err) {
      toast.error(err.message, { title: "Couldn't block the day" });
    } finally {
      setBlocking(false);
    }
  };

  const loading = data.key !== key;
  const { slots } = data;
  const count = (status) => slots.filter((s) => s.status === status).length;
  const blockDaySlots = blockTarget ? slots.filter((s) => s.date === blockTarget && !isPastSlot(s.date, s.start_time)) : [];

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-col gap-4 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="icon" aria-label="Previous week" onClick={() => goToWeek(addDays(weekStart, -7))}>
            <ChevronLeftIcon className="size-4" />
          </Button>
          <Button variant="secondary" size="icon" aria-label="Next week" onClick={() => goToWeek(addDays(weekStart, 7))}>
            <ChevronRightIcon className="size-4" />
          </Button>
          <div className="ml-2">
            <p className="text-[15px] font-semibold text-ink">{weekLabel(weekStart)}</p>
            {weekStart !== thisWeek && (
              <button type="button" onClick={() => goToWeek(thisWeek)} className="text-xs font-semibold text-primary-600 hover:text-primary-700">
                Back to this week
              </button>
            )}
          </div>
        </div>
        {!loading && (
          <div className="flex gap-2 text-xs font-semibold">
            <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-emerald-700">{count("available")} open</span>
            <span className="rounded-full bg-primary-50 px-3 py-1.5 text-primary-700">{count("booked")} booked</span>
            <span className="rounded-full bg-slate-100 px-3 py-1.5 text-slate-600">{count("blocked")} blocked</span>
          </div>
        )}
      </div>

      <div className="p-4 sm:p-6">
        {loading ? (
          <MatrixSkeleton />
        ) : data.error ? (
          <EmptyState
            icon={<ArrowPathIcon className="size-7" />}
            title="Couldn't load this week"
            action={<Button variant="secondary" onClick={fetchWeek}>Try again</Button>}
          />
        ) : slots.length === 0 ? (
          <EmptyState
            icon={<CalendarIcon className="size-7" />}
            title="No slots this week"
            action={
              <Button onClick={onGenerate}>
                <BoltIcon className="size-4" />
                Generate slots
              </Button>
            }
          >
            Create a week of appointments in one go with the bulk generator.
          </EmptyState>
        ) : (
          <SlotMatrix weekStart={weekStart} slots={slots} pending={pending} onToggle={toggle} onBlockDay={setBlockTarget} />
        )}
      </div>

      <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-3.5 sm:px-6">
        <MatrixLegend />
      </div>

      <AppModal
        show={blockTarget !== null}
        title={blockTarget ? `Block ${formatLongDate(blockTarget)}?` : ""}
        message={
          blockTarget
            ? `All ${blockDaySlots.filter((s) => s.status === "available").length} open slots that day will be hidden from patients. Booked visits (${blockDaySlots.filter((s) => s.status === "booked").length}) are kept — cancel them from Appointments if the doctor is away.`
            : ""
        }
        type="danger"
        confirmText={blocking ? "Blocking..." : "Block day"}
        cancelText="Keep open"
        onConfirm={confirmBlockDay}
        onClose={() => !blocking && setBlockTarget(null)}
        disableConfirm={blocking}
      />
    </Card>
  );
}

/* ------------------------------------------------------------------ bulk */

function BulkView({ doctor, onView }) {
  const toast = useToast();
  const [result, setResult] = useState(null);

  const create = async (values) => {
    try {
      const res = await bulkCreateSlots(doctor.id, values);
      setResult({ ...res, from: values.start_date, to: values.end_date });
      toast.success(`Created ${res.created}, skipped ${res.skipped} that already existed.`, {
        title: `Slots generated for Dr. ${doctor.name}`,
      });
      return res;
    } catch (err) {
      toast.error(err.message, { title: "Couldn't generate slots" });
      throw err;
    }
  };

  return (
    <div>
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mb-6 flex flex-col gap-4 rounded-card bg-success-soft p-5 ring-1 ring-green-600/15 sm:flex-row sm:items-center"
          >
            <CheckCircleIcon className="size-8 shrink-0 text-success" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-green-900">
                Created {result.created} {result.created === 1 ? "slot" : "slots"}
                {result.skipped > 0 && <>, skipped {result.skipped} that overlapped existing ones</>}
              </p>
              <p className="text-sm text-green-800">
                Dr. {doctor.name} · {formatDay(result.from)} – {formatDay(result.to)}
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => onView(startOfWeek(result.from))}>
                View week
              </Button>
              <Button variant="ghost" size="icon" aria-label="Dismiss" onClick={() => setResult(null)}>
                <CloseIcon className="size-4" />
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <BulkSlotForm key={doctor.id} onSubmit={create} />
    </div>
  );
}

/* ------------------------------------------------------------------ page */

function ManagerSchedule() {
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const [doctors, setDoctors] = useState(null);

  useEffect(() => {
    listDoctors()
      .then(setDoctors)
      .catch((err) => {
        setDoctors([]);
        toast.error(err.message, { title: "Couldn't load doctors" });
      });
  }, [toast]);

  const thisWeek = startOfWeek(clinicToday());
  const weekParam = params.get("week");
  const weekStart = isISODate(weekParam) ? startOfWeek(weekParam) : thisWeek;
  const view = params.get("view") === "bulk" ? "bulk" : "week";
  const doctorId = Number(params.get("doctor")) || null;
  const doctor = doctors?.find((d) => d.id === doctorId) ?? null;

  const update = (patch) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        for (const [k, v] of Object.entries(patch)) {
          if (v) next.set(k, v);
          else next.delete(k);
        }
        return next;
      },
      { replace: true }
    );

  return (
    <div>
      <PageHeader
        eyebrow="Clinic"
        title="Schedule & slots"
        subtitle="Generate appointment slots for any doctor, block days off and reopen times."
      />

      <Card className="mb-6 flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="sm:w-80">
          <label htmlFor="schedule-doctor" className="mb-1.5 block text-[13px] font-semibold text-ink">Doctor</label>
          {doctors === null ? (
            <Skeleton className="h-11 w-full" />
          ) : (
            <Select id="schedule-doctor" value={doctorId ?? ""} onChange={(e) => update({ doctor: e.target.value })}>
              <option value="">Select a doctor…</option>
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  Dr. {d.name} — {d.specialization}{d.is_active ? "" : " (inactive)"}
                </option>
              ))}
            </Select>
          )}
        </div>
        <div role="tablist" aria-label="View" className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100/80 p-1 sm:inline-grid">
          {VIEWS.map((v) => (
            <button
              key={v.key}
              type="button"
              role="tab"
              aria-selected={v.key === view}
              onClick={() => update({ view: v.key === "week" ? "" : v.key })}
              className={`flex h-9 items-center justify-center gap-1.5 rounded-lg px-4 text-[13px] font-semibold transition-colors ${
                v.key === view ? "bg-white text-ink shadow-sm ring-1 ring-slate-900/[0.06]" : "text-ink-muted hover:text-ink"
              }`}
            >
              <v.Icon className="size-4" />
              {v.label}
            </button>
          ))}
        </div>
      </Card>

      {doctor && !doctor.is_active && (
        <Alert tone="info" className="mb-6" icon={<InfoIcon className="size-5 shrink-0" />}>
          Dr. {doctor.name} is inactive: you can prepare slots, but patients can&apos;t see or book them until the
          doctor is activated.
        </Alert>
      )}

      {doctors !== null && !doctor ? (
        <Card>
          <EmptyState icon={<UsersIcon className="size-7" />} title={doctors.length ? "Pick a doctor" : "No doctors yet"}>
            {doctors.length
              ? "Choose whose schedule to manage."
              : "Add a doctor on the Doctors page first."}
          </EmptyState>
        </Card>
      ) : doctor && view === "bulk" ? (
        <BulkView doctor={doctor} onView={(week) => update({ view: "", week: week === thisWeek ? "" : week })} />
      ) : doctor ? (
        <WeekView
          doctorId={doctor.id}
          weekStart={weekStart}
          thisWeek={thisWeek}
          goToWeek={(week) => update({ week: week === thisWeek ? "" : week })}
          onGenerate={() => update({ view: "bulk" })}
        />
      ) : null}
    </div>
  );
}

export default ManagerSchedule;
