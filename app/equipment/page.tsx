"use client";

import { useEffect, useState } from "react";

import GearCard, {
  type EquipmentSummary,
} from "@/components/GearCard";

import {
  getEquipment,
  getEquipmentCounts,
  type Counts,
} from "@/lib/api/equipment";

import {
  CATEGORIES,
  RENTAL_TYPES,
} from "@/lib/api/owner";

import { getErrorMessage } from "@/lib/utils";

import {
  Layers3,
  SlidersHorizontal,
  RotateCcw,
  Search,
  X,
  Package,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

// ==========================================
// TYPES
// ==========================================

type ListResult = {
  items: EquipmentSummary[];
  total: number;
  page: number;
  totalPages: number;
};

type Answer = {
  query: string;
  data?: ListResult;
  error?: string;
};

// ==========================================
// MAIN COMPONENT
// ==========================================

export default function EquipmentListPage() {
  // ----------------------------------------
  // 1. FILTER STATES
  // ----------------------------------------

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  const [category, setCategory] = useState("");
  const [rentalType, setRentalType] = useState("");

  const [sort, setSort] = useState("recent");
  const [page, setPage] = useState(1);

  // ----------------------------------------
  // 2. API STATES
  // ----------------------------------------

  const [counts, setCounts] = useState<Counts | null>(null);
  const [answer, setAnswer] = useState<Answer | null>(null);

  // ----------------------------------------
  // 3. BUILD API QUERY
  // ----------------------------------------

  const params = new URLSearchParams();

  if (search.trim()) {
    params.set("search", search.trim());
  }

  if (category) {
    params.set("category", category);
  }

  if (rentalType) {
    params.set("rentalType", rentalType);
  }

  params.set("sort", sort);
  params.set("page", String(page));
  params.set("limit", "9");

  const query = params.toString();

  // ----------------------------------------
  // 4. SEARCH DEBOUNCE
  // ----------------------------------------

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 400);

    return () => clearTimeout(timer);
  }, [searchInput]);

  // ----------------------------------------
  // 5. LOAD EQUIPMENT COUNTS
  // ----------------------------------------

  useEffect(() => {
    let cancelled = false;

    getEquipmentCounts()
      .then((data) => {
        if (!cancelled) {
          setCounts(data);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCounts(null);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // ----------------------------------------
  // 6. LOAD EQUIPMENT
  // ----------------------------------------

  useEffect(() => {
    let cancelled = false;

    getEquipment(query)
      .then((data) => {
        if (!cancelled) {
          setAnswer({
            query,
            data,
          });
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setAnswer({
            query,
            error: getErrorMessage(error, "Failed to load equipment"),
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [query]);

  // ----------------------------------------
  // 7. CURRENT RESULT
  // ----------------------------------------

  const loading = answer?.query !== query;

  const result = answer?.query === query ? answer.data ?? null : null;

  const error = answer?.query === query ? answer.error ?? "" : "";

  const items = result?.items ?? [];

  // ----------------------------------------
  // 8. FILTER HANDLERS
  // ----------------------------------------

  function handleCategoryChange(value: string) {
    setCategory(value);
    setPage(1);
  }

  function handleRentalTypeChange(value: string) {
    setRentalType(value);
    setPage(1);
  }

  // ----------------------------------------
  // 9. CLEAR FILTERS
  // ----------------------------------------

  function clearAll() {
    setSearchInput("");
    setSearch("");
    setCategory("");
    setRentalType("");
    setSort("recent");
    setPage(1);
  }

  const hasFilters = Boolean(
    search || searchInput.trim() || category || rentalType
  );

  // ==========================================
  // 10. PAGE UI
  // ==========================================

  return (
    <main className="min-h-screen bg-[#090909] px-4 py-8 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* PAGE HEADER */}

        <div className="mb-8">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-orange-500/20 bg-orange-500/10 px-4 py-2 text-xs font-semibold text-orange-400">
            <Layers3 size={15} />
            GEARLOOP MARKETPLACE
          </div>

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                Browse <span className="text-orange-500">Equipment</span>
              </h1>

              <p className="mt-2 text-sm text-gray-400">
                Find the right equipment for your next big project.
              </p>
            </div>

            {result && (
              <div className="rounded-xl border border-white/10 bg-[#151515] px-4 py-3">
                <p className="text-xs text-gray-400">Available Listings</p>

                <p className="text-xl font-bold text-orange-500">
                  {result.total}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* MAIN LAYOUT */}

        <div className="grid gap-6 lg:grid-cols-[250px_1fr]">
          {/* LEFT SIDEBAR */}

          <aside className="h-fit space-y-6 rounded-2xl border border-white/10 bg-[#111111] p-5">
            {/* FILTER HEADER */}

            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-2">
                <SlidersHorizontal size={18} className="text-orange-500" />

                <h2 className="font-bold">Filters</h2>
              </div>

              {hasFilters && (
                <button
                  onClick={clearAll}
                  type="button"
                  className="text-xs font-semibold text-orange-500 hover:text-orange-400"
                >
                  Reset all
                </button>
              )}
            </div>

            {/* CATEGORY FILTER */}

            <div>
              <h3 className="mb-4 text-sm font-bold text-white">
                Equipment Category
              </h3>

              <div className="space-y-2">
                {CATEGORIES.map((c) => {
                  const selected = category === c;

                  return (
                    <label
                      key={c}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-sm transition-all duration-200 ${
                        selected
                          ? "border border-orange-500/30 bg-orange-500/10 text-orange-400"
                          : "border border-transparent text-gray-400 hover:border-white/10 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      <input
                        type="radio"
                        name="equipment-category"
                        value={c}
                        checked={selected}
                        onChange={() => handleCategoryChange(c)}
                        className="h-4 w-4 accent-orange-500"
                      />

                      <span className="flex-1 font-medium">{c}</span>

                      <span className="text-xs text-gray-500">
                        {counts?.category?.[c] ?? 0}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* DIVIDER */}

            <div className="border-t border-white/10" />

            {/* RENTAL TYPE */}

            <div>
              <h3 className="mb-4 text-sm font-bold text-white">
                Rental Duration
              </h3>

              <div className="space-y-2">
                {RENTAL_TYPES.map((type) => {
                  const selected = rentalType === type;

                  return (
                    <label
                      key={type}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-sm transition-all duration-200 ${
                        selected
                          ? "border border-orange-500/30 bg-orange-500/10 text-orange-400"
                          : "border border-transparent text-gray-400 hover:border-white/10 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      <input
                        type="radio"
                        name="equipment-rental-type"
                        value={type}
                        checked={selected}
                        onChange={() => handleRentalTypeChange(type)}
                        className="h-4 w-4 accent-orange-500"
                      />

                      <span className="flex-1 font-medium">{type}</span>

                      <span className="text-xs text-gray-500">
                        {counts?.rentalType?.[type] ?? 0}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* CLEAR FILTERS */}

            {hasFilters && (
              <button
                type="button"
                onClick={clearAll}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-orange-500/30 bg-orange-500/10 py-3 text-sm font-semibold text-orange-400 transition hover:bg-orange-500 hover:text-black"
              >
                <RotateCcw size={15} />
                Clear All Filters
              </button>
            )}
          </aside>

          {/* RIGHT CONTENT */}

          <section className="min-w-0">
            {/* SEARCH AND SORT */}

            <div className="mb-6 rounded-2xl border border-white/10 bg-[#111111] p-3 sm:p-4">
              <div className="flex flex-col gap-3 sm:flex-row">
                {/* SEARCH */}

                <div className="relative flex-1">
                  <Search
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                  />

                  <input
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Search equipment, location or category..."
                    className="h-12 w-full rounded-xl border border-white/10 bg-[#090909] pl-12 pr-10 text-sm text-white outline-none transition placeholder:text-gray-500 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10"
                  />

                  {searchInput && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchInput("");
                        setSearch("");
                        setPage(1);
                      }}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                      aria-label="Clear search"
                    >
                      <X size={17} />
                    </button>
                  )}
                </div>

                {/* SORT */}

                <select
                  value={sort}
                  onChange={(e) => {
                    setSort(e.target.value);
                    setPage(1);
                  }}
                  className="h-12 rounded-xl border border-white/10 bg-[#090909] px-4 text-sm text-white outline-none transition focus:border-orange-500 sm:w-52"
                >
                  <option value="recent">Newest First</option>

                  <option value="price_asc">Price: Low to High</option>

                  <option value="price_desc">Price: High to Low</option>
                </select>
              </div>

              {/* ACTIVE FILTERS */}

              {hasFilters && (
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <span className="mr-1 text-xs text-gray-500">Active:</span>

                  {search && (
                    <span className="rounded-full bg-white/10 px-3 py-1.5 text-xs text-gray-300">
                      Search: {search}
                    </span>
                  )}

                  {category && (
                    <span className="rounded-full bg-orange-500/10 px-3 py-1.5 text-xs text-orange-400">
                      {category}
                    </span>
                  )}

                  {rentalType && (
                    <span className="rounded-full bg-orange-500/10 px-3 py-1.5 text-xs text-orange-400">
                      {rentalType}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* RESULT HEADER */}

            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">Explore Equipment</h2>

                <p className="mt-1 text-xs text-gray-500">
                  {result
                    ? `Showing ${items.length} of ${result.total} equipment`
                    : "Discover available equipment for rent"}
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs text-gray-400">
                <Package size={16} className="text-orange-500" />
                Quality Equipment
              </div>
            </div>

            {/* LOADING SKELETON */}

            {loading && (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div
                    key={n}
                    className="animate-pulse overflow-hidden rounded-2xl border border-white/10 bg-[#151515]"
                  >
                    <div className="h-48 bg-[#252525]" />

                    <div className="space-y-4 p-5">
                      <div className="h-3 w-24 rounded bg-[#303030]" />
                      <div className="h-5 w-3/4 rounded bg-[#303030]" />
                      <div className="h-4 w-1/2 rounded bg-[#303030]" />
                      <div className="h-10 rounded bg-[#252525]" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* ERROR */}

            {!loading && error && (
              <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-8 text-center">
                <p className="font-semibold text-red-400">
                  Something went wrong!
                </p>

                <p className="mt-2 text-sm text-gray-400">{error}</p>
              </div>
            )}

            {/* EMPTY STATE */}

            {!loading && !error && items.length === 0 && (
              <div className="rounded-2xl border border-white/10 bg-[#111111] px-5 py-16 text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-500/10">
                  <Package size={30} className="text-orange-500" />
                </div>

                <h3 className="text-lg font-bold">No Equipment Found</h3>

                <p className="mx-auto mt-2 max-w-sm text-sm text-gray-400">
                  We couldn&apos;t find equipment matching your search. Try
                  another category or clear your filters.
                </p>

                <button
                  onClick={clearAll}
                  type="button"
                  className="mt-6 rounded-xl bg-orange-500 px-6 py-3 text-sm font-bold text-black transition hover:bg-orange-400"
                >
                  Clear Filters
                </button>
              </div>
            )}

            {/* EQUIPMENT CARDS */}

            {!loading && !error && items.length > 0 && (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {items.map((item) => (
                  <div
                    key={item._id}
                    className="min-w-0 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-orange-500/5"
                  >
                    <GearCard item={item} />
                  </div>
                ))}
              </div>
            )}

            {/* PAGINATION */}

            {!loading && result && result.totalPages > 1 && (
              <div className="mt-10 flex flex-wrap items-center justify-center gap-4 rounded-2xl border border-white/10 bg-[#111111] p-5">
                {/* PREVIOUS */}

                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-semibold transition hover:border-orange-500 hover:text-orange-400 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <ChevronLeft size={17} />
                  Previous
                </button>

                {/* PAGE INFO */}

                <div className="text-center">
                  <p className="text-sm font-bold text-white">
                    Page {result.page} of {result.totalPages}
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    {result.total} total equipment
                  </p>
                </div>

                {/* NEXT */}

                <button
                  type="button"
                  onClick={() =>
                    setPage((p) => Math.min(result.totalPages, p + 1))
                  }
                  disabled={page >= result.totalPages}
                  className="flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-bold text-black transition hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  Next
                  <ChevronRight size={17} />
                </button>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}