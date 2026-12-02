import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  getDoctorProfile,
  updateDoctorProfile,
  deleteDoctorAccount,
} from "../../../services/doctorService";
import { logout } from "../../../services/authService";
import { getDoctorAppointments } from "../../../services/appointmentService";
import { splitAppointments } from "../../../lib/appointments";
import AppModal from "../../../components/AppModal";
import ProfileCard from "../../../components/ProfileCard";
import {
  Alert,
  Badge,
  Button,
  Card,
  CardHeader,
  Field,
  Input,
  PageHeader,
  Select,
  Skeleton,
} from "../../../components/ui";
import { useToast } from "../../../components/ui/toast-context";
import {
  CheckIcon,
  EyeIcon,
  MailIcon,
  TrashIcon,
  UserIcon,
  WarningIcon,
} from "../../../components/icons";

import {
  DESIGNATIONS as designationOptions,
  SPECIALIZATIONS as specializationOptions,
  doctorProfileSchema,
} from "../../../schemas/profile";

function ProfileSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
      <Card className="overflow-hidden">
        <Skeleton className="h-24 rounded-none" />
        <div className="flex flex-col items-center p-6">
          <Skeleton className="-mt-14 size-20 rounded-full" />
          <Skeleton className="mt-4 h-4 w-32" />
          <Skeleton className="mt-2 h-3 w-24" />
        </div>
      </Card>
      <Card className="space-y-5 p-6">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="space-y-2">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-11 w-full rounded-control" />
          </div>
        ))}
      </Card>
    </div>
  );
}

