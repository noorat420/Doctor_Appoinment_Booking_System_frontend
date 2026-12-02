import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRightIcon,
  BoltIcon,
  CalendarIcon,
  CheckCircleIcon,
  CheckIcon,
  ClockIcon,
  HeartIcon,
  MailIcon,
  SearchIcon,
  ShieldIcon,
} from "../../components/icons";
import { FEATURED_SPECIALTIES } from "../../lib/specialties";

// Public patient landing. Patient-facing only: no clinician links here, ever.

const HIGHLIGHTS = [
  { value: "Real-time", label: "Live doctor availability", Icon: BoltIcon },
  { value: "Instant", label: "Email confirmation", Icon: MailIcon },
  { value: "Free", label: "Cancellation any time", Icon: ShieldIcon },
  { value: "24/7", label: "Online booking", Icon: ClockIcon },
];

const STEPS = [
  { title: "Find a specialist", text: "Search by name or browse care areas to find the right doctor.", Icon: SearchIcon },
  { title: "Pick a time", text: "See open slots for the next two weeks and choose what suits you.", Icon: CalendarIcon },
  { title: "You're booked", text: "Get an instant confirmation on WhatsApp. Cancel from your bookings if plans change.", Icon: CheckCircleIcon },
];

const ctaPrimary =
  "inline-flex h-12 items-center justify-center gap-2 rounded-control bg-linear-to-b from-primary-500 to-primary-600 px-6 text-[15px] font-semibold text-white shadow-glow transition-colors hover:to-primary-700";
const ctaGhost =
  "inline-flex h-12 items-center justify-center gap-2 rounded-control bg-white/10 px-6 text-[15px] font-semibold text-white ring-1 ring-white/25 backdrop-blur transition-colors hover:bg-white/20";

function Brand({ light = false }) {
  return (
    <Link to="/" className="flex items-center gap-2.5">
      <span className="flex size-9 items-center justify-center rounded-xl bg-linear-to-br from-primary-400 to-primary-700 text-white shadow-glow">
        <HeartIcon className="size-5" />
      </span>
      <span className={`text-[17px] font-bold tracking-tight ${light ? "text-white" : "text-ink"}`}>
        Doc<span className={light ? "text-primary-200" : "text-primary-600"}>Appointment</span>
      </span>
    </Link>
  );
}

