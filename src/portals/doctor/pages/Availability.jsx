import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { blockDay, getWeekSlots, setSlotStatus } from "../../../services/slotService";
import AppModal from "../../../components/AppModal";
import SlotMatrix, { MatrixLegend } from "../../../components/doctor/SlotMatrix";
import { useToast } from "../../../components/ui/toast-context";
import { Button, Card, EmptyState, PageHeader, Skeleton } from "../../../components/ui";
import {
  ArrowPathIcon,
  BoltIcon,
  CalendarIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "../../../components/icons";
import {
  addDays,
  clinicToday,
  formatDay,
  formatLongDate,
  isISODate,
  isPastSlot,
  startOfWeek,
} from "../../../lib/time";

const weekLabel = (start) => {
  const end = addDays(start, 6);
  return `${formatDay(start)} – ${formatDay(end)} ${end.slice(0, 4)}`;
};

function MatrixSkeleton() {
  return (
    <div aria-hidden="true" className="space-y-2">
      <div className="grid grid-cols-8 gap-1.5">
        {Array.from({ length: 8 }, (_, i) => (
          <Skeleton key={i} className="h-16 rounded-xl" />
        ))}
      </div>
      {Array.from({ length: 6 }, (_, r) => (
        <div key={r} className="grid grid-cols-8 gap-1.5">
          {Array.from({ length: 8 }, (_, i) => (
            <Skeleton key={i} className="h-11 rounded-lg" />
          ))}
        </div>
      ))}
    </div>
  );
}

function Availability() {
  const toast = useToast();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const thisWeek = startOfWeek(clinicToday());
  const weekParam = params.get("week");
  const weekStart = isISODate(weekParam) ? startOfWeek(weekParam) : thisWeek;

  // `week` = which week these slots belong to; a mismatch means "loading".
  const [data, setData] = useState({ week: null, slots: [], error: false });
  const [pending, setPending] = useState(() => new Set());
  const [blockTarget, setBlockTarget] = useState(null);
  const [blocking, setBlocking] = useState(false);
  const ticket = useRef(0);

  const fetchWeek = useCallback(
    (week) => {
      const id = ++ticket.current;
      return getWeekSlots(week).then(
        (res) => id === ticket.current && setData({ week, slots: res.slots, error: false }),
        (err) => {
          if (id !== ticket.current) return;
          setData({ week, slots: [], error: true });
          toast.error(err.message, { title: "Couldn't load your week" });
        }
      );
    },
    [toast]
  );

  useEffect(() => {
    fetchWeek(weekStart);
  }, [fetchWeek, weekStart]);

  const goToWeek = (week) => setParams(week === thisWeek ? {} : { week }, { replace: true });

  const markPending = (id, on) =>
    setPending((prev) => {
      const next = new Set(prev);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });

  const patchSlot = (id, status) =>
    setData((prev) => ({
      ...prev,
      slots: prev.slots.map((s) => (s.slot_id === id ? { ...s, status } : s)),
    }));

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
      if (err.status === 409 || err.status === 400) fetchWeek(weekStart); // booked / passed meanwhile
    } finally {
      markPending(slot.slot_id, false);
    }
  };

  const confirmBlockDay = async () => {
    setBlocking(true);
    try {
      const res = await blockDay(blockTarget);
      toast.success(
        res.skipped_booked
          ? `${res.blocked} slots blocked. ${res.skipped_booked} booked ${res.skipped_booked === 1 ? "visit stays" : "visits stay"} — cancel ${res.skipped_booked === 1 ? "it" : "them"} from Appointments if needed.`
          : `${res.blocked} slots blocked.`,
        { title: `${formatDay(blockTarget)} blocked` }
      );
      setBlockTarget(null);
      fetchWeek(weekStart);
    } catch (err) {
      toast.error(err.message, { title: "Couldn't block the day" });
    } finally {
      setBlocking(false);
    }
  };

  const loading = data.week !== weekStart;
  const { slots } = data;
  const counts = {
    available: slots.filter((s) => s.status === "available").length,
    booked: slots.filter((s) => s.status === "booked").length,
    blocked: slots.filter((s) => s.status === "blocked").length,
  };
  // Future slots only — the server leaves past ones alone.
  const blockDaySlots = blockTarget
    ? slots.filter((s) => s.date === blockTarget && !isPastSlot(s.date, s.start_time))
    : [];

  return (
    <div>
      <PageHeader
        eyebrow="Schedule"
        title="Availability"
        subtitle="Click a slot to block or reopen it. Patients see changes immediately."
        actions={
          <Button variant="clinic" onClick={() => navigate("/doctor/bulk-slots")}>
            <BoltIcon className="size-4" />
            Generate slots
          </Button>
        }
      />

      <Card className="overflow-hidden">
        {/* Week toolbar */}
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
              <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-emerald-700">{counts.available} open</span>
              <span className="rounded-full bg-primary-50 px-3 py-1.5 text-primary-700">{counts.booked} booked</span>
              <span className="rounded-full bg-slate-100 px-3 py-1.5 text-slate-600">{counts.blocked} blocked</span>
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
              action={
                <Button variant="secondary" onClick={() => fetchWeek(weekStart)}>
                  Try again
                </Button>
              }
            />
          ) : slots.length === 0 ? (
            <EmptyState
              icon={<CalendarIcon className="size-7" />}
              title="No slots this week"
              action={
                <Button onClick={() => navigate("/doctor/bulk-slots")}>
                  <BoltIcon className="size-4" />
                  Generate slots
                </Button>
              }
            >
              Create a week of appointments in one go with the bulk generator.
            </EmptyState>
          ) : (
            <SlotMatrix
              weekStart={weekStart}
              slots={slots}
              pending={pending}
              onToggle={toggle}
              onBlockDay={setBlockTarget}
            />
          )}
        </div>

        <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-3.5 sm:px-6">
          <MatrixLegend />
        </div>
      </Card>

      <AppModal
        show={blockTarget !== null}
        title={blockTarget ? `Block ${formatLongDate(blockTarget)}?` : ""}
        message={
          blockTarget
            ? `All ${blockDaySlots.filter((s) => s.status === "available").length} open slots that day will be hidden from patients. Booked visits (${blockDaySlots.filter((s) => s.status === "booked").length}) are kept — cancel them separately if you're away.`
            : ""
        }
        type="danger"
        confirmText={blocking ? "Blocking..." : "Block day"}
        cancelText="Keep open"
        onConfirm={confirmBlockDay}
        onClose={() => !blocking && setBlockTarget(null)}
        disableConfirm={blocking}
      />
    </div>
  );
}

export default Availability;
