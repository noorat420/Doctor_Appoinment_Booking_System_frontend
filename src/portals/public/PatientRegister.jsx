import { Link } from "react-router-dom";
import AuthShell from "../../components/AuthShell";
import RegisterForm from "../../components/auth/RegisterForm";
import { Field, Input } from "../../components/ui";
import { PhoneIcon } from "../../components/icons";
import { registerPatient } from "../../services/authService";
import { patientRegisterSchema } from "../../schemas/auth";

// Patient-only field: mobile number for WhatsApp booking confirmations (or a call from
// the clinic if the number isn't on WhatsApp).
const phoneField = {
  initial: { phone: "" },
  render: ({ register, errors }) => (
    <Field
      label="Mobile number (WhatsApp)"
      htmlFor="phone"
      required
      error={errors.phone?.message}
      hint="We send booking confirmations here on WhatsApp."
    >
      <Input
        type="tel"
        id="phone"
        inputMode="tel"
        icon={<PhoneIcon className="size-[18px]" />}
        placeholder="+91 98765 43210"
        invalid={!!errors.phone}
        autoComplete="tel"
        {...register("phone")}
      />
    </Field>
  ),
};

// Patient sign-up: always creates a patient account (no role choice).
function Register() {
  return (
    <AuthShell
      title="Create your account"
      subtitle="Join DocAppointment in less than a minute"
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-primary-600 hover:text-primary-700">
            Sign in
          </Link>
        </>
      }
    >
      <RegisterForm
        submit={registerPatient}
        schema={patientRegisterSchema}
        extra={phoneField}
        loginPath="/login"
      />
    </AuthShell>
  );
}

export default Register;