function DoctorProfile() {
  const navigate = useNavigate();
  const toast = useToast();
  // Account fields (read-only here) vs. the editable professional fields (RHF + Zod).
  const [account, setAccount] = useState({ name: "", email: "" });
  const [loading, setLoading] = useState(true);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [counts, setCounts] = useState(null); // appointment stats; null = loading

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({
    resolver: zodResolver(doctorProfileSchema),
    defaultValues: { designation: "", specialization: "" },
  });
  const [designation, specialization] = useWatch({ control, name: ["designation", "specialization"] });

  useEffect(() => {
    let ignore = false;
    getDoctorAppointments()
      .then((data) => {
        if (ignore) return;
        const { upcoming, past } = splitAppointments(data);
        const patients = new Set(data.filter((a) => a.status !== "cancelled").map((a) => a.patient_name));
        setCounts({ upcoming: upcoming.length, past: past.length, patients: patients.size });
      })
      .catch(() => !ignore && setCounts({ upcoming: "—", past: "—", patients: "—" }));
    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    let ignore = false;
    getDoctorProfile()
      .then((data) => {
        if (ignore) return;
        setAccount({ name: data.name || "", email: data.email || "" });
        // Unknown legacy values (not in the lists) fall back to "" so the user re-picks.
        reset({
          designation: designationOptions.includes(data.designation) ? data.designation : "",
          specialization: specializationOptions.includes(data.specialization) ? data.specialization : "",
        });
      })
      .catch(() => !ignore && toast.error("Failed to load your profile."))
      .finally(() => !ignore && setLoading(false));
    return () => {
      ignore = true;
    };
  }, [toast, reset]);

  const onSubmit = async (values) => {
    try {
      await updateDoctorProfile(values);
      reset(values); // new baseline → "Save" disables until the next change
      toast.success("Patients will see the update straight away.", { title: "Changes saved" });
    } catch (err) {
      for (const [field, message] of Object.entries(err.fields || {})) setError(field, { type: "server", message });
      toast.error(err.message, { title: "Couldn't save changes" });
    }
  };
  const profile = { ...account, designation, specialization };

  const openDeleteModal = () => {
    setConfirmText("");
    setDeleteError("");
    setShowDeleteModal(true);
  };

  const handleDeleteAccount = async () => {
    if (confirmText !== "DELETE") {
      setDeleteError("Please type DELETE to confirm.");
      return;
    }

    setDeleting(true);
    setDeleteError("");
    try {
      await deleteDoctorAccount();
      logout();
      toast.info("Your account has been deactivated.");
      navigate("/doctor/login");
    } catch (err) {
      setDeleteError(err.message);
      setDeleting(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Doctor portal"
        title="My profile"
        subtitle="This is how patients see you when they book."
      />

      {loading ? (
        <ProfileSkeleton />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
          {/* Live preview — updates as the form changes */}
          <ProfileCard
            tone="doctor"
            align="center"
            name={profile.name}
            title={`Dr. ${profile.name || "Your Name"}`}
            subtitle={profile.specialization || "Specialization not set"}
            role="Clinician"
            badges={
              profile.designation ? (
                <Badge tone="info" dot={false}>
                  {profile.designation}
                </Badge>
              ) : (
                <Badge tone="warn">Designation not set</Badge>
              )
            }
            statsLoading={!counts}
            stats={[
              { label: "Upcoming", value: counts?.upcoming },
              { label: "Seen", value: counts?.past },
              { label: "Patients", value: counts?.patients },
            ]}
            details={[{ Icon: MailIcon, label: "Email", value: profile.email }]}
          >
            <p className="flex items-center justify-center gap-1.5 text-xs text-ink-muted">
              <EyeIcon className="size-4 text-ink-subtle" />
              This is how patients see you
            </p>
          </ProfileCard>

          <div className="space-y-6">
            {/* Form */}
            <Card>
              <CardHeader
                title="Professional information"
                description="Name and email are managed by your account."
              />
              <form noValidate onSubmit={handleSubmit(onSubmit)} className="p-6">
                <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
                  <Field label="Full name" htmlFor="name">
                    <Input
                      type="text"
                      id="name"
                      icon={<UserIcon className="size-[18px]" />}
                      value={profile.name}
                      disabled
                    />
                  </Field>
                  <Field label="Email" htmlFor="email">
                    <Input
                      type="email"
                      id="email"
                      icon={<MailIcon className="size-[18px]" />}
                      value={profile.email}
                      disabled
                    />
                  </Field>
                  <Field
                    label="Designation"
                    htmlFor="designation"
                    hint="Your medical degree or title"
                    error={errors.designation?.message}
                    required
                  >
                    <Select id="designation" invalid={!!errors.designation} {...register("designation")}>
                      <option value="">Select designation</option>
                      {designationOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <Field
                    label="Specialization"
                    htmlFor="specialization"
                    hint="Your area of medical expertise"
                    error={errors.specialization?.message}
                    required
                  >
                    <Select id="specialization" invalid={!!errors.specialization} {...register("specialization")}>
                      <option value="">Select specialization</option>
                      {specializationOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </Select>
                  </Field>
                </div>

                <div className="flex justify-end border-t border-slate-100 pt-5">
                  <Button type="submit" loading={isSubmitting} disabled={!isDirty}>
                    {isSubmitting ? (
                      "Saving..."
                    ) : (
                      <>
                        <CheckIcon className="size-4" />
                        Save changes
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </Card>

            {/* Danger zone */}
            <div className="rounded-card bg-white shadow-card ring-1 ring-red-200">
              <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-[15px] font-semibold text-danger">Deactivate account</h2>
                  <p className="mt-1 max-w-md text-sm text-ink-muted">
                    No longer practising? You&apos;ll be hidden from patients, your upcoming
                    appointments are cancelled, and you won&apos;t be able to sign in. Past records
                    are kept.
                  </p>
                </div>
                <Button variant="danger-soft" onClick={openDeleteModal}>
                  <TrashIcon className="size-4" />
                  Deactivate account
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      <AppModal
        show={showDeleteModal}
        title="Deactivate your account?"
        message="Your upcoming appointments will be cancelled and those patients told on WhatsApp. Past appointment history is kept."
        type="danger"
        confirmText={deleting ? "Deactivating..." : "Deactivate my account"}
        cancelText="Cancel"
        onConfirm={handleDeleteAccount}
        onClose={() => {
          if (!deleting) {
            setShowDeleteModal(false);
            setConfirmText("");
            setDeleteError("");
          }
        }}
        disableConfirm={confirmText !== "DELETE" || deleting}
      >
        <div className="flex items-start gap-3 rounded-2xl bg-danger-soft p-4 text-sm text-red-800">
          <WarningIcon className="mt-0.5 size-5 shrink-0" />
          <p>All your availability slots will be blocked and you won't be able to sign in again.</p>
        </div>

        {deleteError && <Alert className="mt-4">{deleteError}</Alert>}

        <label htmlFor="confirmDelete" className="mt-5 mb-2 block text-[13px] font-semibold text-ink">
          Type <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-xs">DELETE</span> to
          confirm
        </label>
        <Input
          type="text"
          id="confirmDelete"
          placeholder="DELETE"
          value={confirmText}
          onChange={(e) => setConfirmText(e.target.value)}
          autoComplete="off"
        />
      </AppModal>
    </div>
  );
}

export default DoctorProfile;
