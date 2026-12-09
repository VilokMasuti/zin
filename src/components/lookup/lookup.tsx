"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { MotionConfig } from "motion/react";
import { SearchIcon, SlidersHorizontalIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Header } from "@/components/lookup/header";
import { FilterList } from "@/components/lookup/filters";
import { ResultsSkeleton, ResultsTable } from "@/components/lookup/results";
import { searchPeople, unlockPerson } from "@/lib/api";
import { readFilters, toQueryString, toSearchBody, type Filters } from "@/lib/filters";
import type { PublicPerson, SearchResponse } from "@/types/api";

export function Lookup() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();
  const filters = readFilters(searchParams);

  const [results, setResults] = useState<SearchResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<number | null>(null);
  const [retry, setRetry] = useState(0);

  const [credits, setCredits] = useState<number | null>(null);
  const [unlocking, setUnlocking] = useState("");
  const [message, setMessage] = useState("");

  const [searchText, setSearchText] = useState(filters.q);
  const [showFilters, setShowFilters] = useState(false);
  const searchTimer = useRef(0);

  // search again whenever the url changes
  useEffect(() => {
    // used to cancel the old request if filters change before it finishes
    const controller = new AbortController();

    async function loadPeople() {
      setLoading(true);
      try {
        const body = toSearchBody(readFilters(new URLSearchParams(queryString)));
        const res = await searchPeople(body, controller.signal);

        if (res.status === 200) {
          setResults(res.data);
          setCredits(res.data.credits_left);
          setError(null);
        } else {
          setError(res.status);
        }
        setLoading(false);
      } catch {
        if (controller.signal.aborted) return; // we cancelled it, ignore
        setError(0);
        setLoading(false);
      }
    }

    loadPeople();
    return () => controller.abort();
  }, [queryString, retry]);

  // replace instead of push, so back button doesn't go through every click
  function updateFilters(newFilters: Filters) {
    // if a search is still waiting, cancel it and use what's in the box now
    window.clearTimeout(searchTimer.current);
    newFilters.q = searchText;
    newFilters.page = 1;
    router.replace(pathname + "?" + toQueryString(newFilters), { scroll: false });
  }

  function goToPage(page: number) {
    router.push(pathname + "?" + toQueryString({ ...filters, page }));
  }

  function clearAll() {
    window.clearTimeout(searchTimer.current);
    router.replace(pathname, { scroll: false });
    setSearchText("");
    setShowFilters(false);
  }

  // wait 300ms after typing stops
  function handleSearch(text: string) {
    setSearchText(text);
    window.clearTimeout(searchTimer.current);
    // don't use updateFilters here, its searchText is from before this keystroke
    searchTimer.current = window.setTimeout(() => {
      const newFilters = { ...filters, q: text, page: 1 };
      router.replace(pathname + "?" + toQueryString(newFilters), { scroll: false });
    }, 300);
  }

  async function handleUnlock(person: PublicPerson, field: "email" | "phone") {
    if (unlocking) return;
    setUnlocking(person.id + ":" + field);
    setMessage("");

    try {
      const res = await unlockPerson(person.id, field);

      if (res.status === 200) {
        updatePerson(res.data.person);
        setCredits(res.data.credits_left);
      } else if (res.status === 422) {
        if (field === "email") updatePerson({ ...person, email: null, emailUnlocked: true });
        else updatePerson({ ...person, phone: null, phoneUnlocked: true });
        setMessage("No " + field + " found for " + person.fullName + ". You weren't charged.");
      } else if (res.status === 403) {
        setCredits(0);
      } else {
        setMessage("Couldn't unlock that. Try again.");
      }
    } catch {
      setMessage("Couldn't reach the server. Try again.");
    }

    setUnlocking("");
  }

  function updatePerson(updated: PublicPerson) {
    if (!results) return;
    const data = results.data.map((p) => (p.id === updated.id ? updated : p));
    setResults({ ...results, data });
  }

  const filterCount =
    filters.industry.length +
    filters.country.length +
    filters.department.length +
    filters.seniority.length +
    (filters.size ? 1 : 0);

  return (
    <MotionConfig reducedMotion="user">
      <Header credits={credits} />

      <div className="lg:grid lg:min-h-[calc(100vh-3.5rem)] lg:grid-cols-[256px_1fr]">
        <aside className="hidden border-r border-border bg-sidebar px-5 py-5 lg:block">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-semibold">Filters</h2>
            {(filterCount > 0 || filters.q) && (
              <button onClick={clearAll} className="text-sm text-muted-foreground hover:text-foreground">
                Clear all
              </button>
            )}
          </div>
          <FilterList filters={filters} onChange={updateFilters} />
        </aside>

        <main className="min-w-0 bg-card">
          <div className="flex flex-col gap-4 border-b border-border px-4 py-5 lg:px-6">
            <div className="flex items-center justify-between gap-3">
              <h1 className="text-xl font-semibold">People</h1>
              <p className="text-sm text-muted-foreground" aria-live="polite">
                {getSummary(results, loading, error)}
              </p>
            </div>

            <div className="flex gap-2">
              <div className="relative flex-1">
                <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="search"
                  aria-label="Search people"
                  placeholder="Search people"
                  value={searchText}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="h-10 pl-9"
                />
              </div>

              {/* on mobile the filters open in a side panel */}
              <Sheet open={showFilters} onOpenChange={setShowFilters}>
                <SheetTrigger render={<Button variant="outline" className="h-10 lg:hidden" />}>
                  <SlidersHorizontalIcon />
                  Filters {filterCount > 0 && "(" + filterCount + ")"}
                </SheetTrigger>
                <SheetContent side="left" className="w-[88vw] max-w-sm gap-0">
                  <SheetHeader className="border-b border-border">
                    <SheetTitle>Filters</SheetTitle>
                  </SheetHeader>
                  <div className="flex-1 overflow-y-auto p-4">
                    <FilterList filters={filters} onChange={updateFilters} />
                  </div>
                  <SheetFooter className="flex-row border-t border-border">
                    <Button variant="outline" className="h-10 flex-1" onClick={clearAll}>
                      Clear all
                    </Button>
                    <Button className="h-10 flex-1" onClick={() => setShowFilters(false)}>
                      Show results
                    </Button>
                  </SheetFooter>
                </SheetContent>
              </Sheet>
            </div>
          </div>

          {credits === 0 && <Notice text="You've used all your credits. You can still search, but you can't unlock more contacts." />}
          {message && credits !== 0 && <Notice text={message} />}

          {error !== null && !loading ? (
            <ErrorMessage status={error} onRetry={() => setRetry(retry + 1)} onClear={clearAll} />
          ) : results === null ? (
            <ResultsSkeleton />
          ) : results.total === 0 ? (
            <EmptyMessage onClear={clearAll} />
          ) : (
            <div className={loading ? "opacity-50" : ""}>
              <ResultsTable people={results.data} unlocking={unlocking} noCredits={credits === 0} onUnlock={handleUnlock} />
              <Pagination results={results} disabled={loading} onPageChange={goToPage} />
            </div>
          )}

          <p className="px-4 py-6 text-xs text-muted-foreground lg:px-6">
            All people and companies here are fake. Search &quot;__fail&quot; to see the error screen.
          </p>
        </main>
      </div>
    </MotionConfig>
  );
}

