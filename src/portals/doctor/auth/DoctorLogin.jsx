import { Link } from "react-router-dom";
import AuthShell from "../../../components/AuthShell";
import LoginForm from "../../../components/auth/LoginForm";
import { doctorAuthTheme } from "./doctorAuthTheme";

// Clinician sign-in (/doctor/login). Accounts are created by the clinic manager;
// patient and manager accounts are rejected by the API (403).
function DoctorLogin() {
  return (
    <AuthShell
      theme={doctorAuthTheme}
      title="Clinician sign in"
      subtitle="See today's appointments"
      footer={
        <div className="space-y-2">
          <p>Need an account or a password reset? Ask your clinic manager.</p>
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
            Patients sign in at{" "}
            <Link to="/login" className="font-semibold underline underline-offset-2">
              the patient portal
            </Link>
            ; clinic staff at{" "}
            <Link to="/manager/login" className="font-semibold underline underline-offset-2">
              the manager portal
            </Link>
            .
          </>
        }
      />
    </AuthShell>
  );
}

export default DoctorLogin;
