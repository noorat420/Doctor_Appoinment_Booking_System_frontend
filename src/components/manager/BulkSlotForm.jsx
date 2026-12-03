import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import { bulkSlotsSchema } from "../../schemas/slots";
import { ALLOWED_INTERVALS, MAX_SLOTS, previewBulk } from "../../lib/slotGenerator";
import { addDays, clinicToday, formatDay, startOfWeek, WEEKDAYS } from "../../lib/time";
import { Button, Card, Field, FieldError, Input } from "../ui";
import { BoltIcon, CalendarIcon, ClockIcon, WarningIcon } from "../icons";

const sectionTitle = "text-[13px] font-semibold tracking-wide text-ink-subtle uppercase";

function Chip({ active, onClick, children, ...props }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`h-10 rounded-xl px-3.5 text-sm font-semibold ring-1 transition-colors ${
        active
          ? "bg-slate-900 text-white ring-slate-900"
          : "bg-white text-ink-muted ring-slate-200 hover:text-ink hover:ring-slate-300"
      }`}
      {...props}
    >
      {children}
    </button>
  );
}

function Preview({ values, parsed }) {
  if (!parsed.success) {
    return (
      <div className="rounded-2xl bg-slate-50 p-5 text-sm text-ink-muted ring-1 ring-slate-900/[0.04]">
        Fix the highlighted settings to see a preview.
      </div>
    );
  }

  const { pattern, days, total, tooMany } = previewBulk(parsed.data);

  return (
    <div>
      <div
        className={`rounded-2xl p-5 ${
          tooMany || total === 0
            ? "bg-warn-soft text-amber-800 ring-1 ring-amber-600/15"
            : "bg-linear-to-br from-slate-900 to-slate-800 text-white"
        }`}
      >
        <p className={`text-xs font-semibold tracking-wide uppercase ${tooMany || total === 0 ? "" : "text-slate-400"}`}>
          Preview
        </p>
        <motion.p
          key={total}
          initial={{ opacity: 0.4, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-1 text-3xl font-bold tabular-nums"
        >
          {total.toLocaleString()} {total === 1 ? "slot" : "slots"}
        </motion.p>
        <p className={`mt-1 text-sm ${tooMany || total === 0 ? "" : "text-slate-300"}`}>
          {tooMany
            ? `Over the ${MAX_SLOTS.toLocaleString()} limit — shorten the range.`
            : total === 0
              ? "No selected weekday falls in this range."
              : `${days.length} ${days.length === 1 ? "day" : "days"} · up to ${pattern.length} per day`}
        </p>
      </div>

      {pattern.length > 0 && !tooMany && total > 0 && (
        <div className="mt-5">
          <p className={sectionTitle}>Each day</p>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {pattern.slice(0, 24).map(([s]) => (
              <span key={s} className="rounded-lg bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-700 tabular-nums ring-1 ring-emerald-200">
                {s}
              </span>
            ))}
            {pattern.length > 24 && (
              <span className="px-1 py-1 text-xs text-ink-subtle">+{pattern.length - 24} more</span>
            )}
          </div>
          {values.break_start && values.break_end && (
            <p className="mt-2 text-xs text-ink-subtle">
              Break {values.break_start}–{values.break_end} left free.
            </p>
          )}

          <p className={`${sectionTitle} mt-5`}>Days</p>
          <ul className="mt-2.5 max-h-48 space-y-1 overflow-y-auto pr-1 text-sm">
            {days.map((d) => (
              <li key={d.date} className="flex justify-between rounded-lg px-2 py-1 odd:bg-slate-50">
                <span className="text-ink">{formatDay(d.date)}</span>
                <span className="font-semibold text-ink-muted tabular-nums">{d.count}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="mt-5 text-xs leading-relaxed text-ink-subtle">
        Times that overlap the doctor&apos;s existing slots are skipped, and today&apos;s past times are left
        out — the server applies the same rules.
      </p>
    </div>
  );
}

/**
 * POST /manager/doctors/:id/slots/bulk form. The server regenerates the slots itself;
 * the preview here just mirrors its rules. `onSubmit(values)` must return the API result.
 */
function BulkSlotForm({ onSubmit }) {
  const today = clinicToday();
  const {
    register,
    control,
    handleSubmit,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(bulkSlotsSchema),
    mode: "onTouched",
    defaultValues: {
      start_date: today,
      end_date: addDays(today, 6),
      weekdays: [0, 1, 2, 3, 4],
      start_time: "09:00",
      end_time: "17:00",
      interval_minutes: 30,
      break_start: "13:00",
      break_end: "14:00",
    },
  });
  const [hasBreak, setHasBreak] = useState(true);

  const values = useWatch({ control });
  const parsed = bulkSlotsSchema.safeParse(values);
  const tooMany = parsed.success && previewBulk(parsed.data).tooMany;

  const setRange = (from, to) => {
    setValue("start_date", from, { shouldValidate: true });
    setValue("end_date", to, { shouldValidate: true });
  };
  const nextMonday = addDays(startOfWeek(today), 7);
  const presets = [
    { label: "This week", from: today, to: addDays(startOfWeek(today), 6) },
    { label: "Next week", from: nextMonday, to: addDays(nextMonday, 6) },
    { label: "Next 4 weeks", from: today, to: addDays(today, 27) },
  ];

  const toggleBreak = () => {
    const on = !hasBreak;
    setHasBreak(on);
    setValue("break_start", on ? "13:00" : "", { shouldValidate: true });
    setValue("break_end", on ? "14:00" : "", { shouldValidate: true });
  };

  const submit = async (data) => {
    try {
      await onSubmit(data);
    } catch (err) {
      if (err.fields) {
        for (const [field, message] of Object.entries(err.fields)) setError(field, { type: "server", message });
      }
      throw err; // let the page show the toast
    }
  };

  return (
    <form
      noValidate
      onSubmit={handleSubmit((d) => submit(d).catch(() => {}))}
      className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_21rem]"
    >
      <Card className="p-5 sm:p-6">
        {/* Dates */}
        <p className={sectionTitle}>Date range</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {presets.map((p) => (
            <Chip
              key={p.label}
              active={values.start_date === p.from && values.end_date === p.to}
              onClick={() => setRange(p.from, p.to)}
            >
              {p.label}
            </Chip>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-1 gap-x-4 sm:grid-cols-2">
          <Field label="From" htmlFor="start_date" error={errors.start_date?.message} required>
            <Input
              id="start_date"
              type="date"
              min={today}
              icon={<CalendarIcon className="size-[18px]" />}
              invalid={!!errors.start_date}
              {...register("start_date")}
            />
          </Field>
          <Field label="To" htmlFor="end_date" error={errors.end_date?.message} required>
            <Input
              id="end_date"
              type="date"
              min={values.start_date || today}
              icon={<CalendarIcon className="size-[18px]" />}
              invalid={!!errors.end_date}
              {...register("end_date")}
            />
          </Field>
        </div>

        {/* Weekdays */}
        <div className="flex items-center justify-between">
          <p className={sectionTitle}>Working days</p>
          <div className="flex gap-3 text-xs font-semibold text-primary-600">
            <button type="button" onClick={() => setValue("weekdays", [0, 1, 2, 3, 4], { shouldValidate: true })}>
              Mon–Fri
            </button>
            <button type="button" onClick={() => setValue("weekdays", [0, 1, 2, 3, 4, 5, 6], { shouldValidate: true })}>
              Every day
            </button>
          </div>
        </div>
        <Controller
          control={control}
          name="weekdays"
          render={({ field }) => (
            <div role="group" aria-label="Working days" className="mt-3 grid grid-cols-7 gap-1.5">
              {WEEKDAYS.map((d) => {
                const on = field.value.includes(d.value);
                return (
                  <button
                    key={d.value}
                    type="button"
                    aria-pressed={on}
                    aria-label={d.long}
                    onClick={() =>
                      field.onChange(
                        on ? field.value.filter((v) => v !== d.value) : [...field.value, d.value].sort()
                      )
                    }
                    className={`h-11 rounded-xl text-sm font-semibold ring-1 transition-colors ${
                      on
                        ? "bg-primary-600 text-white ring-primary-600"
                        : "bg-white text-ink-muted ring-slate-200 hover:ring-slate-300"
                    }`}
                  >
                    {d.short}
                  </button>
                );
              })}
            </div>
          )}
        />
        <FieldError message={errors.weekdays?.message} />

        {/* Hours */}
        <p className={`${sectionTitle} mt-6`}>Working hours</p>
        <div className="mt-3 grid grid-cols-2 gap-x-4">
          <Field label="Start" htmlFor="start_time" error={errors.start_time?.message} required>
            <Input id="start_time" type="time" icon={<ClockIcon className="size-[18px]" />} invalid={!!errors.start_time} {...register("start_time")} />
          </Field>
          <Field label="End" htmlFor="end_time" error={errors.end_time?.message} required>
            <Input id="end_time" type="time" icon={<ClockIcon className="size-[18px]" />} invalid={!!errors.end_time} {...register("end_time")} />
          </Field>
        </div>

        {/* Interval */}
        <p className={sectionTitle}>Slot length</p>
        <Controller
          control={control}
          name="interval_minutes"
          render={({ field }) => (
            <div role="radiogroup" aria-label="Slot length" className="mt-3 grid grid-cols-5 gap-1.5">
              {ALLOWED_INTERVALS.map((m) => (
                <button
                  key={m}
                  type="button"
                  role="radio"
                  aria-checked={Number(field.value) === m}
                  onClick={() => field.onChange(m)}
                  className={`h-11 rounded-xl text-sm font-semibold ring-1 transition-colors ${
                    Number(field.value) === m
                      ? "bg-slate-900 text-white ring-slate-900"
                      : "bg-white text-ink-muted ring-slate-200 hover:ring-slate-300"
                  }`}
                >
                  {m}
                  <span className="ml-0.5 text-xs font-medium opacity-70">min</span>
                </button>
              ))}
            </div>
          )}
        />
        <FieldError message={errors.interval_minutes?.message} />

        {/* Break */}
        <div className="mt-6 flex items-center justify-between">
          <div>
            <p className={sectionTitle}>Break</p>
            <p className="mt-0.5 text-xs text-ink-subtle">No slots during lunch or other downtime.</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={hasBreak}
            aria-label="Add a break"
            onClick={toggleBreak}
            className={`relative h-6 w-11 rounded-full transition-colors ${hasBreak ? "bg-primary-600" : "bg-slate-300"}`}
          >
            <motion.span
              layout
              transition={{ type: "spring", stiffness: 600, damping: 35 }}
              className={`absolute top-0.5 size-5 rounded-full bg-white shadow ${hasBreak ? "right-0.5" : "left-0.5"}`}
            />
          </button>
        </div>
        <AnimatePresence initial={false}>
          {hasBreak && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="grid grid-cols-2 gap-x-4 pt-3">
                <Field label="Break start" htmlFor="break_start" error={errors.break_start?.message}>
                  <Input id="break_start" type="time" invalid={!!errors.break_start} {...register("break_start")} />
                </Field>
                <Field label="Break end" htmlFor="break_end" error={errors.break_end?.message}>
                  <Input id="break_end" type="time" invalid={!!errors.break_end} {...register("break_end")} />
                </Field>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>

      {/* Preview + submit */}
      <aside>
        <Card className="p-5 sm:p-6 lg:sticky lg:top-8">
          <Preview values={values} parsed={parsed} />
          {tooMany && (
            <p className="mt-4 flex items-start gap-2 text-sm text-amber-700">
              <WarningIcon className="mt-0.5 size-4 shrink-0" />
              One request can create at most {MAX_SLOTS.toLocaleString()} slots.
            </p>
          )}
          <Button
            type="submit"
            variant="clinic"
            size="lg"
            className="mt-5 w-full"
            loading={isSubmitting}
            disabled={tooMany}
          >
            {isSubmitting ? (
              "Generating..."
            ) : (
              <>
                <BoltIcon className="size-4" />
                Generate slots
              </>
            )}
          </Button>
        </Card>
      </aside>
    </form>
  );
}

export default BulkSlotForm;
