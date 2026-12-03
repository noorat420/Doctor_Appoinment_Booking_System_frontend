import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { createDoctor, listDoctors, setDoctorActive, updateDoctor } from "../../../services/managerService";
import AppModal from "../../../components/AppModal";
import DoctorFormModal from "../../../components/manager/DoctorFormModal";
import { useToast } from "../../../components/ui/toast-context";
import { Avatar, Badge, Button, Card, EmptyState, Input, PageHeader, Skeleton } from "../../../components/ui";
import { ClockIcon, PlusIcon, SearchIcon, UsersIcon } from "../../../components/icons";

const STATUS_FILTERS = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "inactive", label: "Inactive" },
];

function RowsSkeleton() {
  return (
    <div className="divide-y divide-slate-100">
      {Array.from({ length: 5 }, (_, i) => (
        <div key={i} className="flex items-center gap-4 px-6 py-4">
          <Skeleton className="size-9 rounded-full" />
          <Skeleton className="h-4 w-48" />
          <Skeleton className="ml-auto h-6 w-20 rounded-full" />
        </div>
      ))}
    </div>
  );
}

function ManagerDoctors() {
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const status = STATUS_FILTERS.some((f) => f.key === params.get("status")) ? params.get("status") : "all";
  const [query, setQuery] = useState("");
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({ show: false, doctor: null });
  const [toggleTarget, setToggleTarget] = useState(null);
  const [toggling, setToggling] = useState(false);

  const load = useCallback(async () => {
    try {
      setDoctors(await listDoctors({ status }));
    } catch (err) {
      toast.error(err.message, { title: "Couldn't load doctors" });
    } finally {
      setLoading(false);
    }
  }, [status, toast]);

  useEffect(() => {
    load();
  }, [load]);

  const save = async (values) => {
    if (form.doctor) {
      await updateDoctor(form.doctor.id, values);
      toast.success("Profile saved.", { title: `Dr. ${values.name ?? form.doctor.name}` });
    } else {
      await createDoctor(values);
      toast.success("They can now sign in at the clinician portal with the email and password you set.", {
        title: "Doctor added",
      });
    }
    setForm({ show: false, doctor: null });
    load();
  };

  const confirmToggle = async () => {
    setToggling(true);
    const activating = !toggleTarget.is_active;
    try {
      const res = await setDoctorActive(toggleTarget.id, activating);
      if (activating) {
        toast.success("Patients can find and book them again.", { title: `Dr. ${res.name} activated` });
      } else if (res.upcoming_appointments > 0) {
        const n = res.upcoming_appointments;
        toast.info(
          `${n} upcoming ${n === 1 ? "appointment is" : "appointments are"} still scheduled. Review ${n === 1 ? "it" : "them"} in Appointments.`,
          { title: `Dr. ${res.name} deactivated` }
        );
      } else {
        toast.success("Hidden from patients; new bookings are blocked.", { title: `Dr. ${res.name} deactivated` });
      }
      setToggleTarget(null);
      load();
    } catch (err) {
      toast.error(err.message, { title: "Couldn't update doctor" });
    } finally {
      setToggling(false);
    }
  };

  const needle = query.trim().toLowerCase();
  const rows = needle
    ? doctors.filter((d) =>
        [d.name, d.email, d.specialization].some((v) => v?.toLowerCase().includes(needle))
      )
    : doctors;

  return (
    <div>
      <PageHeader
        eyebrow="Clinic"
        title="Doctors"
        subtitle="Create and edit profiles. Deactivated doctors are hidden from patients and can't take bookings."
        actions={
          <Button variant="clinic" onClick={() => setForm({ show: true, doctor: null })}>
            <PlusIcon className="size-4" />
            Add doctor
          </Button>
        }
      />

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div role="tablist" aria-label="Status" className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100/80 p-1 sm:inline-grid">
            {STATUS_FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                role="tab"
                aria-selected={f.key === status}
                onClick={() => {
                  setLoading(true);
                  setParams(f.key === "all" ? {} : { status: f.key }, { replace: true });
                }}
                className={`h-9 rounded-lg px-4 text-[13px] font-semibold transition-colors ${
                  f.key === status ? "bg-white text-ink shadow-sm ring-1 ring-slate-900/[0.06]" : "text-ink-muted hover:text-ink"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <div className="sm:w-64">
            <label htmlFor="doctor-search" className="sr-only">Search doctors</label>
            <Input
              id="doctor-search"
              type="search"
              placeholder="Search name, email, specialty"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              icon={<SearchIcon className="size-[18px]" />}
              className="h-10"
            />
          </div>
        </div>

        {loading ? (
          <RowsSkeleton />
        ) : rows.length === 0 ? (
          <EmptyState
            icon={<UsersIcon className="size-7" />}
            title={doctors.length === 0 && status === "all" ? "No doctors yet" : "No matching doctors"}
            action={
              doctors.length === 0 &&
              status === "all" && (
                <Button variant="clinic" onClick={() => setForm({ show: true, doctor: null })}>
                  <PlusIcon className="size-4" />
                  Add the first doctor
                </Button>
              )
            }
          />
        ) : (
          <ul className="divide-y divide-slate-100">
            {rows.map((d) => (
              <li key={d.id} className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:px-6">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <Avatar name={d.name} fallback="DR" className={`size-10 text-xs ${d.is_active ? "" : "opacity-50 grayscale"}`} />
                  <div className="min-w-0">
                    <p className={`truncate font-semibold ${d.is_active ? "text-ink" : "text-ink-muted"}`}>
                      Dr. {d.name} <span className="font-normal text-ink-subtle">· {d.designation}</span>
                    </p>
                    <p className="truncate text-sm text-ink-muted">
                      {d.specialization} · {d.email}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                  <Badge tone={d.is_active ? "success" : "neutral"}>{d.is_active ? "Active" : "Inactive"}</Badge>
                  <Link
                    to={`/manager/schedule?doctor=${d.id}`}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-[13px] font-semibold text-ink-muted hover:bg-slate-100 hover:text-ink"
                  >
                    <ClockIcon className="size-4" />
                    Slots
                  </Link>
                  <Button variant="secondary" size="sm" onClick={() => setForm({ show: true, doctor: d })}>
                    Edit
                  </Button>
                  <Button
                    variant={d.is_active ? "danger-soft" : "soft"}
                    size="sm"
                    onClick={() => setToggleTarget(d)}
                  >
                    {d.is_active ? "Deactivate" : "Activate"}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <DoctorFormModal
        show={form.show}
        doctor={form.doctor}
        onSave={save}
        onClose={() => setForm({ show: false, doctor: null })}
      />

      <AppModal
        show={toggleTarget !== null}
        title={toggleTarget ? `${toggleTarget.is_active ? "Deactivate" : "Activate"} Dr. ${toggleTarget.name}?` : ""}
        message={
          toggleTarget?.is_active
            ? "They disappear from patient search right away, new bookings are refused and they can no longer sign in. Existing appointments are kept — cancel them from Appointments if needed. You can reactivate at any time."
            : "Patients will be able to find and book them again, and they can sign in to see their daily schedule."
        }
        type={toggleTarget?.is_active ? "danger" : "primary"}
        confirmText={toggling ? "Saving..." : toggleTarget?.is_active ? "Deactivate" : "Activate"}
        cancelText="Cancel"
        onConfirm={confirmToggle}
        onClose={() => !toggling && setToggleTarget(null)}
        disableConfirm={toggling}
      />
    </div>
  );
}

export default ManagerDoctors;
