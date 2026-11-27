
"use client";

// Public list of approved equipment with search, filters, sort and pagination.
// Backend filtering করবে। Frontend selected filters API-তে পাঠাবে.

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

// Backend থেকে আসা equipment list-এর structure
type ListResult = {
  items: EquipmentSummary[];
  total: number;
  page: number;
  totalPages: number;
};

// API response-এর সাথে query-ও save করা হবে
type Answer = {
  query: string;
  data?: ListResult;
  error?: string;
};

export default function EquipmentListPage() {
  // ==========================================
  // 1. Filter States
  // ==========================================

  // Search input
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  // একবারে একটি Category select হবে
  const [category, setCategory] = useState("");

  // একবারে একটি Rental Type select হবে
  const [rentalType, setRentalType] = useState("");

  // Sorting
  const [sort, setSort] = useState("recent");

  // Pagination
  const [page, setPage] = useState(1);

  // ==========================================
  // 2. API Data States
  // ==========================================

  const [counts, setCounts] = useState<Counts | null>(null);

  const [answer, setAnswer] = useState<Answer | null>(null);

  // ==========================================
  // 3. Build API Query
  // ==========================================

  const params = new URLSearchParams();

  // Search
  if (search.trim()) {
    params.set("search", search.trim());
  }

  // Category: একটি value backend-এ যাবে
  if (category) {
    params.set("category", category);
  }

  // Rental Type: একটি value backend-এ যাবে
  if (rentalType) {
    params.set("rentalType", rentalType);
  }

  // Sorting
  params.set("sort", sort);

  // Pagination
  params.set("page", String(page));
  params.set("limit", "9");

  const query = params.toString();

  // ==========================================
  // 4. Search Debounce
  // Typing বন্ধ হলে 400ms পরে search হবে
  // ==========================================

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 400);

    return () => clearTimeout(timer);
  }, [searchInput]);

  // ==========================================
  // 5. Load Filter Counts
  // ==========================================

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

  // ==========================================
  // 6. Load Equipment From Backend
  // ==========================================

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
            error: getErrorMessage(
              error,
              "Failed to load equipment"
            ),
          });
        }
      });

    // Filter change হলে পুরোনো response ignore হবে
    return () => {
      cancelled = true;
    };
  }, [query]);

  // ==========================================
  // 7. Current API Result
  // ==========================================

  // Current query-এর response না আসা পর্যন্ত loading
  const loading = answer?.query !== query;

  // পুরোনো query-এর data দেখানো হবে না
  const result =
    answer?.query === query
      ? answer.data ?? null
      : null;

  const error =
    answer?.query === query
      ? answer.error ?? ""
      : "";

  const items = result?.items ?? [];

  // ==========================================
  // 8. Select One Category
  // ==========================================

  function handleCategoryChange(selectedCategory: string) {
    setCategory(selectedCategory);
    setPage(1);
  }

  // ==========================================
  // 9. Select One Rental Type
  // ==========================================

  function handleRentalTypeChange(selectedType: string) {
    setRentalType(selectedType);
    setPage(1);
  }

  // ==========================================
  // 10. Clear All Filters
  // ==========================================

  function clearAll() {
    setSearchInput("");
    setSearch("");
    setCategory("");
    setRentalType("");
    setSort("recent");
    setPage(1);
  }

  // Search, Category অথবা Rental Type filter আছে কি না
  const hasFilters = Boolean(
    search || category || rentalType
  );

  // ==========================================
  // 11. Page UI
  // ==========================================

  return (
    <div className="mx-auto max-w-7xl p-6">
      <h1 className="mb-6 text-2xl font-bold">
        Browse Equipment
      </h1>

      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">

        {/* =====================================
            LEFT SIDE: FILTERS
        ===================================== */}

        <aside className="space-y-6">

          {/* Category Filter */}
          <div>
            <p className="mb-2 font-semibold">
              Category
            </p>

            <div className="space-y-1">
              {CATEGORIES.map((c) => {
                const selected = category === c;

                return (
                  <label
                    key={c}
                    className={`flex cursor-pointer items-center gap-2 rounded-md px-2 py-1 text-sm transition ${
                      selected
                        ? "bg-orange-500/10 text-orange-500"
                        : "hover:bg-white/5"
                    }`}
                  >
                    <input
                      type="radio"
                      name="equipment-category"
                      value={c}
                      checked={selected}
                      onChange={() =>
                        handleCategoryChange(c)
                      }
                      className="h-4 w-4 accent-orange-500"
                    />

                    <span className="flex-1">
                      {c}
                    </span>

                    <span className="text-gray-400">
                      ({counts?.category?.[c] ?? 0})
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Rental Type Filter */}
          <div>
            <p className="mb-2 font-semibold">
              Rental type
            </p>

            <div className="space-y-1">
              {RENTAL_TYPES.map((type) => {
                const selected = rentalType === type;

                return (
                  <label
                    key={type}
                    className={`flex cursor-pointer items-center gap-2 rounded-md px-2 py-1 text-sm transition ${
                      selected
                        ? "bg-orange-500/10 text-orange-500"
                        : "hover:bg-white/5"
                    }`}
                  >
                    {/* একবারে একটি Rental Type */}
                    <input
                      type="radio"
                      name="equipment-rental-type"
                      value={type}
                      checked={selected}
                      onChange={() =>
                        handleRentalTypeChange(type)
                      }
                      className="h-4 w-4 accent-orange-500"
                    />

                    <span className="flex-1">
                      {type}
                    </span>

                    <span className="text-gray-400">
                      ({counts?.rentalType?.[type] ?? 0})
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Clear Filters */}
          {hasFilters && (
            <button
              type="button"
              onClick={clearAll}
              className="text-sm underline underline-offset-4 hover:text-orange-500"
            >
              Clear all filters
            </button>
          )}
        </aside>

        {/* =====================================
            RIGHT SIDE: SEARCH AND EQUIPMENT
        ===================================== */}

        <section>

          {/* Search and Sort */}
          <div className="mb-6 flex flex-wrap gap-3">

            {/* Search */}
            <input
              value={searchInput}
              onChange={(e) =>
                setSearchInput(e.target.value)
              }
              placeholder="Search by name, location or category"
              className="min-w-60 flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
            />

            {/* Sort */}
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900"
            >
              <option value="recent">
                Newest
              </option>

              <option value="price_asc">
                Price: low to high
              </option>

              <option value="price_desc">
                Price: high to low
              </option>
            </select>
          </div>

          {/* Loading */}
          {loading && (
            <p className="mb-4 text-gray-500">
              Loading equipment...
            </p>
          )}

          {/* Error */}
          {!loading && error && (
            <p className="mb-4 text-red-600">
              {error}
            </p>
          )}

          {/* Empty Result */}
          {!loading && !error && items.length === 0 && (
            <p className="text-gray-500">
              No equipment found.
            </p>
          )}

          {/* Equipment Cards */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((item) => (
              <GearCard
                key={item._id}
                item={item}
              />
            ))}
          </div>

          {/* =====================================
              PAGINATION
          ===================================== */}

          {result && result.totalPages > 1 && (
            <div className="mt-8 flex items-center gap-3">

              {/* Previous Page */}
              <button
                type="button"
                onClick={() =>
                  setPage((p) => p - 1)
                }
                disabled={page <= 1}
                className="rounded-lg border px-3 py-2 disabled:opacity-40"
              >
                Prev
              </button>

              {/* Current Page */}
              <span className="text-sm">
                Page {result.page} of {result.totalPages}
              </span>

              {/* Next Page */}
              <button
                type="button"
                onClick={() =>
                  setPage((p) => p + 1)
                }
                disabled={page >= result.totalPages}
                className="rounded-lg border px-3 py-2 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
