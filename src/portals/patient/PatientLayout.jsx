import { Link, NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import { AnimatedOutlet } from "../../app/AnimatedOutlet";
import { Avatar } from "../../components/ui";
import { HeartIcon, LogoutIcon } from "../../components/icons";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import BottomNav from "./BottomNav";
import { patientNav } from "./nav";

function Brand() {
  return (
    <Link to="/patient/home" className="flex items-center gap-2.5">
      <span className="flex size-9 items-center justify-center rounded-xl bg-linear-to-br from-primary-400 to-primary-700 text-white shadow-glow">
        <HeartIcon className="size-5" />
      </span>
      <span className="text-[17px] font-bold tracking-tight text-ink">
        Doc<span className="text-primary-600">Appointment</span>
      </span>
    </Link>
  );
}

// Patient app shell: friendly top nav (desktop) + bottom tab bar (mobile).
function PatientLayout() {
  const { user, signOut } = useCurrentUser();

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-slate-900/[0.06] bg-white/75 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          <Brand />

          {/* Desktop nav */}
          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex items-center gap-1 rounded-full bg-slate-100/80 p-1">
              {patientNav.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    className={({ isActive }) =>
                      `relative flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                        isActive ? "text-ink" : "text-ink-muted hover:text-ink"
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && (
                          <motion.span
                            layoutId="patient-nav-active"
                            className="absolute inset-0 rounded-full bg-white shadow-sm ring-1 ring-slate-900/[0.06]"
                            transition={{ type: "spring", stiffness: 500, damping: 40 }}
                          />
                        )}
                        <item.Icon className="relative size-4" />
                        <span className="relative">{item.label}</span>
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          {/* Account */}
          <div className="flex items-center gap-2">
            <Link
              to="/patient/profile"
              className="flex items-center gap-2.5 rounded-full p-1 pr-1 transition-colors hover:bg-slate-100 md:pr-3"
            >
              <Avatar name={user.name || user.email} className="size-9 text-xs" />
              <span className="hidden max-w-[10rem] truncate text-sm font-semibold text-ink md:block">
                {user.name || "My account"}
              </span>
            </Link>
            <button
              type="button"
              onClick={signOut}
              aria-label="Log out"
              title="Log out"
              className="hidden rounded-full p-2 text-ink-subtle transition-colors hover:bg-danger-soft hover:text-danger md:block"
            >
              <LogoutIcon className="size-5" />
            </button>
          </div>
        </div>
      </header>

      {/* pb-28 on mobile keeps content clear of the bottom nav */}
      <main className="mx-auto max-w-6xl px-4 pt-8 pb-28 sm:px-6 md:pb-16 lg:px-8 lg:pt-10">
        <AnimatedOutlet />
      </main>

      <BottomNav />
    </div>
  );
}

export default PatientLayout;
