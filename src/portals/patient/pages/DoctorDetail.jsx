import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { getDoctor, getDoctorAvailability } from "../../../services/patientService";
import { bookAppointment } from "../../../services/appointmentService";
import AppModal from "../../../components/AppModal";
import SlotChips, { SlotChipsSkeleton } from "../../../components/patient/SlotChips";
import { useToast } from "../../../components/ui/toast-context";
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardHeader,
  EmptyState,
  Skeleton,
} from "../../../components/ui";
import {
  ArrowRightIcon,
  BoltIcon,
  CalendarIcon,
  ChatIcon,
  CheckCircleIcon,
  ChevronLeftIcon,
  ClockIcon,
  ShieldIcon,
  UsersIcon,
} from "../../../components/icons";
import { addDays, clinicToday, daysBetween, formatLongDate, formatTime, formatTimeRange, relativeDay } from "../../../lib/time";

const WINDOW_DAYS = 14;
const MAX_HORIZON_DAYS = 60; // how far ahead "Show later dates" may go

function HeaderStat({ icon, label, value, loading }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-slate-50/80 px-4 py-3 ring-1 ring-slate-900/[0.04]">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white text-primary-600 shadow-sm ring-1 ring-slate-900/[0.05]">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold tracking-wide text-ink-subtle uppercase">{label}</p>
        {loading ? (
          <Skeleton className="mt-1 h-4 w-20" />
        ) : (
          <p className="truncate text-sm font-semibold text-ink">{value}</p>
        )}
      </div>
    </div>
  );
}

function DoctorHeader({ doctor, slots, slotsLoading }) {
  const next = slots[0];
  const openDays = new Set(slots.map((s) => s.date)).size;
  return (
    <Card className="overflow-hidden">
      <div className="relative bg-linear-to-br from-[#123a6b] via-primary-700 to-primary-500 px-5 pt-6 pb-16 sm:px-7">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgb(255_255_255/0.1)_1px,transparent_1px)] bg-size-[18px_18px]" />
        <div className="pointer-events-none absolute -top-16 -right-10 size-56 rounded-full bg-sky-300/25 blur-3xl" />
        <div className="relative flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white ring-1 ring-white/20">
            <span className="size-1.5 rounded-full bg-emerald-300" />
            Accepting online bookings
          </span>
        </div>
      </div>

      <div className="relative px-5 pb-6 sm:px-7">
        {/* Only the avatar overlaps the banner; the name sits fully below it on the white card. */}
        <div className="flex flex-col">
          <Avatar name={doctor?.name} fallback="D" className="-mt-12 size-24 text-3xl shadow-elevated" />
          <div className="mt-4 min-w-0">
            {doctor ? (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-bold text-ink sm:text-[26px]">Dr. {doctor.name}</h1>
                  {doctor.designation && (
                    <Badge tone="info" dot={false}>
                      {doctor.designation}
                    </Badge>
                  )}
                </div>
                <p className="mt-0.5 text-[15px] font-medium text-primary-700">
                  {doctor.specialization || "General Practitioner"}
                </p>
                {doctor.qualifications && (
                  <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Qualifications">
                    {doctor.qualifications
                      .split(",")
                      .map((q) => q.trim())
                      .filter(Boolean)
                      .map((q, i) => (
                        <li
                          key={`${i}-${q}`}
                          className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700"
                        >
                          {q}
                        </li>
                      ))}
                  </ul>
                )}
              </>
            ) : (
              <div className="space-y-2">
                <Skeleton className="h-7 w-52" />
                <Skeleton className="h-4 w-32" />
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 grid gap-2.5 sm:grid-cols-3">
          <HeaderStat
            icon={<BoltIcon className="size-[18px]" />}
            label="Next available"
            loading={slotsLoading}
            value={next ? `${relativeDay(next.date)}, ${formatTime(next.start_time)}` : "No open times"}
          />
          <HeaderStat
            icon={<CalendarIcon className="size-[18px]" />}
            label="Open times"
            loading={slotsLoading}
            value={`${slots.length} across ${openDays} ${openDays === 1 ? "day" : "days"}`}
          />
          <HeaderStat
            icon={<ShieldIcon className="size-[18px]" />}
            label="Cancellation"
            value="Free, any time"
          />
        </div>

        {doctor?.about && (
          <div className="mt-6 border-t border-slate-100 pt-5">
            <h2 className="text-xs font-semibold tracking-[0.12em] text-ink-subtle uppercase">
              About Dr. {doctor.name}
            </h2>
            <p className="mt-2 text-[15px] leading-relaxed whitespace-pre-line text-ink-muted">{doctor.about}</p>
          </div>
        )}
      </div>
    </Card>
  );
}

