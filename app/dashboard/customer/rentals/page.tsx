
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  getMyBookings,
  type BookingItem,
} from "@/lib/api/customer";

export default function CustomerRentalPage() {
  const [rentals, setRentals] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    const loadRentals = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getMyBookings();

        setRentals(
          Array.isArray(response.items) ? response.items : []
        );
      } catch (error: unknown) {
        if (error instanceof Error) {
          setError(error.message);
        } else {
          setError("Failed to load rentals.");
        }
      } finally {
        setLoading(false);
      }
    };

    loadRentals();
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold">My Rentals</h1>

      <p className="mt-3 text-gray-500">
        Here you can view and manage your equipment rentals.
      </p>

      {loading && (
        <p className="mt-8 text-gray-500">
          Loading your rentals...
        </p>
      )}

      {!loading && error && (
        <div className="mt-8 rounded-lg border border-red-300 bg-red-50 p-4 text-red-600">
          {error}
        </div>
      )}

      {!loading && !error && rentals.length === 0 && (
        <div className="mt-8 rounded-xl border p-8 text-center">
          <h2 className="text-xl font-semibold">
            You have no rentals yet
          </h2>

          <p className="mt-2 text-gray-500">
            Browse equipment and book your first rental.
          </p>

          <Link
            href="/equipment"
            className="mt-5 inline-block rounded-lg bg-orange-500 px-5 py-3 font-medium text-white hover:bg-orange-600"
          >
            Browse Equipment
          </Link>
        </div>
      )}

      {!loading && !error && rentals.length > 0 && (
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {rentals.map((rental) => (
            <div
              key={rental._id}
              className="rounded-xl border bg-white p-5 shadow-sm"
            >
              <h2 className="text-xl font-semibold">
                {rental.equipmentName ||
                  rental.equipment?.name ||
                  "Equipment Rental"}
              </h2>

              <div className="mt-4 space-y-2 text-sm text-gray-600">
                <p>
                  <strong>Start Date:</strong>{" "}
                  {new Date(rental.startDate).toLocaleDateString()}
                </p>

                <p>
                  <strong>End Date:</strong>{" "}
                  {new Date(rental.endDate).toLocaleDateString()}
                </p>

                <p>
                  <strong>Total:</strong>{" "}
                  {Number(rental.totalAmount) === 0
                    ? "FREE"
                    : `$${rental.totalAmount}`}
                </p>

                <p>
                  <strong>Payment:</strong>{" "}
                  {rental.paymentStatus || "N/A"}
                </p>

                <p>
                  <strong>Booking Status:</strong>{" "}
                  {rental.bookingStatus || "N/A"}
                </p>
              </div>

              {rental.equipmentId && (
                <Link
                  href={`/equipment/${rental.equipmentId}`}
                  className="mt-5 inline-block rounded-lg bg-orange-500 px-4 py-2 text-white hover:bg-orange-600"
                >
                  View Equipment
                </Link>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
