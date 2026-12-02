import { Link } from "react-router-dom";
import { Avatar, Badge, Card, Skeleton } from "../ui";
import { ArrowRightIcon } from "../icons";

/** Card in the doctors grid. The whole card links to the doctor's booking page. */
export function DoctorCard({ doctor }) {
  return (
    <Link
      to={`/patient/doctors/${doctor.id}`}
      // Passed along so the detail page can render the header instantly.
      state={{ doctor }}
      className="group block rounded-card focus-visible:ring-4 focus-visible:ring-primary-500/30 focus-visible:outline-none"
    >
      <Card interactive className="flex h-full flex-col p-5 sm:p-6">
        <div className="flex items-start gap-4">
          <Avatar name={doctor.name} fallback="D" className="size-14 text-lg" />
          <div className="min-w-0 flex-1 pt-0.5">
            <h3 className="truncate text-[17px] font-semibold text-ink">Dr. {doctor.name}</h3>
            <p className="mt-0.5 truncate text-sm text-ink-muted">
              {doctor.specialization || "General Practitioner"}
            </p>
            {doctor.designation && (
              <Badge tone="info" dot={false} className="mt-2.5">
                {doctor.designation}
              </Badge>
            )}
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
          <span className="flex items-center gap-1.5 text-xs font-medium text-success">
            <span className="size-1.5 rounded-full bg-success" />
            Online booking
          </span>
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-600">
            Book visit
            <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </Card>
    </Link>
  );
}

export function DoctorCardSkeleton() {
  return (
    <Card className="p-5 sm:p-6">
      <div className="flex items-start gap-4">
        <Skeleton className="size-14 rounded-full" />
        <div className="flex-1 space-y-2 pt-1">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
          <Skeleton className="mt-3 h-5 w-14 rounded-full" />
        </div>
      </div>
      <div className="mt-5 flex justify-between border-t border-slate-100 pt-4">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-3 w-20" />
      </div>
    </Card>
  );
}