function getSummary(results: SearchResponse | null, loading: boolean, error: number | null) {
  if (error !== null && !loading) return "";
  if (!results) return "Loading…";
  if (results.total === 0) return "No results";

  const from = (results.page - 1) * results.count + 1;
  const to = Math.min(results.page * results.count, results.total);
  return from + "–" + to + " of " + results.total;
}

type PaginationProps = {
  results: SearchResponse;
  disabled: boolean;
  onPageChange: (page: number) => void;
};

function Pagination({ results, disabled, onPageChange }: PaginationProps) {
  const totalPages = Math.ceil(results.total / results.count);

  return (
    <nav className="flex items-center justify-between gap-3 px-4 py-4 lg:px-6">
      <Button variant="outline" disabled={disabled || results.page <= 1} onClick={() => onPageChange(results.page - 1)}>
        Previous
      </Button>
      <span className="text-sm text-muted-foreground">
        Page {results.page} of {totalPages}
      </span>
      <Button variant="outline" disabled={disabled || results.page >= totalPages} onClick={() => onPageChange(results.page + 1)}>
        Next
      </Button>
    </nav>
  );
}

function Notice({ text }: { text: string }) {
  return (
    <p role="status" className="border-b border-border bg-muted px-4 py-3 text-sm lg:px-6">
      {text}
    </p>
  );
}

function EmptyMessage({ onClear }: { onClear: () => void }) {
  return (
    <div className="flex flex-col items-center gap-2 px-4 py-20 text-center">
      <p className="font-medium">No people match these filters</p>
      <p className="text-sm text-muted-foreground">Try removing a filter or searching something else.</p>
      <Button variant="outline" className="mt-2" onClick={onClear}>
        Clear all filters
      </Button>
    </div>
  );
}

type ErrorProps = {
  status: number;
  onRetry: () => void;
  onClear: () => void;
};

function ErrorMessage({ status, onRetry, onClear }: ErrorProps) {
  if (status === 400) {
    return (
      <div role="alert" className="flex flex-col items-center gap-2 px-4 py-20 text-center">
        <p className="font-medium">Something&apos;s wrong with this search.</p>
        <Button variant="outline" className="mt-2" onClick={onClear}>
          Clear filters
        </Button>
      </div>
    );
  }

  return (
    <div role="alert" className="flex flex-col items-center gap-2 px-4 py-20 text-center">
      <p className="font-medium">Something went wrong.</p>
      <p className="text-sm text-muted-foreground">
        {status === 0 ? "Couldn't reach the server. Check your internet." : "Please try again."}
      </p>
      <Button variant="outline" className="mt-2" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}

export function LookupLoading() {
  return (
    <>
      <Header credits={null} />
      <ResultsSkeleton />
    </>
  );
}
