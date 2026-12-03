import { AnimatedOutlet } from "../../app/AnimatedOutlet";
import { Avatar } from "../../components/ui";
import { HeartIcon, LogoutIcon } from "../../components/icons";
import { useCurrentUser } from "../../hooks/useCurrentUser";

// Doctor shell: a single slim top bar. No navigation — there is only one screen.
function DoctorLayout() {
  const { user, signOut } = useCurrentUser();

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-30 bg-slate-950">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-lg bg-white/10 text-white ring-1 ring-white/15">
              <HeartIcon className="size-4" />
            </span>
            <p className="text-sm font-bold tracking-tight text-white">
              DocAppointment <span className="font-medium text-slate-400">· Clinician</span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Avatar name={user.name || user.email} fallback="DR" className="size-8 text-[11px] ring-2 ring-slate-800" />
            <span className="hidden max-w-[12rem] truncate text-sm font-medium text-slate-200 sm:block">
              {user.name ? `Dr. ${user.name}` : ""}
            </span>
            <button
              type="button"
              onClick={signOut}
              aria-label="Log out"
              title="Log out"
              className="ml-1 rounded-lg p-2 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
            >
              <LogoutIcon className="size-[18px]" />
            </button>
          </div>
        </div>
      </header>

      <main className="px-4 py-8 sm:px-6 sm:py-10">
        <AnimatedOutlet className="mx-auto max-w-3xl" />
      </main>
    </div>
  );
}

export default DoctorLayout;
