
"use client";

import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";

import { api } from "@/lib/api";
import { CATEGORIES, RENTAL_TYPES } from "@/lib/constants";
import type { Equipment, Paged } from "@/lib/types";
import EquipmentCard from "@/app/components/EquipmentCard";

type Props = {
  initialSearch?: string;
  initialCategory?: string;
};

type Counts = {
  category: Record<string, number>;
  rentalType: Record<string, number>;
};

const fieldClass =
  "rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-500/30";

export default function EquipmentBrowser({
  initialSearch = "",
  initialCategory = "",
}: Props) {
  // Search
  const [search, setSearch] = useState(initialSearch);
  const [searchInput, setSearchInput] = useState(initialSearch);

  // একবারে একটি Category select হবে
  const [category, setCategory] = useState(initialCategory);

  // একবারে একটি Rental Type select হবে
  const [rentalType, setRentalType] = useState("");

  // Sorting এবং pagination
  const [sort, setSort] = useState("recent");
  const [page, setPage] = useState(1);

  // Category ও rental type-এর count
  const [counts, setCounts] = useState<Counts | null>(null);

  // API query তৈরি করা
  const queryString = useMemo(() => {
    const params = new URLSearchParams();

    params.set("sort", sort);
    params.set("page", String(page));
    params.set("limit", "9");

    if (search.trim()) {
      params.set("search", search.trim());
    }

    if (category) {
      params.set("category", category);
    }

    if (rentalType) {
      params.set("rentalType", rentalType);
    }

    return params.toString();
  }, [search, category, rentalType, sort, page]);

  // Count API query
  const countsQuery = useMemo(() => {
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

    return params.toString();
  }, [search, category, rentalType]);

  // API result state
  const [result, setResult] = useState<{
    query: string;
    data?: Paged<Equipment>;
    error?: string;
  } | null>(null);

  // Category/Search/Sort change হলে equipment load হবে
  useEffect(() => {
    let cancelled = false;

    api<Paged<Equipment>>(`/equipment?${queryString}`, {
      auth: false,
    })
      .then((data) => {
        if (!cancelled) {
          setResult({
            query: queryString,
            data,
          });
        }
      })
      .catch((err: Error) => {
        if (!cancelled) {
          setResult({
            query: queryString,
            error: err.message || "Failed to load equipment",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [queryString]);

  // Filter count load করা
  useEffect(() => {
    let cancelled = false;

    api<Counts>(`/equipment/counts?${countsQuery}`, {
      auth: false,
    })
      .then((data) => {
        if (!cancelled) {
          setCounts(data);
        }
      })
      .catch(() => {
        // Count load না হলেও equipment list চলবে
      });

    return () => {
      cancelled = true;
    };
  }, [countsQuery]);

  // বর্তমান query-এর data দেখানো
  const loading = result?.query !== queryString;

  const data =
    result?.query === queryString
      ? result.data ?? null
      : null;

  const error =
    result?.query === queryString
      ? result.error ?? ""
      : "";

  // Search submit
  function handleSearch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setPage(1);
    setSearch(searchInput.trim());
  }

  // Category select: একবারে একটি
  function pickCategory(selectedCategory: string) {
    setPage(1);

    setCategory((currentCategory) => {
      // একই category আবার click করলে deselect হবে
      if (currentCategory === selectedCategory) {
        return "";
      }

      // অন্য category click করলে আগেরটি replace হবে
      return selectedCategory;
    });
  }

  // Rental type select: একবারে একটি
  function pickRentalType(selectedType: string) {
    setPage(1);

    setRentalType((currentType) => {
      if (currentType === selectedType) {
        return "";
      }

      return selectedType;
    });
  }

  // সব filter clear
  function clearAll() {
    setPage(1);
    setCategory("");
    setRentalType("");
    setSearch("");
    setSearchInput("");
  }

  const hasFilters = Boolean(search || category || rentalType);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold">
        Browse Equipment
      </h1>

      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        {/* Sidebar filters */}
        <aside className="space-y-8">
          {/* Category filter */}
          <div>
            <h2 className="mb-3 text-lg font-semibold">
              Category
            </h2>

            <div className="space-y-2">
              {CATEGORIES.map((c) => {
                const selected = category === c;

                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => pickCategory(c)}
                    aria-pressed={selected}
                    className={`flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm transition ${
                      selected
                        ? "bg-orange-500/15 text-orange-400"
                        : "text-white/80 hover:bg-white/5"
                    }`}
                  >
                    {/* Radio indicator */}
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                        selected
                          ? "border-orange-500"
                          : "border-white/40"
                      }`}
                    >
                      {selected && (
                        <span className="h-2 w-2 rounded-full bg-orange-500" />
                      )}
                    </span>

                    {/* Category name */}
                    <span className="flex-1">
                      {c}
                    </span>

                    {/* Category count */}
                    <span className="text-white/50">
                      ({counts?.category?.[c] ?? 0})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Rental type filter */}
          <div>
            <h2 className="mb-3 text-lg font-semibold">
              Rental type
            </h2>

            <div className="space-y-2">
              {RENTAL_TYPES.map((t) => {
                const selected = rentalType === t;

                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => pickRentalType(t)}
                    aria-pressed={selected}
                    className={`flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm transition ${
                      selected
                        ? "bg-orange-500/15 text-orange-400"
                        : "text-white/80 hover:bg-white/5"
                    }`}
                  >
                    {/* Radio indicator */}
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                        selected
                          ? "border-orange-500"
                          : "border-white/40"
                      }`}
                    >
                      {selected && (
                        <span className="h-2 w-2 rounded-full bg-orange-500" />
                      )}
                    </span>

                    {/* Rental type name */}
                    <span className="flex-1">
                      {t}
                    </span>

                    {/* Rental type count */}
                    <span className="text-white/50">
                      ({counts?.rentalType?.[t] ?? 0})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Clear filters */}
          {hasFilters && (
            <button
              type="button"
              onClick={clearAll}
              className="text-sm underline underline-offset-4 transition hover:text-orange-400"
            >
              Clear all filters
            </button>
          )}
        </aside>

        {/* Equipment results */}
        <section>
          {/* Search and sorting */}
          <div className="mb-6 flex flex-wrap gap-3">
            <form
              onSubmit={handleSearch}
              className="flex min-w-0 flex-1 gap-2"
            >
              <input
                placeholder="Search by name, location or category"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className={`${fieldClass} min-w-0 flex-1`}
              />

              <button
                type="submit"
                className="rounded-lg bg-orange-500 px-5 text-sm font-semibold text-white transition hover:bg-orange-600"
              >
                Search
              </button>
            </form>

            {/* Sort */}
            <select
              value={sort}
              onChange={(e) => {
                setPage(1);
                setSort(e.target.value);
              }}
              className={`${fieldClass} [color-scheme:dark]`}
            >
              <option value="recent">Newest</option>
              <option value="price_asc">
                Price: low to high
              </option>
              <option value="price_desc">
                Price: high to low
              </option>
            </select>
          </div>

          {/* Error message */}
          {error && (
            <p className="mb-4 text-red-500">
              {error}
            </p>
          )}

          {/* Loading message */}
          {loading && (
            <p className="text-white/60">
              Loading equipment...
            </p>
          )}

          {/* Empty result */}
          {!loading && data && data.items.length === 0 && (
            <p className="text-white/60">
              No equipment found.
            </p>
          )}

          {/* Equipment cards */}
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {data?.items.map((item) => (
              <EquipmentCard
                key={item._id}
                item={item}
              />
            ))}
          </div>

          {/* Pagination */}
          {data && data.totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-4">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="rounded-lg border border-white/15 px-4 py-2 text-sm transition hover:bg-white/10 disabled:opacity-40"
              >
                Previous
              </button>

              <span className="text-sm text-white/60">
                Page {data.page} of {data.totalPages}
              </span>

              <button
                type="button"
                disabled={page >= data.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-lg border border-white/15 px-4 py-2 text-sm transition hover:bg-white/10 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
