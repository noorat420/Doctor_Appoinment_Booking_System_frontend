import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { login, PORTAL_HOME } from "../../services/authService";
import { loginSchema } from "../../schemas/auth";
import { Alert, Button, Field, Input, PasswordInput } from "../ui";
import ForgotPasswordModal from "./ForgotPasswordModal";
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
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotKey, setForgotKey] = useState(0);

  const {
    register,
    handleSubmit,
    setError,
    getValues,
    setValue,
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

        <Field label="Password" htmlFor="password" className="mb-2" error={errors.password?.message}>
          <PasswordInput
            id="password"
            icon={<LockIcon className="size-[18px]" />}
            placeholder="Enter your password"
            autoComplete="current-password"
            invalid={!!errors.password}
            {...register("password")}
          />
        </Field>
        <div className="mb-7 flex justify-end">
          <button
            type="button"
            onClick={() => {
              setForgotKey((k) => k + 1); // fresh dialog each time
              setForgotOpen(true);
            }}
            className="text-[13px] font-semibold text-primary-600 hover:text-primary-700 hover:underline"
          >
            Forgot password?
          </button>
        </div>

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

      <ForgotPasswordModal
        key={forgotKey}
        show={forgotOpen}
        portal={portal}
        buttonVariant={buttonVariant}
        initialEmail={getValues("email")}
        onClose={() => setForgotOpen(false)}
        onReset={(email) => {
          setServerError(null);
          setValue("email", email);
          setValue("password", "");
        }}
      />
    </>
  );
}

export default LoginForm;
