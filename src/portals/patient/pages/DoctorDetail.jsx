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
  CalendarIcon,
  CheckCircleIcon,
  ChevronLeftIcon,
  ClockIcon,
  MailIcon,
  ShieldIcon,
  UsersIcon,
} from "../../../components/icons";
import { addDays, clinicToday, daysBetween, formatLongDate, relativeDay } from "../../../lib/time";

const WINDOW_DAYS = 14;
const MAX_HORIZON_DAYS = 60; // how far ahead "Show later dates" may go

function DoctorHeader({ doctor }) {
  return (
    <Card className="overflow-hidden">
      <div className="relative h-20 bg-linear-to-br from-primary-500 via-primary-600 to-primary-800 sm:h-24">
        <div className="absolute inset-0 bg-[radial-gradient(rgb(255_255_255/0.14)_1px,transparent_1px)] bg-size-[16px_16px]" />
      </div>
      <div className="px-5 pb-5 sm:px-6 sm:pb-6">
        <div className="-mt-10 flex items-end gap-4">
          <Avatar name={doctor?.name} fallback="D" className="size-20 text-2xl" />
          {doctor?.designation && (
            <Badge tone="info" dot={false} className="mb-1">
              {doctor.designation}
            </Badge>
          )}
        </div>
        {doctor ? (
          <>
            <h1 className="mt-4 text-2xl font-bold text-ink">Dr. {doctor.name}</h1>
            <p className="mt-0.5 text-[15px] text-ink-muted">
              {doctor.specialization || "General Practitioner"}
            </p>
          </>
        ) : (
          <div className="mt-4 space-y-2">
            <Skeleton className="h-7 w-52" />
            <Skeleton className="h-4 w-32" />
          </div>
        )}
        <ul className="mt-5 flex flex-wrap gap-2 text-xs font-medium text-ink-muted">
          <li className="flex items-center gap-1.5 rounded-full bg-success-soft px-3 py-1.5 text-green-700">
            <span className="size-1.5 rounded-full bg-success" />
            Online booking
          </li>
          <li className="flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5">
            <MailIcon className="size-3.5" />
            Email confirmation
          </li>
          <li className="flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5">
            <ShieldIcon className="size-3.5" />
            Free cancellation
          </li>
        </ul>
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
    ? `${relativeDay(selected.date)} · ${selected.start_time} – ${selected.end_time}`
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
          <DoctorHeader doctor={doctor} />

          <Card>
            <CardHeader
              title="Choose a time"
              description="Times are shown in the clinic's local time."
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
          <Card className="sticky top-24 p-6">
            <h2 className="text-[15px] font-semibold text-ink">Your appointment</h2>
            <div className="mt-5 space-y-4">
              <SummaryRow
                icon={<UsersIcon className="size-[18px]" />}
                label="Doctor"
                value={doctor ? `Dr. ${doctor.name}` : "—"}
              />
              <SummaryRow
                icon={<CalendarIcon className="size-[18px]" />}
                label="Date"
                value={selected ? formatLongDate(selected.date) : "Pick a date"}
              />
              <SummaryRow
                icon={<ClockIcon className="size-[18px]" />}
                label="Time"
                value={selected ? `${selected.start_time} – ${selected.end_time}` : "Pick a time"}
              />
            </div>
            <Button className="mt-6 w-full" disabled={!selected} onClick={() => setConfirmOpen(true)}>
              Continue
              <ArrowRightIcon className="size-4" />
            </Button>
            <p className="mt-3 text-center text-xs text-ink-subtle">
              You can cancel any time before the visit.
            </p>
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
                value={`${selected.start_time} – ${selected.end_time}`}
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
              {relativeDay(booked.date)} at {booked.start_time}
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
