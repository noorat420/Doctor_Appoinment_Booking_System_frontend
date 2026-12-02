import { Link } from "react-router-dom";
import AuthShell from "../../../components/AuthShell";
import LoginForm from "../../../components/auth/LoginForm";
import { doctorAuthTheme } from "./doctorAuthTheme";

// Clinician sign-in (/doctor/login). Patient accounts are rejected by the API (403).
function DoctorLogin() {
  return (
    <AuthShell
      theme={doctorAuthTheme}
      title="Clinician sign in"
      subtitle="Access your schedule and patient appointments"
      footer={
        <div className="space-y-2">
          <p>
            New to the team?{" "}
            <Link to="/doctor/register" className="font-semibold text-ink hover:text-primary-700">
              Register with an invitation code
            </Link>
          </p>
          <p className="text-xs text-ink-subtle">
            Looking to book a visit?{" "}
            <Link to="/login" className="underline underline-offset-2 hover:text-ink">
              Patient sign in
            </Link>
          </p>
        </div>
      }
    >
      <LoginForm
        portal="doctor"
        buttonVariant="clinic"
        wrongPortalHint={
          <>
            Patient accounts sign in at{" "}
            <Link to="/login" className="font-semibold underline underline-offset-2">
              the patient portal
            </Link>
            .
          </>
        }
      />
    </AuthShell>
  );
}

export default DoctorLogin;
