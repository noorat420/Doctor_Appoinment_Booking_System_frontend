import { Link } from "react-router-dom";
import AuthShell from "../../components/AuthShell";
import LoginForm from "../../components/auth/LoginForm";

// Patient sign-in. Deliberately has no link or mention of the doctor portal.
function Login() {
  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to book and manage your appointments"
      footer={
        <>
          Don't have an account?{" "}
          <Link to="/register" className="font-semibold text-primary-600 hover:text-primary-700">
            Create one
          </Link>
        </>
      }
    >
      <LoginForm portal="patient" />
    </AuthShell>
  );
}

export default Login;
