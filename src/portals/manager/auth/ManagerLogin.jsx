import { Link } from "react-router-dom";
import AuthShell from "../../../components/AuthShell";
import LoginForm from "../../../components/auth/LoginForm";
import { managerAuthTheme } from "./managerAuthTheme";

// Clinic manager sign-in (/manager/login). No sign-up: accounts are created on the server.
function ManagerLogin() {
  return (
    <AuthShell
      theme={managerAuthTheme}
      title="Clinic manager sign in"
      subtitle="Doctors, schedules and every appointment"
      footer={<p>Manager accounts are created by your system administrator.</p>}
    >
      <LoginForm
        portal="manager"
        buttonVariant="clinic"
        wrongPortalHint={
          <>
            Doctors sign in at{" "}
            <Link to="/doctor/login" className="font-semibold underline underline-offset-2">
              the clinician portal
            </Link>
            ; patients at{" "}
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

export default ManagerLogin;
