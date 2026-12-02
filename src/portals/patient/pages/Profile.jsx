import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button, Card, CardHeader, Field, Input, PageHeader } from "../../../components/ui";
import { useToast } from "../../../components/ui/toast-context";
import ProfileCard from "../../../components/ProfileCard";
import {
  ArrowRightIcon,
  CalendarIcon,
  LogoutIcon,
  ChatIcon,
  MailIcon,
  PhoneIcon,
  SearchIcon,
  WarningIcon,
  UserIcon,
} from "../../../components/icons";
import { useCurrentUser } from "../../../hooks/useCurrentUser";
import { getMyAppointments } from "../../../services/appointmentService";
import { splitAppointments } from "../../../lib/appointments";
import { formatPhone, normalizePhone, PHONE_ERROR } from "../../../lib/phone";
import { updatePhone } from "../../../services/patientService";

const shortcuts = [
  { to: "/patient/appointments", label: "My bookings", text: "Upcoming visits and history", Icon: CalendarIcon },
  { to: "/patient/doctors", label: "Find a doctor", text: "Book a new appointment", Icon: SearchIcon },
];

/** WhatsApp number: booking confirmations/cancellations go here. Add or change it. */
function WhatsAppCard({ phone, loading, onSaved }) {
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const startEdit = () => {
    setValue(formatPhone(phone));
    setError("");
    setEditing(true);
  };

  const save = async (e) => {
    e.preventDefault();
    if (!value.trim()) return setError("Mobile number is required");
    if (!normalizePhone(value)) return setError(PHONE_ERROR);
    setSaving(true);
    try {
      const saved = await updatePhone(value);
      onSaved(saved);
      setEditing(false);
      toast.success("Booking confirmations will be sent to this number.", { title: "WhatsApp number saved" });
    } catch (err) {
      setError(err.fields?.phone || err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="mt-6">
      <CardHeader
        title="WhatsApp notifications"
        description="Booking confirmations and cancellations are sent to this number."
        action={
          !editing && !loading && phone ? (
            <Button variant="secondary" size="sm" onClick={startEdit}>
              Change
            </Button>
          ) : null
        }
      />
      <div className="p-6">
        {editing ? (
          <form noValidate onSubmit={save}>
            <Field
              label="Mobile number (WhatsApp)"
              htmlFor="phone"
              error={error}
              hint="Include the country code if you're outside India."
            >
              <Input
                type="tel"
                id="phone"
                inputMode="tel"
                autoComplete="tel"
                icon={<PhoneIcon className="size-[18px]" />}
                placeholder="+91 98765 43210"
                invalid={!!error}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                autoFocus
              />
            </Field>
            <div className="flex justify-end gap-3">
              <Button type="button" variant="ghost" onClick={() => setEditing(false)} disabled={saving}>
                Cancel
              </Button>
              <Button type="submit" loading={saving}>
                {saving ? "Saving..." : "Save number"}
              </Button>
            </div>
          </form>
        ) : phone ? (
          <div className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <ChatIcon className="size-5" />
            </span>
            <div>
              <p className="font-semibold text-ink tabular-nums">{formatPhone(phone)}</p>
              <p className="text-sm text-ink-muted">
                Not on WhatsApp? The clinic will call you on this number instead.
              </p>
            </div>
          </div>
        ) : loading ? null : (
          <div className="flex flex-col gap-4 rounded-2xl bg-warn-soft p-4 sm:flex-row sm:items-center">
            <WarningIcon className="size-6 shrink-0 text-amber-600" />
            <p className="flex-1 text-sm text-amber-800">
              Add your mobile number to get booking confirmations on WhatsApp, so the clinic can reach you.
            </p>
            <Button size="sm" onClick={startEdit}>
              Add number
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}

function PatientProfile() {
  const { user, signOut, updateUser } = useCurrentUser();
  const [counts, setCounts] = useState(null); // null = loading

  useEffect(() => {
    let ignore = false;
    getMyAppointments()
      .then((data) => {
        if (ignore) return;
        const { upcoming, past, cancelled } = splitAppointments(data);
        setCounts({ upcoming: upcoming.length, past: past.length, cancelled: cancelled.length });
      })
      .catch(() => !ignore && setCounts({ upcoming: "—", past: "—", cancelled: "—" }));
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader eyebrow="Account" title="My profile" subtitle="Your account details." />

      <ProfileCard
        tone="patient"
        name={user.name || user.email}
        title={user.name || "—"}
        subtitle="Patient · DocAppointment"
        role="Patient"
        loading={user.loading}
        statsLoading={!counts}
        stats={[
          { label: "Upcoming", value: counts?.upcoming },
          { label: "Completed", value: counts?.past },
          { label: "Cancelled", value: counts?.cancelled },
        ]}
        details={[
          { Icon: UserIcon, label: "Full name", value: user.name },
          { Icon: MailIcon, label: "Email", value: user.email },
          { Icon: PhoneIcon, label: "Mobile (WhatsApp)", value: formatPhone(user.phone) || "Not added" },
        ]}
      />

      <WhatsAppCard phone={user.phone} loading={user.loading} onSaved={(phone) => updateUser({ phone })} />

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {shortcuts.map((s) => (
          <Link key={s.to} to={s.to} className="group">
            <Card interactive className="flex items-center gap-4 p-5">
              <span className="flex size-11 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
                <s.Icon className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-ink">{s.label}</p>
                <p className="text-sm text-ink-muted">{s.text}</p>
              </div>
              <ArrowRightIcon className="size-4 text-ink-subtle transition-transform group-hover:translate-x-0.5" />
            </Card>
          </Link>
        ))}
      </div>

      <Button variant="danger-soft" className="mt-6 w-full" onClick={signOut}>
        <LogoutIcon className="size-4" />
        Sign out
      </Button>
    </div>
  );
}

export default PatientProfile;
