import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { getMyAppointments } from "../../../services/appointmentService";
import { getDoctors } from "../../../services/patientService";
import { DoctorCard, DoctorCardSkeleton } from "../../../components/patient/DoctorCard";
import { Button } from "../../../components/ui";
import {
  ArrowRightIcon,
  CalendarIcon,
  ClockIcon,
  SearchIcon,
} from "../../../components/icons";
import { useCurrentUser } from "../../../hooks/useCurrentUser";
import { splitAppointments } from "../../../lib/appointments";
import { FEATURED_SPECIALTIES } from "../../../lib/specialties";
import { clinicNowTime, dateParts, formatTime, relativeDay } from "../../../lib/time";

const greeting = () => {
  const hour = Number(clinicNowTime().slice(0, 2));
  return hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
};

const doctorsLink = (params) => `/patient/doctors?${new URLSearchParams(params)}`;

/* ------------------------------------------------------- next appointment */

function NextAppointmentCard({ loading, next, moreCount }) {
  const shell =
    "rounded-3xl bg-white/10 p-5 ring-1 ring-white/20 backdrop-blur-md sm:p-6";

  if (loading) {
    // Light-on-dark placeholders (the shared Skeleton is tuned for white cards).
    const bar = "animate-pulse rounded-lg bg-white/20 motion-reduce:animate-none";
    return (
      <div className={shell} aria-hidden="true">
        <div className={`h-3 w-28 ${bar}`} />
        <div className="mt-4 flex items-center gap-4">
          <div className={`size-14 rounded-2xl ${bar}`} />
          <div className="flex-1 space-y-2">
            <div className={`h-4 w-36 ${bar}`} />
            <div className={`h-3 w-24 ${bar}`} />
          </div>
        </div>
      </div>
    );
  }

  if (!next) {
    return (
      <div className={shell}>
        <p className="text-xs font-semibold tracking-[0.14em] text-primary-100 uppercase">
          Next appointment
        </p>
        <p className="mt-3 text-lg font-semibold text-white">Nothing booked yet</p>
        <p className="mt-1 text-sm text-primary-100">
          Pick a specialist and grab a time that works for you.
        </p>
        <Link
          to="/patient/doctors"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-white hover:underline"
        >
          Browse doctors <ArrowRightIcon className="size-4" />
        </Link>
      </div>
    );
  }

  const { month, day } = dateParts(next.date);
  return (
    <Link to="/patient/appointments" className={`group block ${shell} transition-colors hover:bg-white/15`}>
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold tracking-[0.14em] text-primary-100 uppercase">
          Next appointment
        </p>
        <span className="rounded-full bg-emerald-400/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-100 ring-1 ring-emerald-300/30">
          Confirmed
        </span>
      </div>
      <div className="mt-4 flex items-center gap-4">
        <div className="flex size-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-white text-primary-700 shadow-lg">
          <span className="text-[10px] leading-none font-bold tracking-wider">{month}</span>
          <span className="mt-0.5 text-xl leading-none font-bold">{day}</span>
        </div>
        <div className="min-w-0">
          <p className="truncate text-lg font-semibold text-white">Dr. {next.doctor_name}</p>
          <p className="mt-0.5 flex items-center gap-1.5 text-sm text-primary-100">
            <ClockIcon className="size-4" />
            {relativeDay(next.date)} · {formatTime(next.start_time)}
          </p>
        </div>
      </div>
      <p className="mt-4 flex items-center justify-between border-t border-white/15 pt-3 text-sm font-medium text-primary-100">
        {moreCount > 0 ? `+${moreCount} more upcoming` : "Manage booking"}
        <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" />
      </p>
    </Link>
  );
}

/* ------------------------------------------------------------------ page */

