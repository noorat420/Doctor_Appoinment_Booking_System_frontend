import { useEffect, useRef, useState } from "react";
import AppModal from "../AppModal";
import { Avatar, Button, Input, Select, Skeleton } from "../ui";
import { CheckIcon, SearchIcon } from "../icons";
import { bookForPatient, getBookableSlots, searchPatients } from "../../services/managerService";
import { groupSlotsByDate } from "../../lib/appointments";
import { formatPhone } from "../../lib/phone";
import { formatLongDate, formatTime, relativeDay } from "../../lib/time";

const stepTitle = "mb-2 text-[13px] font-semibold text-ink";

/**
 * Book on a patient's behalf: pick patient → doctor → one of the doctor's bookable slots.
 * Uses the same server rules as patient self-booking (active doctor, future slot, no double booking).
 */
function BookAppointmentModal({ show, doctors, defaultDoctorId, onBooked, onClose }) {
  const [query, setQuery] = useState("");
  const [patients, setPatients] = useState(null);
  const [patient, setPatient] = useState(null);
  const [doctorId, setDoctorId] = useState("");
  const [slots, setSlots] = useState(null);
  const [day, setDay] = useState(null);
  const [slotId, setSlotId] = useState(null);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const searchTicket = useRef(0);

  const activeDoctors = doctors.filter((d) => d.is_active);

  // Reset whenever the dialog opens.
  useEffect(() => {
    if (!show) return;
    setQuery("");
    setPatient(null);
    setDoctorId(activeDoctors.some((d) => d.id === defaultDoctorId) ? String(defaultDoctorId) : "");
    setSlotId(null);
    setError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only on open
  }, [show]);

  // Debounced patient search.
  useEffect(() => {
    if (!show || patient) return undefined;
    const id = ++searchTicket.current;
    const t = setTimeout(() => {
      searchPatients(query.trim())
        .then((rows) => id === searchTicket.current && setPatients(rows))
        .catch((err) => id === searchTicket.current && setError(err.message));
    }, 250);
    return () => clearTimeout(t);
  }, [show, query, patient]);

  const loadSlots = (id) => {
    setSlots(null);
    setSlotId(null);
    getBookableSlots(id)
      .then((rows) => {
        setSlots(rows);
        setDay(rows[0]?.date ?? null);
      })
      .catch((err) => {
        setSlots([]);
        setError(err.message);
      });
  };

  useEffect(() => {
    if (show && doctorId) loadSlots(doctorId);
  }, [show, doctorId]);

  const groups = groupSlotsByDate(slots ?? []);
  const daySlots = day ? groups.get(day) ?? [] : [];
  const chosen = (slots ?? []).find((s) => s.slot_id === slotId);

  const submit = async () => {
    setSaving(true);
    setError(null);
    try {
      const res = await bookForPatient(patient.id, slotId);
      onBooked({ ...res, patient, slot: chosen, doctor: activeDoctors.find((d) => String(d.id) === doctorId) });
    } catch (err) {
      setError(err.message);
      if (err.status === 409 || err.status === 400) loadSlots(doctorId); // taken or passed meanwhile
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppModal show={show} title="Book for a patient" onClose={() => !saving && onClose()} hideFooter size="lg">
      <div className="mt-2 space-y-6">
        {/* 1. Patient */}
        <section>
          <p className={stepTitle}>1. Patient</p>
          {patient ? (
            <div className="flex items-center gap-3 rounded-control bg-slate-50 p-3 ring-1 ring-slate-200">
              <Avatar name={patient.name} fallback="P" className="size-9 text-xs" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-ink">{patient.name}</p>
                <p className="truncate text-xs text-ink-muted">
                  {patient.email}
                  {patient.phone && <> · {formatPhone(patient.phone)}</>}
                </p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setPatient(null)}>Change</Button>
            </div>
          ) : (
            <>
              <Input
                type="search"
                autoFocus
                placeholder="Search by name, email or phone"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                icon={<SearchIcon className="size-[18px]" />}
              />
              <ul className="mt-2 max-h-44 divide-y divide-slate-100 overflow-y-auto rounded-control ring-1 ring-slate-200">
                {patients === null ? (
                  <li className="p-3"><Skeleton className="h-4 w-40" /></li>
                ) : patients.length === 0 ? (
                  <li className="p-3 text-sm text-ink-muted">
                    No patients found. Patients create their own account at the patient portal.
                  </li>
                ) : (
                  patients.map((p) => (
                    <li key={p.id}>
                      <button
                        type="button"
                        onClick={() => setPatient(p)}
                        className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-slate-50"
                      >
                        <Avatar name={p.name} fallback="P" className="size-7 text-[10px] ring-2" />
                        <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink">{p.name}</span>
                        <span className="truncate text-xs text-ink-subtle">{p.email}</span>
                      </button>
                    </li>
                  ))
                )}
              </ul>
            </>
          )}
        </section>

        {/* 2. Doctor */}
        <section>
          <label htmlFor="book-doctor" className={`block ${stepTitle}`}>2. Doctor</label>
          <Select id="book-doctor" value={doctorId} onChange={(e) => setDoctorId(e.target.value)}>
            <option value="">Select an active doctor…</option>
            {activeDoctors.map((d) => (
              <option key={d.id} value={d.id}>Dr. {d.name} — {d.specialization}</option>
            ))}
          </Select>
        </section>

        {/* 3. Slot */}
        {doctorId && (
          <section>
            <p className={stepTitle}>3. Time (next 14 days)</p>
            {slots === null ? (
              <Skeleton className="h-20 w-full" />
            ) : slots.length === 0 ? (
              <p className="rounded-control bg-slate-50 p-3 text-sm text-ink-muted ring-1 ring-slate-200">
                No open slots in the next 14 days. Generate slots on the Schedule page first.
              </p>
            ) : (
              <>
                <div className="flex snap-x gap-1.5 overflow-x-auto pb-1">
                  {[...groups.keys()].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDay(d)}
                      className={`h-10 shrink-0 snap-start rounded-xl px-3 text-[13px] font-semibold ring-1 transition-colors ${
                        d === day ? "bg-slate-900 text-white ring-slate-900" : "bg-white text-ink-muted ring-slate-200 hover:text-ink"
                      }`}
                    >
                      {relativeDay(d)}
                    </button>
                  ))}
                </div>
                <div className="mt-2 grid grid-cols-4 gap-1.5 sm:grid-cols-6">
                  {daySlots.map((s) => (
                    <button
                      key={s.slot_id}
                      type="button"
                      aria-pressed={s.slot_id === slotId}
                      onClick={() => setSlotId(s.slot_id)}
                      className={`h-10 rounded-xl text-sm font-semibold tabular-nums ring-1 transition-colors ${
                        s.slot_id === slotId
                          ? "bg-primary-600 text-white ring-primary-600"
                          : "bg-emerald-50 text-emerald-700 ring-emerald-200 hover:bg-emerald-100"
                      }`}
                    >
                      {formatTime(s.start_time)}
                    </button>
                  ))}
                </div>
              </>
            )}
          </section>
        )}

        {error && <p className="text-sm font-medium text-danger">{error}</p>}

        <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-ink-muted">
            {patient && chosen
              ? `${patient.name} · ${formatLongDate(chosen.date)} at ${formatTime(chosen.start_time)}`
              : "The patient is confirmed on WhatsApp."}
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={onClose} disabled={saving}>Cancel</Button>
            <Button variant="clinic" onClick={submit} loading={saving} disabled={!patient || !slotId}>
              <CheckIcon className="size-4" />
              Book appointment
            </Button>
          </div>
        </div>
      </div>
    </AppModal>
  );
}

export default BookAppointmentModal;