function SummaryRow({ icon, label, value }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-xs text-ink-subtle">{label}</p>
        <p className="truncate text-sm font-semibold text-ink">{value}</p>
      </div>
    </div>
  );
}

function DoctorDetail() {
  const { doctorId } = useParams();
  const id = Number(doctorId);
  const validId = Number.isInteger(id) && id > 0;
  const location = useLocation();
  const navigate = useNavigate();
  const toast = useToast();

  // The doctors list passes the doctor along, so the header renders instantly.
  const passed = location.state?.doctor?.id === id ? location.state.doctor : null;
  const [doctor, setDoctor] = useState(passed);
  const [doctorStatus, setDoctorStatus] = useState(validId ? "loading" : "notfound");

  const [slots, setSlots] = useState([]);
  const [windowTo, setWindowTo] = useState(null);
  const [slotsStatus, setSlotsStatus] = useState("loading"); // loading | more | ready | error

  const [selected, setSelected] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [booking, setBooking] = useState(false);
  const [booked, setBooked] = useState(null); // the slot just booked → success dialog

  // Callers outside the mount effect set "loading" first (see reloadSlots).
  const loadSlots = useCallback(
    async (to) => {
      try {
        const res = await getDoctorAvailability(id, to ? { to } : {});
        setSlots(res.slots);
        setWindowTo(res.to);
        setSlotsStatus("ready");
      } catch {
        setSlotsStatus("error");
      }
    },
    [id]
  );

  useEffect(() => {
    if (!validId) return;
    let ignore = false;

    (async () => {
      try {
        const data = await getDoctor(id);
        if (!ignore) {
          setDoctor(data);
          setDoctorStatus("ready");
        }
      } catch (err) {
        if (ignore) return;
        if (err.status === 404) {
          setDoctorStatus("notfound");
        } else {
          setDoctorStatus("error");
          toast.error(err.message, { title: "Couldn't load doctor details" });
        }
      }
    })();
    loadSlots();

    return () => {
      ignore = true;
    };
  }, [id, validId, loadSlots, toast]);

  const reloadSlots = () => {
    setSlotsStatus("loading");
    loadSlots(windowTo);
  };

  const loadLaterDates = async () => {
    const from = addDays(windowTo, 1);
    const to = addDays(windowTo, WINDOW_DAYS);
    setSlotsStatus("more");
    try {
      const res = await getDoctorAvailability(id, { from, to });
      setSlots((prev) => [...prev, ...res.slots]);
      setWindowTo(res.to);
    } catch (err) {
      toast.error(err.message, { title: "Couldn't load more dates" });
    } finally {
      setSlotsStatus("ready");
    }
  };

  const confirmBooking = async () => {
    setBooking(true);
    try {
      const res = await bookAppointment(selected.slot_id);
      setSlots((prev) => prev.filter((s) => s.slot_id !== selected.slot_id));
      setConfirmOpen(false);
      setBooked({ ...selected, whatsappStatus: res.whatsapp_status });
      setSelected(null);
    } catch (err) {
      // 409 = taken in the meantime / patient already busy then; 400 = slot just passed.
      if (err.status === 409 || err.status === 400) {
        toast.error(
          err.message === "You already have an appointment at this time"
            ? "You already have another appointment at this time."
            : "Someone just took this time. Please pick another one.",
          { title: "Time no longer available" }
        );
        setConfirmOpen(false);
        setSelected(null);
        reloadSlots();
      } else {
        toast.error(err.message, { title: "Booking failed" });
      }
    } finally {
      setBooking(false);
    }
  };

  if (doctorStatus === "notfound") {
    return (
      <Card className="mx-auto max-w-xl">
        <EmptyState
          icon={<UsersIcon className="size-7" />}
          title="Doctor not found"
          action={
            <Button variant="secondary" onClick={() => navigate("/patient/doctors")}>
              Browse doctors
            </Button>
          }
        >
          This doctor isn&apos;t available for booking any more.
        </EmptyState>
      </Card>
    );
  }

  const canLoadLater =
    windowTo && daysBetween(clinicToday(), windowTo) < MAX_HORIZON_DAYS - 1;
  const selectedLabel = selected
    ? `${relativeDay(selected.date)} · ${formatTimeRange(selected.start_time, selected.end_time)}`
    : null;

  return (
    <div>
      <Link
        to="/patient/doctors"
        className="mb-5 inline-flex items-center gap-1 rounded-lg py-1 pr-2 text-sm font-semibold text-ink-muted hover:text-ink"
      >
        <ChevronLeftIcon className="size-4" />
        All doctors
      </Link>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-6">
          <DoctorHeader doctor={doctor} slots={slots} slotsLoading={slotsStatus === "loading"} />

          <Card>
            <CardHeader
              title="Book an appointment"
              description="All times are in the clinic's local time."
            />
            <div className="px-5 py-5 sm:px-6">
              {slotsStatus === "loading" ? (
                <SlotChipsSkeleton />
              ) : slotsStatus === "error" ? (
                <EmptyState
                  icon={<ClockIcon className="size-7" />}
                  title="Couldn't load times"
                  action={
                    <Button variant="secondary" onClick={reloadSlots}>
                      Try again
                    </Button>
                  }
                >
                  Check your connection and try again.
                </EmptyState>
              ) : slots.length === 0 ? (
                <EmptyState
                  icon={<CalendarIcon className="size-7" />}
                  title="No open times"
                  action={
                    canLoadLater && (
                      <Button variant="secondary" onClick={loadLaterDates} loading={slotsStatus === "more"}>
                        Check later dates
                      </Button>
                    )
                  }
                >
                  {doctor ? `Dr. ${doctor.name}` : "This doctor"} has no free slots in this period.
                </EmptyState>
              ) : (
                <>
                  <SlotChips
                    slots={slots}
                    selectedId={selected?.slot_id}
                    onSelect={(slot) =>
                      setSelected((cur) => (cur?.slot_id === slot.slot_id ? null : slot))
                    }
                    disabled={booking}
                  />
                  {canLoadLater && (
                    <div className="mt-6 border-t border-slate-100 pt-4 text-center">
                      <Button
                        variant="ghost"
                        size="sm"
                        loading={slotsStatus === "more"}
                        onClick={loadLaterDates}
                      >
                        Show later dates
                      </Button>
                    </div>
                  )}
                </>
              )}
            </div>
          </Card>
        </div>

        {/* Desktop booking summary */}
        <aside className="hidden lg:block">
          <Card className="sticky top-24 overflow-hidden">
            <div className="flex items-center gap-3 border-b border-slate-100 bg-slate-50/70 px-5 py-4">
              <Avatar name={doctor?.name} fallback="D" className="size-10 text-xs ring-2" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink">{doctor ? `Dr. ${doctor.name}` : "—"}</p>
                <p className="truncate text-xs text-ink-muted">{doctor?.specialization || "General Practitioner"}</p>
              </div>
            </div>
            <div className="p-5">
              <h2 className="text-xs font-semibold tracking-[0.12em] text-ink-subtle uppercase">Your appointment</h2>
              <AnimatePresence mode="wait" initial={false}>
                {selected ? (
                  <motion.div
                    key={selected.slot_id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.15 }}
                    className="mt-3 rounded-2xl bg-linear-to-br from-primary-500 to-primary-700 p-4 text-white shadow-glow"
                  >
                    <p className="text-xs font-semibold text-primary-100">{relativeDay(selected.date)}</p>
                    <p className="mt-0.5 text-2xl font-bold tabular-nums">{formatTime(selected.start_time)}</p>
                    <p className="mt-1 text-xs text-primary-100">
                      {formatLongDate(selected.date)} · until {formatTime(selected.end_time)}
                    </p>
                  </motion.div>
                ) : (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="mt-3 rounded-2xl border-2 border-dashed border-slate-200 p-4 text-center"
                  >
                    <ClockIcon className="mx-auto size-6 text-ink-subtle" />
                    <p className="mt-1.5 text-sm text-ink-muted">Pick a date and time to continue</p>
                  </motion.div>
                )}
              </AnimatePresence>
              <Button className="mt-5 w-full" disabled={!selected} onClick={() => setConfirmOpen(true)}>
                Continue
                <ArrowRightIcon className="size-4" />
              </Button>
              <ul className="mt-5 space-y-2.5 text-xs text-ink-muted">
                <li className="flex items-center gap-2">
                  <ChatIcon className="size-4 shrink-0 text-primary-500" />
                  Confirmation on WhatsApp
                </li>
                <li className="flex items-center gap-2">
                  <ShieldIcon className="size-4 shrink-0 text-primary-500" />
                  Cancel any time before the visit
                </li>
              </ul>
            </div>
          </Card>
        </aside>
      </div>

      {/* Mobile: booking bar above the bottom nav */}
      <div className="h-24 lg:hidden" aria-hidden="true" />
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ y: "120%" }}
            animate={{ y: 0 }}
            exit={{ y: "120%" }}
            transition={{ type: "spring", stiffness: 420, damping: 36 }}
            className="fixed inset-x-3 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-30 md:bottom-4 lg:hidden"
          >
            <div className="mx-auto flex max-w-xl items-center gap-3 rounded-2xl bg-white/95 p-3 pl-4 shadow-elevated ring-1 ring-slate-900/[0.08] backdrop-blur-xl">
              <div className="min-w-0 flex-1">
                <p className="text-xs text-ink-subtle">Selected time</p>
                <p className="truncate text-sm font-semibold text-ink">{selectedLabel}</p>
              </div>
              <Button onClick={() => setConfirmOpen(true)}>Continue</Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Confirm */}
      <AppModal
        show={confirmOpen && !!selected}
        title="Confirm your appointment"
        onClose={() => !booking && setConfirmOpen(false)}
        hideFooter
      >
        {selected && (
          <div>
            <div className="space-y-4 rounded-2xl bg-slate-50/80 p-4 ring-1 ring-slate-900/[0.04]">
              <SummaryRow
                icon={<UsersIcon className="size-[18px]" />}
                label={doctor?.specialization || "Doctor"}
                value={doctor ? `Dr. ${doctor.name}` : "—"}
              />
              <SummaryRow
                icon={<CalendarIcon className="size-[18px]" />}
                label="Date"
                value={formatLongDate(selected.date)}
              />
              <SummaryRow
                icon={<ClockIcon className="size-[18px]" />}
                label="Time"
                value={formatTimeRange(selected.start_time, selected.end_time)}
              />
            </div>
            <p className="mt-4 text-sm text-ink-muted">
              We&apos;ll send a confirmation to your WhatsApp. You can cancel from My bookings if plans change.
            </p>
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button variant="secondary" disabled={booking} onClick={() => setConfirmOpen(false)}>
                Back
              </Button>
              <Button loading={booking} onClick={confirmBooking}>
                {booking ? "Booking..." : "Confirm booking"}
              </Button>
            </div>
          </div>
        )}
      </AppModal>

      {/* Success */}
      <AppModal show={!!booked} title="" onClose={() => setBooked(null)} hideFooter>
        {booked && (
          <div className="pb-2 text-center">
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 320, damping: 18, delay: 0.05 }}
              className="mx-auto flex size-16 items-center justify-center rounded-full bg-success-soft text-success ring-8 ring-success-soft/50"
            >
              <CheckCircleIcon className="size-9" />
            </motion.div>
            <h3 className="mt-5 text-xl font-bold text-ink">You&apos;re booked!</h3>
            <p className="mt-1.5 text-sm text-ink-muted">
              {doctor ? `Dr. ${doctor.name}` : "Your doctor"} ·{" "}
              {relativeDay(booked.date)} at {formatTime(booked.start_time)}
            </p>
            <p className="mt-1 text-xs text-ink-subtle">
              {booked.whatsappStatus === "no_number"
                ? "Add your mobile number in Profile to get confirmations on WhatsApp."
                : ["queued", "sent", "delivered", "read"].includes(booked.whatsappStatus)
                  ? "A confirmation is on its way to your WhatsApp."
                  : "The clinic will contact you to confirm."}
            </p>
            <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
              <Button variant="secondary" onClick={() => setBooked(null)}>
                Done
              </Button>
              <Button onClick={() => navigate("/patient/appointments")}>
                View my bookings
                <ArrowRightIcon className="size-4" />
              </Button>
            </div>
          </div>
        )}
      </AppModal>
    </div>
  );
}

export default DoctorDetail;
