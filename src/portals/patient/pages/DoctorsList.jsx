import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { getDoctors } from "../../../services/patientService";
import { useToast } from "../../../components/ui/toast-context";
import { Button, Card, EmptyState, Input, PageHeader, Skeleton } from "../../../components/ui";
import { DoctorCard, DoctorCardSkeleton } from "../../../components/patient/DoctorCard";
import SpecialtyFilter from "../../../components/patient/SpecialtyFilter";
import { ArrowPathIcon, CloseIcon, SearchIcon, UsersIcon } from "../../../components/icons";

const PAGE_SIZE = 9;
const SEARCH_DEBOUNCE_MS = 350;

// Filters live in the URL (?q=&specialization=) so Home's search/chips can
// deep-link here and the back button restores the previous search.
function DoctorsList() {
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const q = params.get("q") || "";
  const specialization = params.get("specialization") || "";

  // `key` = the filters these results belong to; a mismatch means "loading".
  const filterKey = `${q}\n${specialization}`;
  const [result, setResult] = useState({
    key: null,
    doctors: [],
    page: 0,
    totalPages: 1,
    total: 0,
    error: false,
  });
  const [loadingMore, setLoadingMore] = useState(false);
  const requestId = useRef(0);

  // Search box text; pushed to the URL after a short pause.
  const [query, setQuery] = useState(q);
  const [lastQ, setLastQ] = useState(q);
  if (lastQ !== q) {
    // URL changed from outside (back button, chip link) → follow it.
    setLastQ(q);
    setQuery(q);
  }

  const updateParams = useCallback(
    (changes) =>
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          for (const [key, value] of Object.entries(changes)) {
            if (value) next.set(key, value);
            else next.delete(key);
          }
          return next;
        },
        { replace: true }
      ),
    [setParams]
  );

  useEffect(() => {
    if (query.trim() === q) return;
    const timer = setTimeout(() => updateParams({ q: query.trim() }), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [query, q, updateParams]);

  // Every request takes a ticket; responses from superseded requests are dropped.
  const fetchPage = useCallback(
    (page) => {
      const id = ++requestId.current;
      return getDoctors({ page, limit: PAGE_SIZE, specialization, q }).then(
        (res) => {
          if (id !== requestId.current) return;
          setResult((prev) => ({
            key: filterKey,
            doctors: page === 1 ? res.data : [...prev.doctors, ...res.data],
            page: res.page,
            totalPages: res.totalPages,
            total: res.total,
            error: false,
          }));
        },
        (err) => {
          if (id !== requestId.current) return;
          setResult((prev) => ({
            ...prev,
            key: filterKey,
            doctors: page === 1 ? [] : prev.doctors,
            error: true,
          }));
          toast.error(err.message, { title: "Couldn't load doctors" });
        }
      );
    },
    [q, specialization, filterKey, toast]
  );

  useEffect(() => {
    fetchPage(1);
  }, [fetchPage]);

  const loadMore = async () => {
    setLoadingMore(true);
    await fetchPage(result.page + 1);
    setLoadingMore(false);
  };

  const retry = () => {
    setResult((prev) => ({ ...prev, key: null }));
    fetchPage(1);
  };

  const hasFilters = Boolean(q || specialization);
  const clearFilters = () => {
    setQuery("");
    updateParams({ q: "", specialization: "" });
  };

  const { doctors, page, totalPages, total, error } = result;
  const loading = result.key !== filterKey;

  return (
    <div>
      <PageHeader
        eyebrow="Find care"
        title="Find your doctor"
        subtitle="Search by name or specialty and book a time that suits you."
      />

      <Card className="mb-8 p-4 sm:p-5">
        <form role="search" onSubmit={(e) => e.preventDefault()} className="relative">
          <label htmlFor="doctor-search" className="sr-only">
            Search doctors
          </label>
          <Input
            id="doctor-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search doctors or specialties"
            icon={<SearchIcon className="size-5" />}
            maxLength={100}
            autoComplete="off"
            className="h-12 pr-11 text-[15px] [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                setQuery("");
                updateParams({ q: "" });
              }}
              className="absolute top-1/2 right-2 -translate-y-1/2 rounded-lg p-2 text-ink-subtle hover:bg-slate-100 hover:text-ink"
            >
              <CloseIcon className="size-4" />
            </button>
          )}
        </form>
        <SpecialtyFilter
          value={specialization}
          onChange={(value) => updateParams({ specialization: value })}
          className="mt-4"
        />
      </Card>

      {/* Result summary */}
      <div className="mb-4 flex min-h-6 items-center justify-between gap-4">
        {loading ? (
          <Skeleton className="h-4 w-40" />
        ) : !error ? (
          <p className="text-sm text-ink-muted" aria-live="polite">
            <span className="font-semibold text-ink">{total}</span>{" "}
            {total === 1 ? "doctor" : "doctors"}
            {specialization && <> in {specialization}</>}
            {q && <> matching “{q}”</>}
          </p>
        ) : (
          <span />
        )}
        {hasFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="text-sm font-semibold text-primary-600 hover:text-primary-700"
          >
            Clear filters
          </button>
        )}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <DoctorCardSkeleton key={i} />
          ))}
        </div>
      ) : error && doctors.length === 0 ? (
        <Card>
          <EmptyState
            icon={<ArrowPathIcon className="size-7" />}
            title="Something went wrong"
            action={
              <Button variant="secondary" onClick={retry}>
                Try again
              </Button>
            }
          >
            We couldn&apos;t load the doctor list. Check your connection and try again.
          </EmptyState>
        </Card>
      ) : doctors.length === 0 ? (
        <Card>
          <EmptyState
            icon={<UsersIcon className="size-7" />}
            title={hasFilters ? "No doctors match" : "No doctors available yet"}
            action={
              hasFilters && (
                <Button variant="secondary" onClick={clearFilters}>
                  Clear filters
                </Button>
              )
            }
          >
            {hasFilters
              ? "Try a different name or pick another specialty."
              : "Please check back later — new doctors are added regularly."}
          </EmptyState>
        </Card>
      ) : (
        <>
          <ul className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            <AnimatePresence initial={false}>
              {doctors.map((doc, i) => (
                <motion.li
                  key={doc.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: Math.min(i % PAGE_SIZE, 8) * 0.03 }}
                >
                  <DoctorCard doctor={doc} />
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>

          {page < totalPages && (
            <div className="mt-10 flex flex-col items-center gap-2">
              <Button variant="secondary" loading={loadingMore} onClick={loadMore}>
                {loadingMore ? "Loading..." : "Load more doctors"}
              </Button>
              <p className="text-xs text-ink-subtle">
                Showing {doctors.length} of {total}
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default DoctorsList;
