import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { AnimatedOutlet } from "../../app/AnimatedOutlet";
import { Avatar } from "../../components/ui";
import {
  BoltIcon,
  CalendarIcon,
  CloseIcon,
  HeartIcon,
  HomeIcon,
  LogoutIcon,
  MenuIcon,
  UserIcon,
  UsersIcon,
} from "../../components/icons";
import { useCurrentUser } from "../../hooks/useCurrentUser";

const doctorNav = [
  { to: "/doctor/agenda", label: "Agenda", Icon: HomeIcon },
  { to: "/doctor/appointments", label: "Appointments", Icon: UsersIcon },
  { to: "/doctor/availability", label: "Availability", Icon: CalendarIcon },
  { to: "/doctor/bulk-slots", label: "Bulk slots", Icon: BoltIcon },
  { to: "/doctor/profile", label: "Profile", Icon: UserIcon },
];

function Brand() {
  return (
    <div className="flex items-center gap-2.5">
      <span className="flex size-9 items-center justify-center rounded-xl bg-white/10 text-white ring-1 ring-white/15">
        <HeartIcon className="size-5" />
      </span>
      <div className="leading-tight">
        <p className="text-[15px] font-bold tracking-tight text-white">DocAppointment</p>
        <p className="text-[11px] font-medium text-slate-400">Clinician portal</p>
      </div>
    </div>
  );
}

function SidebarContent({ user, onSignOut }) {
  return (
    <>
      <div className="px-2 pb-8">
        <Brand />
      </div>

      <nav aria-label="Main" className="flex-1">
        <p className="mb-2 px-3 text-[11px] font-semibold tracking-[0.14em] text-slate-500 uppercase">
          Workspace
        </p>
        <ul className="space-y-0.5">
          {doctorNav.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                className={({ isActive }) =>
                  `relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive ? "text-white" : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span
                        layoutId="doctor-nav-active"
                        className="absolute inset-0 rounded-lg bg-white/10 ring-1 ring-white/10"
                        transition={{ type: "spring", stiffness: 500, damping: 40 }}
                      />
                    )}
                    <item.Icon
                      className={`relative size-[18px] ${isActive ? "text-primary-300" : ""}`}
                    />
                    <span className="relative">{item.label}</span>
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-auto flex items-center gap-3 rounded-xl bg-white/5 p-3 ring-1 ring-white/10">
        <Avatar name={user.name || user.email} fallback="DR" className="size-9 text-xs" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-white">
            {user.name ? `Dr. ${user.name}` : "Loading..."}
          </p>
          <p className="truncate text-xs text-slate-400">{user.email}</p>
        </div>
        <button
          type="button"
          onClick={onSignOut}
          aria-label="Log out"
          title="Log out"
          className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
        >
          <LogoutIcon className="size-[18px]" />
        </button>
      </div>
    </>
  );
}

// Doctor app shell: dark clinical sidebar (desktop) / top bar + drawer (mobile).
function DoctorLayout() {
  const { user, signOut } = useCurrentUser();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Close the drawer on navigation (adjust state during render, not in an effect).
  const [lastPath, setLastPath] = useState(location.pathname);
  if (lastPath !== location.pathname) {
    setLastPath(location.pathname);
    setDrawerOpen(false);
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Mobile top bar */}
      <header className="fixed inset-x-0 top-0 z-30 flex h-14 items-center justify-between bg-slate-950 px-4 lg:hidden">
        <button
          type="button"
          aria-label="Open menu"
          onClick={() => setDrawerOpen(true)}
          className="rounded-lg p-2 text-slate-300 hover:bg-white/10"
        >
          <MenuIcon className="size-6" />
        </button>
        <Brand />
        <Avatar name={user.name || user.email} fallback="DR" className="size-8 text-[11px]" />
      </header>

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col bg-slate-950 p-4 lg:flex">
        <SidebarContent user={user} onSignOut={signOut} />
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
            />
            <motion.aside
              className="fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-slate-950 p-4 lg:hidden"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 380, damping: 38 }}
            >
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setDrawerOpen(false)}
                className="absolute top-4 right-3 rounded-lg p-2 text-slate-400 hover:bg-white/10"
              >
                <CloseIcon className="size-5" />
              </button>
              <SidebarContent user={user} onSignOut={signOut} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <main className="px-4 pt-20 pb-12 sm:px-6 lg:ml-64 lg:px-10 lg:pt-10">
        <AnimatedOutlet className="mx-auto max-w-6xl" />
      </main>
    </div>
  );
}

export default DoctorLayout;
