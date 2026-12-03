import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import AppModal from "../AppModal";
import { Alert, Button, Field, Input, PasswordInput } from "../ui";
import { ChatIcon, CheckCircleIcon, LockIcon, MailIcon, WarningIcon } from "../icons";
import { requestPasswordReset, resetPassword } from "../../services/authService";
import { forgotEmailSchema, resetPasswordSchema } from "../../schemas/auth";

const RESEND_SECONDS = 60; // matches the API's resend cooldown

/** Countdown that ticks while > 0. */
function useCountdown(initial = 0) {
  const [left, setLeft] = useState(initial);
  useEffect(() => {
    if (left <= 0) return;
    const id = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [left]);
  return [left, setLeft];
}

function EmailStep({ initialEmail, portal, buttonVariant, onSent }) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(forgotEmailSchema), defaultValues: { email: initialEmail } });

  const submit = async ({ email }) => {
    try {
      const message = await requestPasswordReset(email, portal);
      onSent(email, message);
    } catch (err) {
      setError(err.fields?.email ? "email" : "root", { type: "server", message: err.fields?.email || err.message });
    }
  };

  return (
    <form noValidate onSubmit={handleSubmit(submit)}>
      <p className="mb-5 text-sm text-ink-muted">
        Enter the email you sign in with. We&apos;ll send a 6-digit code to the WhatsApp number on your
        account.
      </p>
      <Field label="Email address" htmlFor="forgot-email" error={errors.email?.message}>
        <Input
          id="forgot-email"
          type="email"
          autoComplete="email"
          icon={<MailIcon className="size-[18px]" />}
          placeholder="you@example.com"
          invalid={!!errors.email}
          {...register("email")}
        />
      </Field>
      {errors.root && (
        <Alert className="mb-5" icon={<WarningIcon className="size-5 shrink-0" />}>
          {errors.root.message}
        </Alert>
      )}
      <Button type="submit" variant={buttonVariant} loading={isSubmitting} className="w-full">
        <ChatIcon className="size-[18px]" />
        Send code on WhatsApp
      </Button>
    </form>
  );
}

function CodeStep({ email, portal, notice, buttonVariant, onDone, onChangeEmail }) {
  const [resendIn, setResendIn] = useCountdown(RESEND_SECONDS);
  const [resending, setResending] = useState(false);
  const [info, setInfo] = useState(notice);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(resetPasswordSchema), defaultValues: { code: "", password: "" } });

  const resend = async () => {
    setResending(true);
    try {
      setInfo(await requestPasswordReset(email, portal));
      setResendIn(RESEND_SECONDS);
    } catch (err) {
      setError("root", { type: "server", message: err.message });
    } finally {
      setResending(false);
    }
  };

  const submit = async ({ code, password }) => {
    try {
      const message = await resetPassword({ email, portal, code, password });
      onDone(message);
    } catch (err) {
      const fields = err.fields || {};
      for (const [field, message] of Object.entries(fields)) {
        if (field === "code" || field === "password") setError(field, { type: "server", message });
      }
      if (!fields.code && !fields.password) setError("root", { type: "server", message: err.message });
    }
  };

  return (
    <form noValidate onSubmit={handleSubmit(submit)}>
      <div className="mb-5 flex items-start gap-3 rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900 ring-1 ring-emerald-600/15">
        <ChatIcon className="mt-0.5 size-5 shrink-0 text-emerald-600" />
        <div>
          <p>{info}</p>
          <p className="mt-1 text-emerald-800/80">
            Account: <span className="font-semibold">{email}</span>{" "}
            <button type="button" onClick={onChangeEmail} className="font-semibold underline underline-offset-2">
              Change
            </button>
          </p>
        </div>
      </div>

      <Field label="6-digit code" htmlFor="reset-code" error={errors.code?.message}>
        <Input
          id="reset-code"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          placeholder="••••••"
          className="text-center text-lg font-semibold tracking-[0.5em]"
          invalid={!!errors.code}
          {...register("code")}
        />
      </Field>

      <Field label="New password" htmlFor="reset-password" error={errors.password?.message} hint="At least 6 characters">
        <PasswordInput
          id="reset-password"
          autoComplete="new-password"
          icon={<LockIcon className="size-[18px]" />}
          placeholder="Choose a new password"
          invalid={!!errors.password}
          {...register("password")}
        />
      </Field>

      {errors.root && (
        <Alert className="mb-5" icon={<WarningIcon className="size-5 shrink-0" />}>
          {errors.root.message}
        </Alert>
      )}

      <Button type="submit" variant={buttonVariant} loading={isSubmitting} className="w-full">
        Reset password
      </Button>

      <p className="mt-4 text-center text-sm text-ink-muted">
        Didn&apos;t get it?{" "}
        {resendIn > 0 ? (
          <span className="tabular-nums">Resend in {resendIn}s</span>
        ) : (
          <button
            type="button"
            onClick={resend}
            disabled={resending}
            className="font-semibold text-primary-600 hover:text-primary-700 disabled:opacity-50"
          >
            {resending ? "Sending…" : "Resend code"}
          </button>
        )}
      </p>
      <p className="mt-2 text-center text-xs text-ink-subtle">
        No WhatsApp number on your account? Contact the clinic to reset your password.
      </p>
    </form>
  );
}

/**
 * Forgot password for any portal: email → WhatsApp code → new password.
 * `onReset(email)` runs after a successful reset (e.g. to prefill the sign-in form).
 */
function ForgotPasswordModal({ show, portal, initialEmail = "", buttonVariant = "primary", onClose, onReset }) {
  // email | code | done. The parent remounts this (new `key`) on every open to start over.
  const [step, setStep] = useState({ name: "email" });

  return (
    <AppModal show={show} title="Reset your password" onClose={onClose} hideFooter>
      {step.name === "email" && (
        <EmailStep
          initialEmail={step.email ?? initialEmail}
          portal={portal}
          buttonVariant={buttonVariant}
          onSent={(email, notice) => setStep({ name: "code", email, notice })}
        />
      )}
      {step.name === "code" && (
        <CodeStep
          email={step.email}
          portal={portal}
          notice={step.notice}
          buttonVariant={buttonVariant}
          onChangeEmail={() => setStep({ name: "email", email: step.email })}
          onDone={(message) => {
            setStep({ name: "done", email: step.email, message });
            onReset?.(step.email);
          }}
        />
      )}
      {step.name === "done" && (
        <div className="pb-1 text-center">
          <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-success-soft text-success">
            <CheckCircleIcon className="size-8" />
          </div>
          <h3 className="mt-4 text-lg font-semibold text-ink">Password updated</h3>
          <p className="mt-1 text-sm text-ink-muted">{step.message}</p>
          <Button variant={buttonVariant} className="mt-6 w-full" onClick={onClose}>
            Back to sign in
          </Button>
        </div>
      )}
    </AppModal>
  );
}

export default ForgotPasswordModal;
