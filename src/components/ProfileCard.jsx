import { Avatar, Card, Skeleton } from "./ui";

// Cover artwork per portal. Patient = brand blue (matches the Home hero);
// doctor = clinical slate with a fine grid (matches the clinician sign-in panel).
const themes = {
  patient: {
    cover: "bg-linear-to-br from-primary-900 via-primary-700 to-primary-500",
    glowA: "bg-primary-300/40",
    glowB: "bg-sky-300/25",
    pattern: "bg-[radial-gradient(rgb(255_255_255/0.10)_1px,transparent_1px)] bg-size-[16px_16px]",
    avatarFallback: "U",
  },
  doctor: {
    cover: "bg-linear-to-br from-slate-950 via-slate-900 to-primary-800",
    glowA: "bg-primary-500/35",
    glowB: "bg-cyan-400/15",
    pattern:
      "bg-[linear-gradient(rgb(255_255_255/0.06)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.06)_1px,transparent_1px)] bg-size-[22px_22px]",
    avatarFallback: "DR",
  },
};

/**
 * Identity card used by both portals' profile pages.
 *
 *  - `tone`      "patient" | "doctor" (cover artwork)
 *  - `align`     "start" (wide, left-aligned) | "center" (narrow sidebar)
 *  - `title`     display name; `subtitle` one line under it; `role` pill on the cover
 *  - `badges`    extra chips under the name
 *  - `stats`     [{ label, value }] shown as a 3-up strip (skeletons while `statsLoading`)
 *  - `details`   [{ Icon, label, value }] contact rows
 *  - `children`  footer (actions)
 */
export default function ProfileCard({
  tone = "patient",
  align = "start",
  name,
  title,
  subtitle,
  role,
  badges,
  stats = [],
  statsLoading = false,
  details = [],
  loading = false,
  children,
}) {
  const t = themes[tone] || themes.patient;
  const centered = align === "center";

  return (
    <Card className="h-fit overflow-hidden">
      {/* Cover */}
      <div className={`relative h-28 overflow-hidden sm:h-32 ${t.cover}`}>
        <div className={`pointer-events-none absolute -top-16 -right-10 size-48 rounded-full blur-3xl ${t.glowA}`} />
        <div className={`pointer-events-none absolute -bottom-20 -left-8 size-48 rounded-full blur-3xl ${t.glowB}`} />
        <div className={`pointer-events-none absolute inset-0 ${t.pattern}`} />
        {role && (
          <span className="absolute top-4 right-4 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white ring-1 ring-white/25 backdrop-blur-sm">
            <span className="size-1.5 rounded-full bg-emerald-400" />
            {role}
          </span>
        )}
      </div>

      <div className={`px-6 pb-6 ${centered ? "text-center" : ""}`}>
        {/* Avatar overlapping the cover */}
        <div className={`-mt-12 flex ${centered ? "justify-center" : ""}`}>
          <div className="relative">
            <Avatar
              name={name}
              fallback={t.avatarFallback}
              className="size-24 text-3xl shadow-lg ring-[5px]"
            />
            <span
              className="absolute right-1.5 bottom-1.5 size-4 rounded-full bg-emerald-500 ring-[3px] ring-white"
              title="Active account"
            />
          </div>
        </div>

        {/* Identity */}
        {loading ? (
          <div className={`mt-4 space-y-2 ${centered ? "flex flex-col items-center" : ""}`}>
            <Skeleton className="h-6 w-44" />
            <Skeleton className="h-4 w-32" />
          </div>
        ) : (
          <div className="mt-4">
            <h2 className="text-2xl font-bold tracking-tight text-ink">{title}</h2>
            {subtitle && <p className="mt-1 text-sm text-ink-muted">{subtitle}</p>}
            {badges && (
              <div className={`mt-3 flex flex-wrap gap-2 ${centered ? "justify-center" : ""}`}>{badges}</div>
            )}
          </div>
        )}

        {/* Stats strip */}
        {stats.length > 0 && (
          <dl
            className="mt-6 grid divide-x divide-slate-200/70 rounded-2xl bg-slate-50 ring-1 ring-slate-900/[0.04]"
            style={{ gridTemplateColumns: `repeat(${stats.length}, minmax(0, 1fr))` }}
          >
            {stats.map((s) => (
              // dt before dd in the DOM; flex-col-reverse puts the number on top.
              <div key={s.label} className="flex flex-col-reverse items-center px-2 py-3.5 text-center">
                <dt className="mt-0.5 text-[11px] font-medium tracking-wide text-ink-muted uppercase">{s.label}</dt>
                <dd className="text-xl font-bold text-ink tabular-nums">
                  {statsLoading ? <Skeleton className="mx-auto h-6 w-8" /> : s.value}
                </dd>
              </div>
            ))}
          </dl>
        )}

        {/* Contact rows */}
        {details.length > 0 && (
          <ul className="mt-5 space-y-3 text-left">
            {details.map((d) => (
              <li key={d.label} className="flex items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
                  <d.Icon className="size-[18px]" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium tracking-wide text-ink-subtle uppercase">{d.label}</p>
                  {loading ? (
                    <Skeleton className="mt-1 h-4 w-40" />
                  ) : (
                    <p className="truncate text-sm font-semibold text-ink">{d.value || "—"}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}

        {children && <div className="mt-6 border-t border-slate-100 pt-5">{children}</div>}
      </div>
    </Card>
  );
}