// Illustrative booking UI for the hero (static, decorative).
function HeroMockup() {
  const times = ["09:30", "10:00", "11:30", "14:00", "15:30", "16:00"];
  return (
    <div aria-hidden="true" className="relative mx-auto w-full max-w-sm">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="rounded-3xl bg-white p-5 text-ink shadow-[0_40px_80px_-20px_rgb(10_37_80/0.55)]"
      >
        <div className="flex items-center gap-3">
          <span className="flex size-12 items-center justify-center rounded-full bg-linear-to-br from-primary-400 to-primary-700 text-sm font-semibold text-white">
            GP
          </span>
          <div>
            <p className="text-sm font-semibold">Your doctor</p>
            <p className="text-xs text-ink-muted">General Practitioner</p>
          </div>
          <span className="ml-auto rounded-full bg-success-soft px-2 py-0.5 text-[10px] font-semibold text-green-700">
            Available
          </span>
        </div>
        <div className="mt-5 grid grid-cols-5 gap-1.5">
          {["Mon", "Tue", "Wed", "Thu", "Fri"].map((d, i) => (
            <div
              key={d}
              className={`rounded-xl py-2 text-center ${
                i === 1 ? "bg-primary-600 text-white" : "bg-slate-50 text-ink ring-1 ring-slate-200"
              }`}
            >
              <p className={`text-[10px] font-semibold ${i === 1 ? "text-primary-100" : "text-ink-subtle"}`}>{d}</p>
              <p className="text-base font-bold">{8 + i}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-3 gap-1.5">
          {times.map((t, i) => (
            <div
              key={t}
              className={`flex h-9 items-center justify-center gap-1 rounded-lg text-xs font-semibold tabular-nums ${
                i === 2 ? "bg-primary-600 text-white" : "bg-white ring-1 ring-slate-200"
              }`}
            >
              {i === 2 && <CheckIcon className="size-3.5" />}
              {t}
            </div>
          ))}
        </div>
        <div className="mt-4 h-10 rounded-xl bg-linear-to-b from-primary-500 to-primary-600 text-center text-sm leading-10 font-semibold text-white">
          Confirm booking
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, x: 16, y: -8 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ duration: 0.5, delay: 0.45 }}
        className="absolute -top-5 -right-3 flex items-center gap-2 rounded-2xl bg-white/95 px-3 py-2 text-xs font-semibold text-ink shadow-elevated sm:-right-8"
      >
        <span className="flex size-7 items-center justify-center rounded-full bg-success-soft text-success">
          <CheckIcon className="size-4" />
        </span>
        Booking confirmed
      </motion.div>
    </div>
  );
}

function Landing() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <section className="relative overflow-hidden bg-linear-to-br from-[#123a6b] via-primary-700 to-primary-400 text-white">
        <div className="pointer-events-none absolute -top-40 right-0 size-[34rem] rounded-full bg-sky-300/25 blur-3xl" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgb(255_255_255/0.07)_1px,transparent_1px)] bg-size-[20px_20px]" />

        <header className="relative mx-auto flex h-20 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Brand light />
          <nav className="flex items-center gap-1 sm:gap-2">
            <a href="#specialties" className="hidden rounded-full px-4 py-2 text-sm font-semibold text-primary-100 hover:text-white md:block">
              Specialties
            </a>
            <a href="#how-it-works" className="hidden rounded-full px-4 py-2 text-sm font-semibold text-primary-100 hover:text-white md:block">
              How it works
            </a>
            <Link to="/login" className="rounded-full px-4 py-2 text-sm font-semibold text-white hover:bg-white/10">
              Sign in
            </Link>
            <Link
              to="/register"
              className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-primary-700 shadow-sm hover:bg-primary-50"
            >
              Get started
            </Link>
          </nav>
        </header>

        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pt-8 pb-32 sm:px-6 lg:grid-cols-2 lg:px-8 lg:pt-14 lg:pb-40">
          <div>
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-primary-100 ring-1 ring-white/20"
            >
              <span className="size-1.5 rounded-full bg-emerald-300" />
              Online appointments, made simple
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="mt-5 text-4xl leading-[1.1] font-bold tracking-tight sm:text-5xl lg:text-[3.4rem]"
            >
              Compassionate care,
              <br />
              booked in seconds.
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="mt-5 max-w-lg text-[17px] leading-relaxed text-primary-100"
            >
              See real availability from experienced doctors, pick a time that fits your day, and get
              an instant confirmation — no phone queues.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="mt-8 flex flex-col gap-3 sm:flex-row"
            >
              <Link to="/register" className={ctaPrimary}>
                Book an appointment <ArrowRightIcon className="size-4" />
              </Link>
              <Link to="/login" className={ctaGhost}>
                I have an account
              </Link>
            </motion.div>
          </div>
          <HeroMockup />
        </div>
      </section>

      {/* Glass highlights strip, overlapping the hero */}
      <div className="relative z-10 mx-auto -mt-20 max-w-6xl px-4 sm:px-6 lg:px-8">
        <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl bg-slate-200/70 shadow-elevated ring-1 ring-slate-900/[0.06] lg:grid-cols-4">
          {HIGHLIGHTS.map((h) => (
            <li key={h.label} className="flex flex-col gap-3 bg-white/95 p-5 backdrop-blur sm:flex-row sm:items-center sm:p-6">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
                <h.Icon className="size-5" />
              </span>
              <div>
                <p className="text-xl font-bold text-ink">{h.value}</p>
                <p className="text-sm text-ink-muted">{h.label}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Specialties */}
      <section id="specialties" className="mx-auto max-w-6xl scroll-mt-8 px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="text-center">
          <p className="text-xs font-semibold tracking-[0.16em] text-primary-600 uppercase">Our specialties</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">For your health</h2>
          <p className="mx-auto mt-3 max-w-xl text-ink-muted">
            From everyday check-ups to specialist care — find the right doctor in a few taps.
          </p>
        </div>
        <ul className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURED_SPECIALTIES.map((s, i) => (
            <li key={s.value}>
              <Link
                to="/register"
                className={`group flex h-full items-center gap-4 rounded-2xl p-5 ring-1 transition-all hover:-translate-y-0.5 ${
                  i === 0
                    ? "bg-primary-600 text-white shadow-glow ring-primary-600"
                    : "bg-white text-ink ring-primary-100 hover:bg-primary-600 hover:text-white hover:shadow-glow hover:ring-primary-600"
                }`}
              >
                <span
                  className={`flex size-12 shrink-0 items-center justify-center rounded-xl transition-colors ${
                    i === 0 ? "bg-white/15" : "bg-primary-50 text-primary-600 group-hover:bg-white/15 group-hover:text-white"
                  }`}
                >
                  <s.Icon className="size-6" />
                </span>
                <span className="font-semibold">{s.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="scroll-mt-8 bg-canvas">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
          <div className="text-center">
            <p className="text-xs font-semibold tracking-[0.16em] text-primary-600 uppercase">How it works</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">Three steps to your visit</h2>
          </div>
          <ol className="mt-12 grid gap-5 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <li key={step.title} className="relative rounded-card bg-white p-6 shadow-card ring-1 ring-slate-900/[0.06]">
                <span className="absolute top-6 right-6 text-4xl font-bold text-primary-100">0{i + 1}</span>
                <span className="flex size-12 items-center justify-center rounded-2xl bg-linear-to-br from-primary-400 to-primary-600 text-white shadow-glow">
                  <step.Icon className="size-6" />
                </span>
                <h3 className="mt-5 text-lg font-semibold text-ink">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2rem] bg-linear-to-br from-primary-700 to-primary-500 px-6 py-12 text-center text-white sm:px-12">
          <div className="pointer-events-none absolute -top-20 -left-20 size-64 rounded-full bg-white/10 blur-2xl" />
          <h2 className="relative text-2xl font-bold sm:text-3xl">Ready when you are.</h2>
          <p className="relative mx-auto mt-2 max-w-md text-primary-100">
            Create a free account and book your first appointment in under a minute.
          </p>
          <Link
            to="/register"
            className="relative mt-7 inline-flex h-12 items-center gap-2 rounded-control bg-white px-6 text-[15px] font-semibold text-primary-700 shadow-lg hover:bg-primary-50"
          >
            Create free account <ArrowRightIcon className="size-4" />
          </Link>
        </div>
      </section>

      <footer className="border-t border-slate-100">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-ink-subtle sm:flex-row sm:px-6 lg:px-8">
          <Brand />
          <p>© {new Date().getFullYear()} DocAppointment. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

export default Landing;
