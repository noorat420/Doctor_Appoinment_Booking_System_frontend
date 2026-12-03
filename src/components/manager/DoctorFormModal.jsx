import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import AppModal from "../AppModal";
import { Button, Field, Input, PasswordInput, Select } from "../ui";
import { LockIcon, MailIcon, PhoneIcon, UserIcon } from "../icons";
import { DESIGNATIONS, SPECIALIZATIONS, doctorCreateSchema, doctorEditSchema } from "../../schemas/profile";

const EMPTY = {
  name: "", email: "", password: "", designation: "Dr.", specialization: "General Practitioner",
  qualifications: "", about: "", phone: "",
};

const textareaClass =
  "block w-full resize-y rounded-control border bg-white px-4 py-3 text-sm text-ink shadow-xs " +
  "placeholder:text-ink-subtle transition-[border-color,box-shadow] duration-200 focus:ring-4 focus:outline-none";

/**
 * Create (doctor = null) or edit a doctor profile. `onSave(values)` performs the API call and
 * returns a promise; server field errors (err.fields) are shown under the inputs.
 */
function DoctorFormModal({ show, doctor, onSave, onClose }) {
  const editing = Boolean(doctor);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(editing ? doctorEditSchema : doctorCreateSchema), defaultValues: EMPTY });

  useEffect(() => {
    if (!show) return;
    reset(
      doctor
        ? { name: doctor.name, email: doctor.email, password: "", designation: doctor.designation || "Dr.",
            specialization: doctor.specialization || "General Practitioner",
            qualifications: doctor.qualifications || "", about: doctor.about || "", phone: doctor.phone || "" }
        : EMPTY
    );
  }, [show, doctor, reset]);

  const submit = async (values) => {
    const body = { ...values };
    if (editing && !body.password) delete body.password;
    try {
      await onSave(body);
    } catch (err) {
      for (const [field, message] of Object.entries(err.fields || {})) setError(field, { type: "server", message });
      if (!err.fields) setError("root", { type: "server", message: err.message });
    }
  };

  return (
    <AppModal
      show={show}
      title={editing ? `Edit Dr. ${doctor.name}` : "Add a doctor"}
      onClose={() => !isSubmitting && onClose()}
      hideFooter
      size="lg"
    >
      <form noValidate onSubmit={handleSubmit(submit)} className="mt-2">
        <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
          <Field label="Full name" htmlFor="doc-name" error={errors.name?.message} required className="sm:col-span-2">
            <Input id="doc-name" icon={<UserIcon className="size-[18px]" />} placeholder="Meera Shah"
                   invalid={!!errors.name} {...register("name")} />
          </Field>
          <Field label="Designation" htmlFor="doc-designation" error={errors.designation?.message} required>
            <Select id="doc-designation" invalid={!!errors.designation} {...register("designation")}>
              {DESIGNATIONS.map((d) => <option key={d} value={d}>{d}</option>)}
            </Select>
          </Field>
          <Field label="Specialization" htmlFor="doc-specialization" error={errors.specialization?.message} required>
            <Select id="doc-specialization" invalid={!!errors.specialization} {...register("specialization")}>
              {SPECIALIZATIONS.map((s) => <option key={s} value={s}>{s}</option>)}
            </Select>
          </Field>
          <Field
            label="Qualifications"
            htmlFor="doc-qualifications"
            error={errors.qualifications?.message}
            hint="Degrees, extra designations and certifications, separated by commas."
            className="sm:col-span-2"
          >
            <Input id="doc-qualifications" placeholder="MBBS, MD (Cardiology), FRCS"
                   invalid={!!errors.qualifications} {...register("qualifications")} />
          </Field>
          <Field
            label="About the doctor"
            htmlFor="doc-about"
            error={errors.about?.message}
            hint="Shown to patients on the doctor's page. Up to 1000 characters."
            className="sm:col-span-2"
          >
            <textarea
              id="doc-about"
              rows={4}
              placeholder="Experience, areas of interest, languages spoken…"
              aria-invalid={!!errors.about || undefined}
              className={`${textareaClass} ${
                errors.about
                  ? "border-red-300 focus:border-red-400 focus:ring-red-500/10"
                  : "border-slate-200 hover:border-slate-300 focus:border-primary-400 focus:ring-primary-500/10"
              }`}
              {...register("about")}
            />
          </Field>
          <Field label="Login email" htmlFor="doc-email" error={errors.email?.message} required className="sm:col-span-2">
            <Input id="doc-email" type="email" autoComplete="off" icon={<MailIcon className="size-[18px]" />}
                   placeholder="doctor@clinic.example" invalid={!!errors.email} {...register("email")} />
          </Field>
          <Field
            label={editing ? "New password" : "Temporary password"}
            htmlFor="doc-password"
            error={errors.password?.message}
            hint={editing ? "Leave blank to keep the current password." : "Share it with the doctor; at least 6 characters."}
            required={!editing}
            className="sm:col-span-2"
          >
            <PasswordInput id="doc-password" autoComplete="new-password" icon={<LockIcon className="size-[18px]" />}
                           invalid={!!errors.password} {...register("password")} />
          </Field>
          <Field
            label="WhatsApp number"
            htmlFor="doc-phone"
            error={errors.phone?.message}
            hint="Optional. Lets the doctor reset a forgotten password with a code on WhatsApp."
            className="sm:col-span-2"
          >
            <Input id="doc-phone" type="tel" autoComplete="off" icon={<PhoneIcon className="size-[18px]" />}
                   placeholder="+91 98765 43210" invalid={!!errors.phone} {...register("phone")} />
          </Field>
        </div>

        {errors.root && <p className="mb-4 text-sm font-medium text-danger">{errors.root.message}</p>}

        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>Cancel</Button>
          <Button type="submit" variant="clinic" loading={isSubmitting}>
            {editing ? "Save changes" : "Create doctor"}
          </Button>
        </div>
      </form>
    </AppModal>
  );
}

export default DoctorFormModal;
