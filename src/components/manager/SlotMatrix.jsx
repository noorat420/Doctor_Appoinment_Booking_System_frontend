import { Spinner } from "../ui";
import { clinicToday, dateParts, formatTime, isPastSlot, WEEKDAYS, weekDates } from "../../lib/time";

// Status → cell style. Booked = blue (read-only), available = green, blocked = grey hatched.
const CELL = {
  available:
    "bg-emerald-50 text-emerald-700 ring-emerald-200 hover:bg-emerald-100 hover:ring-emerald-300",
  blocked:
    "bg-slate-100 text-slate-500 ring-slate-200 hover:bg-slate-200/70 " +
    "bg-[repeating-linear-gradient(135deg,transparent_0_6px,rgb(148_163_184/0.18)_6px_8px)]",
  booked: "bg-linear-to-b from-primary-500 to-primary-600 text-white ring-primary-600",
};

const LABEL = { available: "Open", blocked: "Blocked", booked: "Booked" };

const GRID = "grid grid-cols-[4.25rem_repeat(7,minmax(6.75rem,1fr))]";

export function MatrixLegend() {
  const items = [
    ["available", "Open — click to block"],
    ["blocked", "Blocked — click to reopen"],
    ["booked", "Booked — cancel from Appointments"],
  ];
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-ink-muted">
      {items.map(([status, text]) => (
        <li key={status} className="flex items-center gap-2">
          <span className={`size-3.5 rounded-[5px] ring-1 ${CELL[status]}`} />
          {text}
        </li>
      ))}
      <li className="flex items-center gap-2">
        <span className="size-3.5 rounded-[5px] bg-white ring-1 ring-slate-200 opacity-50" />
        Past (read-only)
      </li>
    </ul>
  );
}

function Cell({ slot, pending, onToggle }) {
  if (!slot) {
    return <div className="flex h-11 items-center justify-center text-slate-300">·</div>;
  }

  const past = isPastSlot(slot.date, slot.start_time);
  const name = slot.patient_name;
  const label =
    slot.status === "booked"
      ? `${formatTime(slot.start_time)} booked${name ? ` by ${name}` : ""}`
      : `${formatTime(slot.start_time)} ${LABEL[slot.status].toLowerCase()}${past ? " (past)" : ""}`;

  const base = `flex h-11 w-full items-center justify-center gap-1 rounded-lg px-1.5 text-xs font-semibold ring-1 transition-colors ${CELL[slot.status] || CELL.blocked}`;

  if (slot.status === "booked" || past) {
    return (
      <div title={label} aria-label={label} className={`${base} cursor-default ${past ? "opacity-45" : ""}`}>
        <span className="truncate">{slot.status === "booked" ? name?.split(" ")[0] || "Booked" : LABEL[slot.status]}</span>
      </div>
    );
  }

  return (
    <button
      type="button"
      title={`${label} — click to ${slot.status === "available" ? "block" : "reopen"}`}
      aria-label={`${label}. Click to ${slot.status === "available" ? "block" : "reopen"}.`}
      aria-pressed={slot.status === "blocked"}
      disabled={pending}
      onClick={() => onToggle(slot)}
      className={`${base} disabled:cursor-wait`}
    >
      {pending ? <Spinner className="size-3.5" /> : LABEL[slot.status]}
    </button>
  );
}

/**
 * Time × 7-day grid for one week. Rows = every start time used that week.
 * `pending` = Set of slot ids being saved; `onToggle(slot)`; `onBlockDay(date)`.
 */
function SlotMatrix({ weekStart, slots, pending, onToggle, onBlockDay }) {
  const days = weekDates(weekStart);
  const today = clinicToday();
  const byKey = new Map(slots.map((s) => [`${s.date}|${s.start_time}`, s]));
  const times = [...new Set(slots.map((s) => s.start_time))].sort();

  const dayStats = (iso) => {
    const list = slots.filter((s) => s.date === iso);
    return {
      open: list.filter((s) => s.status === "available").length,
      booked: list.filter((s) => s.status === "booked").length,
      canBlock: list.some((s) => s.status === "available" && !isPastSlot(s.date, s.start_time)),
    };
  };

  return (
    <div className="overflow-x-auto overscroll-x-contain">
      <div role="grid" aria-label="Weekly availability" className="min-w-max">
        {/* Header row */}
        <div role="row" className={`${GRID} sticky top-0 z-20 gap-1.5 border-b border-slate-100 bg-white pb-3`}>
          <div className="sticky left-0 z-10 bg-white" />
          {days.map((iso, i) => {
            const { day } = dateParts(iso);
            const stats = dayStats(iso);
            const isToday = iso === today;
            const past = iso < today;
            return (
              <div key={iso} role="columnheader" className={`flex flex-col items-center gap-1.5 ${past ? "opacity-50" : ""}`}>
                <div
                  className={`flex w-full flex-col items-center rounded-xl py-1.5 ${
                    isToday ? "bg-primary-50 ring-1 ring-primary-200" : ""
                  }`}
                >
                  <span className={`text-[11px] font-semibold ${isToday ? "text-primary-600" : "text-ink-subtle"}`}>
                    {isToday ? "Today" : WEEKDAYS[i].short}
                  </span>
                  <span className={`text-lg leading-tight font-bold ${isToday ? "text-primary-700" : "text-ink"}`}>
                    {day}
                  </span>
                  <span className="text-[10px] text-ink-subtle">
                    {stats.open} open · {stats.booked} booked
                  </span>
                </div>
                <button
                  type="button"
                  disabled={!stats.canBlock}
                  onClick={() => onBlockDay(iso)}
                  className="rounded-md px-2 py-0.5 text-[11px] font-semibold text-ink-muted transition-colors hover:bg-danger-soft hover:text-danger disabled:invisible"
                >
                  Block day
                </button>
              </div>
            );
          })}
        </div>

        {/* Time rows */}
        <div className="space-y-1.5 pt-3">
          {times.map((time) => (
            <div key={time} role="row" className={`${GRID} gap-1.5`}>
              <div
                role="rowheader"
                className="sticky left-0 z-10 flex h-11 items-center bg-white pr-2 text-xs font-semibold text-ink-muted tabular-nums"
              >
                {formatTime(time)}
              </div>
              {days.map((iso) => {
                const slot = byKey.get(`${iso}|${time}`);
                return (
                  <div key={iso} role="gridcell">
                    <Cell slot={slot} pending={slot ? pending.has(slot.slot_id) : false} onToggle={onToggle} />
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default SlotMatrix;
