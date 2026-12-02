import { CalendarIcon, HeartIcon, MailIcon, ShieldIcon } from "./icons";
import { PageTransition } from "./ui/PageTransition";

// Default (patient) look & copy. The doctor screens pass their own `theme`
// (pages/doctor/doctorAuthTheme.js) so clinician copy stays in the doctor chunk.
const patientTheme = {
    panel: "bg-linear-to-br from-primary-800 via-primary-700 to-primary-500",
    glowA: "bg-primary-300/30",
    glowB: "bg-primary-950/40",
    pattern:
      "bg-[radial-gradient(rgb(255_255_255/0.08)_1px,transparent_1px)] bg-size-[22px_22px]",
    canvas: "",
    logo: "bg-linear-to-br from-primary-400 to-primary-700 shadow-glow",
    tag: null,
    headline: "Compassionate care, on your schedule.",
    lead: "Find the right doctor, pick a time that works, and manage every appointment in one place.",
    features: [
      { Icon: CalendarIcon, title: "Book in seconds", text: "See real-time availability and reserve a slot instantly." },
      { Icon: MailIcon, title: "Instant confirmations", text: "Every booking and cancellation lands in your inbox." },
      { Icon: ShieldIcon, title: "Private & secure", text: "Your account and appointments stay protected." },
    ],
};

function Brand({ theme: v, light = false }) {
  return (
    <div className="flex items-center gap-2.5">
      <div
        className={`flex size-10 items-center justify-center rounded-xl text-white ${
          light ? "bg-white/10 ring-1 ring-white/20 backdrop-blur" : v.logo
        }`}
      >
        <HeartIcon className="size-5" />
      </div>
      <span className={`text-lg font-bold tracking-tight ${light ? "text-white" : "text-ink"}`}>
        DocAppointment
      </span>
      {v.tag && (
        <span
          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide ${
            light ? "bg-white/10 text-white/80 ring-1 ring-white/15" : "bg-slate-900 text-white"
          }`}
        >
          {v.tag}
        </span>
      )}
    </div>
  );
}

// Split-screen auth layout: brand panel (lg+) + form. `theme` defaults to the patient look.
function AuthShell({ theme: v = patientTheme, title, subtitle, children, footer }) {
  return (
    <div className={`flex min-h-screen ${v.canvas}`}>
      {/* Brand panel */}
      <aside
        className={`relative hidden w-[46%] max-w-2xl flex-col justify-between overflow-hidden p-12 text-white lg:flex ${v.panel}`}
      >
        <div className={`pointer-events-none absolute -top-32 -right-24 size-96 rounded-full blur-3xl ${v.glowA}`} />
        <div className={`pointer-events-none absolute -bottom-40 -left-20 size-[28rem] rounded-full blur-3xl ${v.glowB}`} />
        <div
          className={`pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_75%)] ${v.pattern}`}
        />

        <div className="relative">
          <Brand theme={v} light />
        </div>

        <div className="relative">
          <h2 className="max-w-md text-4xl leading-[1.15] font-bold xl:text-5xl">{v.headline}</h2>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/70">{v.lead}</p>

          <ul className="mt-10 space-y-3">
            {v.features.map((f) => (
              <li
                key={f.title}
                className="flex items-start gap-4 rounded-2xl bg-white/[0.07] p-4 ring-1 ring-white/10 backdrop-blur-md"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/10">
                  <f.Icon className="size-5" />
                </span>
                <div>
                  <p className="font-semibold">{f.title}</p>
                  <p className="text-sm text-white/65">{f.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-sm text-white/45">© {new Date().getFullYear()} DocAppointment</p>
      </aside>

      {/* Form side */}
      <main className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8">
        <PageTransition className="w-full max-w-[420px]">
          <div className="mb-10 lg:hidden">
            <Brand theme={v} />
          </div>

          <div className="mb-8">
            <h1 className="text-[28px] font-bold text-ink">{title}</h1>
            {subtitle && <p className="mt-2 text-[15px] text-ink-muted">{subtitle}</p>}
          </div>

          {children}

          {footer && <div className="mt-8 text-center text-sm text-ink-muted">{footer}</div>}
        </PageTransition>
      </main>
    </div>
  );
}

export default AuthShell;
