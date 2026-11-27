"use client";

// Owner sees who rented own equipment. Can mark Completed or Cancelled.
import { useEffect, useState } from "react";
import {
  getOwnerBookings,
  updateOwnerBookingStatus,
  OwnerBooking,
  BookingStatus,
} from "@/lib/api/owner";
import { getErrorMessage } from "@/lib/utils";

// Badge colors for each booking status
const badge: Record<BookingStatus, string> = {
  Confirmed: "bg-blue-100 text-blue-700",
  Completed: "bg-green-100 text-green-700",
  Cancelled: "bg-red-100 text-red-700",
};

// Show date like 24/11/2026
const fmt = (d: string) => new Date(d).toLocaleDateString("en-GB");

export default function OwnerBookingsPage() {
  const [bookings, setBookings] = useState<OwnerBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load bookings once
  useEffect(() => {
    getOwnerBookings()
      .then(setBookings)
      .catch((e) => setError(getErrorMessage(e, "Failed to load bookings")))
      .finally(() => setLoading(false));
  }, []);

  // Change status, then update the row on screen
  async function changeStatus(id: string, status: "Completed" | "Cancelled") {
    if (!confirm(`Mark this booking as ${status}?`)) return;
    try {
      await updateOwnerBookingStatus(id, status);
      setBookings((prev) =>
        prev.map((b) => (b._id === id ? { ...b, bookingStatus: status } : b))
      );
    } catch (e) {
      alert(getErrorMessage(e, "Failed to update booking"));
    }
  }

  return (
    <div className="p-6">
      <h1 className="mb-4 text-2xl font-bold">Bookings</h1>

      {loading && <p>Loading...</p>}
      {error && <p className="text-red-600">{error}</p>}
      {!loading && !error && bookings.length === 0 && <p>No bookings yet.</p>}

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b text-sm text-gray-500">
              <th className="p-2">Equipment</th>
              <th className="p-2">Customer</th>
              <th className="p-2">Dates</th>
              <th className="p-2">Total</th>
              <th className="p-2">Status</th>
              <th className="p-2">Action</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b._id} className="border-b">
                <td className="p-2">
                  <p className="font-medium">{b.equipmentName}</p>
                  <p className="text-sm text-gray-500">Qty: {b.quantity}</p>
                </td>
                <td className="p-2 text-sm">
                  {b.customerName}
                  <br />
                  {b.customerEmail}
                </td>
                <td className="p-2 text-sm">
                  {fmt(b.startDate)} - {fmt(b.endDate)}
                  <br />({b.days} day{b.days > 1 ? "s" : ""})
                </td>
                <td className="p-2">${b.totalAmount}</td>
                <td className="p-2">
                  <span className={`rounded px-2 py-1 text-xs ${badge[b.bookingStatus]}`}>
                    {b.bookingStatus}
                  </span>
                </td>
                <td className="p-2">
                  {/* Only active bookings can be changed */}
                  {b.bookingStatus === "Confirmed" && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => changeStatus(b._id, "Completed")}
                        className="rounded bg-green-600 px-3 py-1 text-white"
                      >
                        Complete
                      </button>
                      <button
                        onClick={() => changeStatus(b._id, "Cancelled")}
                        className="rounded bg-red-600 px-3 py-1 text-white"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}