import { Link } from "react-router-dom";
import AuthShell from "../../../components/AuthShell";
import RegisterForm from "../../../components/auth/RegisterForm";
import { Field, Input } from "../../../components/ui";
import { ShieldIcon } from "../../../components/icons";
import { registerDoctor } from "../../../services/doctorService";
import { doctorAuthTheme } from "./doctorAuthTheme";
import { doctorRegisterSchema } from "../../../schemas/doctorAuth";

// Doctor-only extra field: the clinic's invitation code (validated by doctorRegisterSchema).
const invitationField = {
  initial: { invitation_code: "" },
  render: ({ register, errors }) => (
    <Field
      label="Invitation code"
      htmlFor="invitation_code"
      required
      error={errors.invitation_code?.message}
      hint="Provided by the clinic administrator."
    >
      <Input
        type="text"
        id="invitation_code"
        icon={<ShieldIcon className="size-[18px]" />}
        placeholder="Enter your invitation code"
        invalid={!!errors.invitation_code}
        autoComplete="off"
        {...register("invitation_code")}
      />
    </Field>
  ),
};

// Clinician sign-up (/doctor/register) — requires the clinic's invitation code.
function DoctorRegister() {
  return (
    <AuthShell
      theme={doctorAuthTheme}
      title="Join as a clinician"
      subtitle="You'll need the invitation code from your clinic administrator."
      footer={
        <>
          Already registered?{" "}
          <Link to="/doctor/login" className="font-semibold text-ink hover:text-primary-700">
            Sign in
          </Link>
        </>
      }
    >
      <RegisterForm
        submit={registerDoctor}
        schema={doctorRegisterSchema}
        extra={invitationField}
        loginPath="/doctor/login"
        buttonVariant="clinic"
      />
    </AuthShell>
  );
}

export default DoctorRegister;
