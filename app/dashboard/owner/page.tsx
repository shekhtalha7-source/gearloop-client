"use client";

// Owner home: key numbers and a monthly earnings chart.
import { useEffect, useState } from "react";
import { getOwnerAnalytics, OwnerAnalytics } from "@/lib/api/owner";
import { getErrorMessage } from "@/lib/utils";

export default function OwnerOverviewPage() {
  const [data, setData] = useState<OwnerAnalytics | null>(null);
  const [error, setError] = useState("");

  // Load the numbers once
  useEffect(() => {
    getOwnerAnalytics()
      .then(setData)
      .catch((e) => setError(getErrorMessage(e, "Failed to load analytics")));
  }, []);

  if (error) return <p className="p-6 text-red-600">{error}</p>;
  if (!data) return <p className="p-6">Loading...</p>;

  // Cards at the top
  const cards = [
    { label: "My Equipment", value: data.totalEquipment },
    { label: "Completed Rentals", value: data.completedRentals },
    { label: "Total Earnings", value: `$${data.totalEarnings.toFixed(2)}` },
  ];

  // Tallest bar = biggest month (used to scale bar heights)
  const maxEarnings = Math.max(1, ...data.monthlyEarnings.map((m) => m.earnings));

  return (
    <div className="p-6">
      <h1 className="mb-6 text-2xl font-bold">Owner Overview</h1>

      <div className="mb-10 grid gap-4 sm:grid-cols-3">
        {cards.map((c) => (
          <div key={c.label} className="rounded-lg border p-4">
            <p className="text-sm text-gray-500">{c.label}</p>
            <p className="mt-1 text-2xl font-bold">{c.value}</p>
          </div>
        ))}
      </div>

      <h2 className="mb-4 text-lg font-semibold">Monthly Earnings</h2>

      {data.monthlyEarnings.length === 0 ? (
        <p>No earnings yet.</p>
      ) : (
        <div className="flex h-56 items-end gap-3 overflow-x-auto border-b pb-1">
          {data.monthlyEarnings.map((m) => (
            <div key={m.month} className="flex min-w-14 flex-col items-center">
              <span className="mb-1 text-xs">${m.earnings}</span>
              <div
                className="w-10 rounded-t bg-black"
                style={{ height: `${(m.earnings / maxEarnings) * 160}px` }}
                title={`${m.month}: ${m.bookings} bookings`}
              />
              <span className="mt-2 text-xs text-gray-500">{m.month}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}