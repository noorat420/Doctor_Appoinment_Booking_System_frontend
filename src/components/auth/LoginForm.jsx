import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { login, PORTAL_HOME } from "../../services/authService";
import { loginSchema } from "../../schemas/auth";
import { Alert, Button, Field, Input } from "../ui";
import { ArrowRightIcon, InfoIcon, LockIcon, MailIcon, WarningIcon } from "../icons";

/**
 * Sign-in form bound to one portal. The backend rejects accounts of the other
 * role with 403, so e.g. a patient can't sign in through the doctor screen.
 * `wrongPortalHint` is shown under that error (only after a correct password).
 */
function LoginForm({ portal, buttonVariant = "primary", wrongPortalHint }) {
  const navigate = useNavigate();
  // Set by the axios interceptor when a session expires mid-use.
  const [searchParams] = useSearchParams();
  const sessionExpired = searchParams.get("expired") === "1";
  const [serverError, setServerError] = useState(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async ({ email, password }) => {
    setServerError(null);
    try {
      await login(email, password, portal);
      navigate(PORTAL_HOME[portal], { replace: true });
    } catch (err) {
      for (const [field, message] of Object.entries(err.fields || {})) setError(field, { type: "server", message });
      setServerError({ message: err.message, wrongPortal: err.message === "This account cannot sign in here" });
    }
  };

  return (
    <>
      {sessionExpired && !serverError && (
        <Alert tone="info" className="mb-6" icon={<InfoIcon className="size-5 shrink-0" />}>
          Your session expired. Please sign in again.
        </Alert>
      )}
      {serverError && (
        <Alert className="mb-6" icon={<WarningIcon className="size-5 shrink-0" />}>
          {serverError.message}
          {serverError.wrongPortal && wrongPortalHint && (
            <span className="mt-1 block font-normal">{wrongPortalHint}</span>
          )}
        </Alert>
      )}

      <form noValidate onSubmit={handleSubmit(onSubmit)}>
        <Field label="Email address" htmlFor="email" error={errors.email?.message}>
          <Input
            type="email"
            id="email"
            icon={<MailIcon className="size-[18px]" />}
            placeholder="you@example.com"
            autoComplete="email"
            invalid={!!errors.email}
            {...register("email")}
          />
        </Field>

        <Field label="Password" htmlFor="password" className="mb-7" error={errors.password?.message}>
          <Input
            type="password"
            id="password"
            icon={<LockIcon className="size-[18px]" />}
            placeholder="Enter your password"
            autoComplete="current-password"
            invalid={!!errors.password}
            {...register("password")}
          />
        </Field>

        <Button type="submit" variant={buttonVariant} size="lg" loading={isSubmitting} className="w-full">
          {isSubmitting ? (
            "Signing in..."
          ) : (
            <>
              Sign in <ArrowRightIcon className="size-4" />
            </>
          )}
        </Button>
      </form>
    </>
  );
}

export default LoginForm;
