import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Alert, Button, Field, Input } from "../ui";
import { useToast } from "../ui/toast-context";
import { ArrowRightIcon, LockIcon, MailIcon, UserIcon, WarningIcon } from "../icons";

/**
 * Sign-up form (React Hook Form + Zod).
 * - `submit` = registerPatient | registerDoctor
 * - `schema` = patientRegisterSchema | doctorRegisterSchema
 * - `extra` lets a portal add its own fields without them living in this shared file
 *   (the doctor invitation code stays in the doctor chunk):
 *   { initial: {field: ""}, render: ({ register, errors }) => JSX }
 */
function RegisterForm({ submit, schema, extra, loginPath, buttonVariant = "primary" }) {
  const navigate = useNavigate();
  const toast = useToast();
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: { name: "", email: "", password: "", ...extra?.initial },
  });

  const onSubmit = async (values) => {
    setServerError("");
    try {
      await submit(values);
      toast.success("Account created — you can sign in now.");
      navigate(loginPath);
    } catch (err) {
      if (err.status === 409) {
        // "User already exists with this email" → show it on the email field.
        setError("email", { type: "server", message: err.message });
        return;
      }
      const fields = Object.entries(err.fields || {});
      for (const [field, message] of fields) setError(field, { type: "server", message });
      // Field-level errors speak for themselves; otherwise show the message on top.
      if (fields.length === 0) setServerError(err.message);
    }
  };

  return (
    <>
      {serverError && (
        <Alert className="mb-6" icon={<WarningIcon className="size-5 shrink-0" />}>
          {serverError}
        </Alert>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Field label="Full name" htmlFor="name" error={errors.name?.message}>
          <Input
            type="text"
            id="name"
            icon={<UserIcon className="size-[18px]" />}
            placeholder="Jane Doe"
            invalid={!!errors.name}
            autoComplete="name"
            {...register("name")}
          />
        </Field>

        <Field label="Email address" htmlFor="email" error={errors.email?.message}>
          <Input
            type="email"
            id="email"
            icon={<MailIcon className="size-[18px]" />}
            placeholder="you@example.com"
            invalid={!!errors.email}
            autoComplete="email"
            {...register("email")}
          />
        </Field>

        <Field label="Password" htmlFor="password" error={errors.password?.message} hint="At least 6 characters">
          <Input
            type="password"
            id="password"
            icon={<LockIcon className="size-[18px]" />}
            placeholder="Create a password"
            invalid={!!errors.password}
            autoComplete="new-password"
            {...register("password")}
          />
        </Field>

        {extra?.render?.({ register, errors })}

        <Button type="submit" variant={buttonVariant} size="lg" loading={isSubmitting} className="mt-2 w-full">
          {isSubmitting ? (
            "Creating account..."
          ) : (
            <>
              Create account <ArrowRightIcon className="size-4" />
            </>
          )}
        </Button>
      </form>
    </>
  );
}

export default RegisterForm;