function Home() {
  const navigate = useNavigate();
  const { user } = useCurrentUser();
  const [query, setQuery] = useState("");

  const [upcoming, setUpcoming] = useState({ loading: true, list: [] });
  const [doctors, setDoctors] = useState({ loading: true, list: [] });

  useEffect(() => {
    let ignore = false;
    getMyAppointments()
      .then((data) => !ignore && setUpcoming({ loading: false, list: splitAppointments(data).upcoming }))
      .catch(() => !ignore && setUpcoming({ loading: false, list: [] }));
    getDoctors({ limit: 3 })
      .then((res) => !ignore && setDoctors({ loading: false, list: res.data }))
      .catch(() => !ignore && setDoctors({ loading: false, list: [] }));
    return () => {
      ignore = true;
    };
  }, []);

  const search = (e) => {
    e.preventDefault();
    navigate(query.trim() ? doctorsLink({ q: query.trim() }) : "/patient/doctors");
  };

  const firstName = user.name?.split(" ")[0];

  return (
    <div className="space-y-12">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-[1.75rem] bg-linear-to-br from-primary-900 via-primary-700 to-primary-500 px-5 py-8 text-white shadow-elevated sm:px-8 sm:py-10 lg:px-10 lg:py-12">
        <div className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-primary-300/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-10 size-80 rounded-full bg-sky-300/20 blur-3xl" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgb(255_255_255/0.08)_1px,transparent_1px)] bg-size-[18px_18px]" />

        <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-center">
          <div>
            <motion.p
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-sm font-medium text-primary-100"
            >
              {greeting()}
              {firstName ? `, ${firstName}` : ""}
            </motion.p>
            <h1 className="mt-2 max-w-xl text-3xl leading-tight font-bold tracking-tight sm:text-4xl">
              Find the right doctor and book in seconds.
            </h1>
            <p className="mt-3 max-w-lg text-[15px] text-primary-100">
              Real-time availability, instant confirmation, free cancellation.
            </p>

            <form onSubmit={search} role="search" className="mt-6 flex max-w-xl gap-2 rounded-2xl bg-white p-1.5 shadow-elevated">
              <label htmlFor="home-search" className="sr-only">
                Search doctors
              </label>
              <div className="relative flex-1">
                <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-ink-subtle" />
                <input
                  id="home-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Doctor name or specialty"
                  maxLength={100}
                  autoComplete="off"
                  className="h-11 w-full rounded-xl bg-transparent pr-3 pl-10 text-[15px] text-ink placeholder:text-ink-subtle focus:outline-none"
                />
              </div>
              <Button type="submit" className="px-4 sm:px-6">
                <span className="hidden sm:inline">Search</span>
                <SearchIcon className="size-5 sm:hidden" />
              </Button>
            </form>

            <div className="-mx-5 mt-5 flex snap-x gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
              {FEATURED_SPECIALTIES.slice(0, 5).map((s) => (
                <Link
                  key={s.value}
                  to={doctorsLink({ specialization: s.value })}
                  className="flex h-9 shrink-0 snap-start items-center gap-1.5 rounded-full bg-white/10 px-3.5 text-[13px] font-semibold text-white ring-1 ring-white/20 backdrop-blur transition-colors hover:bg-white/20"
                >
                  <s.Icon className="size-4" />
                  {s.label}
                </Link>
              ))}
            </div>
          </div>

          <NextAppointmentCard
            loading={upcoming.loading}
            next={upcoming.list[0]}
            moreCount={Math.max(upcoming.list.length - 1, 0)}
          />
        </div>
      </section>

      {/* Specialties */}
      <section>
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.14em] text-primary-600 uppercase">
              Specialties
            </p>
            <h2 className="mt-1 text-xl font-bold text-ink sm:text-2xl">Browse by care area</h2>
          </div>
          <Link to="/patient/doctors" className="text-sm font-semibold text-primary-600 hover:text-primary-700">
            View all
          </Link>
        </div>
        <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {FEATURED_SPECIALTIES.map((s) => (
            <li key={s.value}>
              <Link
                to={doctorsLink({ specialization: s.value })}
                className="group flex h-full items-center gap-3 rounded-2xl bg-white p-4 ring-1 ring-primary-100 transition-all hover:-translate-y-0.5 hover:bg-primary-600 hover:shadow-glow hover:ring-primary-600 sm:p-5"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-600 transition-colors group-hover:bg-white/15 group-hover:text-white">
                  <s.Icon className="size-6" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-ink transition-colors group-hover:text-white">
                    {s.label}
                  </span>
                  <span className="hidden text-xs text-ink-subtle transition-colors group-hover:text-primary-100 sm:block">
                    Find specialists
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Doctors */}
      <section>
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.14em] text-primary-600 uppercase">
              Our doctors
            </p>
            <h2 className="mt-1 text-xl font-bold text-ink sm:text-2xl">Book with a specialist</h2>
          </div>
          <Link
            to="/patient/doctors"
            className="inline-flex items-center gap-1 text-sm font-semibold text-primary-600 hover:text-primary-700"
          >
            See all <ArrowRightIcon className="size-4" />
          </Link>
        </div>
        {doctors.loading ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 3 }, (_, i) => (
              <DoctorCardSkeleton key={i} />
            ))}
          </div>
        ) : doctors.list.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {doctors.list.map((doc) => (
              <DoctorCard key={doc.id} doctor={doc} />
            ))}
          </div>
        ) : (
          <div className="flex items-center gap-3 rounded-2xl bg-white p-5 text-sm text-ink-muted ring-1 ring-slate-900/[0.06]">
            <CalendarIcon className="size-5 text-ink-subtle" />
            Doctors will appear here as soon as they open their calendars.
          </div>
        )}
      </section>
    </div>
  );
}

export default Home;
