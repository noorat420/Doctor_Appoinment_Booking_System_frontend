// Shared appointment-list pieces: calendar date tile + list skeleton.
import { Card, Skeleton } from "./ui";
import { dateParts } from "../lib/time";

export function DateTile({ iso, muted }) {
  const { month, day } = dateParts(iso);
  return (
    <div
      className={`flex size-14 shrink-0 flex-col items-center justify-center rounded-2xl ring-1 ${
        muted
          ? "bg-slate-50 text-ink-muted ring-slate-200"
          : "bg-linear-to-b from-primary-50 to-white text-primary-700 ring-primary-100"
      }`}
    >
      <span className="text-[10px] leading-none font-bold tracking-wider">{month}</span>
      <span className="mt-0.5 text-xl leading-none font-bold">{day}</span>
    </div>
  );
}

export function AppointmentSectionSkeleton({ rows = 3 }) {
  return (
    <Card className="mb-6 overflow-hidden">
      <div className="border-b border-slate-100 px-6 py-5">
        <Skeleton className="h-4 w-44" />
      </div>
      <ul className="divide-y divide-slate-100">
        {Array.from({ length: rows }, (_, i) => (
          <li key={i} className="flex items-center gap-4 px-6 py-4">
            <Skeleton className="size-14 rounded-2xl" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3 w-56" />
            </div>
            <Skeleton className="hidden h-6 w-20 rounded-full sm:block" />
          </li>
        ))}
      </ul>
    </Card>
  );
}

