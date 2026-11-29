"use client";

// Customer: my bookings with booking status and payment status
import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { getErrorMessage } from "@/lib/utils";

// Fields we get from GET /bookings/mine
type Booking = {
  _id: string;
  equipmentId: string;
  equipmentName: string;
  equipmentImage?: string;
  startDate: string;
  endDate: string;
  days: number;
  quantity: number;
  totalAmount: number;
  paymentStatus: "FREE" | "PAID";
  bookingStatus: "Confirmed" | "Completed" | "Cancelled";
};

type BookingResponse = { total: number; items: Booking[] };

// Badge colors for each status
const bookingColor: Record<string, string> = {
  Confirmed: "bg-blue-600",
  Completed: "bg-green-600",
  Cancelled: "bg-red-600",
};
const paymentColor: Record<string, string> = {
  PAID: "bg-green-600",
  FREE: "bg-gray-600",
};

const formatDate = (value: string) => new Date(value).toLocaleDateString();

export default function MyBookingPage() {
  const [items, setItems] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load my bookings once
  useEffect(() => {
    api<BookingResponse>("/bookings/mine?page=1&limit=50")
      .then((data) => setItems(data.items))
      .catch((e) => setError(getErrorMessage(e, "Failed to load bookings")))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-6">
      <h1 className="mb-4 text-2xl font-bold">My Booking</h1>

      {loading && <p>Loading...</p>}
      {error && <p className="text-red-600">{error}</p>}
      {!loading && !error && items.length === 0 && <p>No bookings yet.</p>}

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b text-sm text-gray-500">
              <th className="p-2">Equipment</th>
              <th className="p-2">Dates</th>
              <th className="p-2">Qty</th>
              <th className="p-2">Total</th>
              <th className="p-2">Payment</th>
              <th className="p-2">Status</th>
              <th className="p-2"></th>
            </tr>
          </thead>
          <tbody>
            {items.map((b) => (
              <tr key={b._id} className="border-b">
                <td className="p-2">
                  <div className="flex items-center gap-3">
                    {b.equipmentImage && (
                      <img
                        src={b.equipmentImage}
                        alt={b.equipmentName}
                        className="h-12 w-12 rounded object-cover"
                      />
                    )}
                    <span className="font-medium">{b.equipmentName}</span>
                  </div>
                </td>
                <td className="p-2 text-sm">
                  {formatDate(b.startDate)} - {formatDate(b.endDate)}
                  <p className="text-gray-500">{b.days} day(s)</p>
                </td>
                <td className="p-2">{b.quantity}</td>
                <td className="p-2">
                  {b.totalAmount > 0 ? `$${b.totalAmount}` : "FREE"}
                </td>
                <td className="p-2">
                  <span
                    className={`rounded px-2 py-1 text-xs font-semibold text-white ${
                      paymentColor[b.paymentStatus] || "bg-gray-600"
                    }`}
                  >
                    {b.paymentStatus}
                  </span>
                </td>
                <td className="p-2">
                  <span
                    className={`rounded px-2 py-1 text-xs font-semibold text-white ${
                      bookingColor[b.bookingStatus] || "bg-gray-600"
                    }`}
                  >
                    {b.bookingStatus}
                  </span>
                </td>
                <td className="p-2">
                  <Link href={`/equipment/${b.equipmentId}`} className="btn-brand">
                    View
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}