"use client";

// Equipment details page: view details, save favorite, book rental.
// First 3 rentals each month are free. After that, Stripe Checkout is used.

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

import { getEquipmentById } from "@/lib/api/equipment";
import type { EquipmentDetails } from "@/lib/api/booking";
import {
  getMe,
  checkFavorite,
  addFavorite,
  removeFavoriteById,
  initiatePayment,
  getRentalUsage,
} from "@/lib/api/booking";
import { getErrorMessage } from "@/lib/utils";

// What the server sends back when a booking starts (free bookings have no paymentUrl)
type InitiateResult = {
  success: boolean;
  free?: boolean;
  paymentUrl?: string;
  message?: string;
};

// How many days one price unit covers
const DAYS_PER_UNIT: Record<string, number> = {
  Daily: 1,
  Weekly: 7,
  Monthly: 30,
};

const FREE_RENTALS_PER_MONTH = 3;

// Today as YYYY-MM-DD
const today = new Date().toISOString().slice(0, 10);

// Shared input style
const inputClass =
  "w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100";

export default function EquipmentDetailsPage() {
  const { id } = useParams<{ id: string }>();

  // ---------- State ----------
  const [item, setItem] = useState<EquipmentDetails | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [role, setRole] = useState<string | null>(null);
  const [freeRentalsRemaining, setFreeRentalsRemaining] = useState(
    FREE_RENTALS_PER_MONTH
  );
  const [usageLoading, setUsageLoading] = useState(true);
  const [favorite, setFavorite] = useState(false);

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");

  const [paying, setPaying] = useState(false);
  const [error, setError] = useState("");

  // ---------- 1. Load equipment (public) ----------
  useEffect(() => {
    getEquipmentById(id)
      .then((data) => {
        if (data) setItem(data);
        else setNotFound(true);
      })
      .catch(() => setNotFound(true));
  }, [id]);

  // ---------- 2. Load role, favorite and free rental usage ----------
  useEffect(() => {
    getMe()
      .then(async (me) => {
        setRole(me.role);

        if (me.role === "customer") {
          const [favoriteResult, usageResult] = await Promise.all([
            checkFavorite(id),
            getRentalUsage(),
          ]);
          setFavorite(favoriteResult.favorite);
          setFreeRentalsRemaining(usageResult.remaining);
        }
      })
      .catch(() => setRole(null)) // not logged in = guest
      .finally(() => setUsageLoading(false));
  }, [id]);

  // ---------- 3. Favorite ----------
  async function toggleFavorite() {
    try {
      if (favorite) {
        await removeFavoriteById(id);
        setFavorite(false);
      } else {
        await addFavorite(id);
        setFavorite(true);
      }
    } catch (err) {
      alert(getErrorMessage(err, "Could not update favorite"));
    }
  }

  // ---------- 4. Price preview (the server calculates the real price) ----------
  let days = 0;
  let total = 0;

  if (item && startDate && endDate && endDate >= startDate) {
    days =
      Math.round(
        (new Date(endDate).getTime() - new Date(startDate).getTime()) /
          86400000
      ) + 1;

    const daysPerUnit = DAYS_PER_UNIT[item.rentalType] || 1;
    const units = Math.ceil(days / daysPerUnit);
    total = units * item.rentalPrice * quantity;
  }

  // ---------- 5. Book ----------
  async function handleBook(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (paying) return; // stop double click
    setPaying(true);

    try {
      const res = (await initiatePayment({
        equipmentId: id,
        startDate,
        endDate,
        quantity,
        phone,
        address,
        notes,
      })) as unknown as InitiateResult;

      // Free booking is already confirmed by the server
      if (res.free === true) {
        window.location.href = "/dashboard/customer/rentals";
        return;
      }

      // Paid booking: go to Stripe Checkout
      if (res.paymentUrl) {
        window.location.href = res.paymentUrl;
        return;
      }

      throw new Error("Booking response was incomplete.");
    } catch (err) {
      setError(getErrorMessage(err, "Booking failed"));
      setPaying(false);
    }
  }

  // ---------- 6. Loading and not found ----------
  if (notFound) return <p className="p-6">Equipment not found.</p>;
  if (!item) return <p className="p-6">Loading equipment...</p>;

  // ---------- 7. UI ----------
  return (
    <div className="mx-auto grid max-w-6xl gap-8 p-6 lg:grid-cols-2">
      {/* LEFT: equipment details */}
      <div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.image}
          alt={item.name}
          className="h-80 w-full rounded-xl object-cover"
        />

        <div className="mt-4 flex items-start justify-between gap-4">
          <h1 className="text-2xl font-bold">{item.name}</h1>

          {role === "customer" && (
            <button
              type="button"
              onClick={toggleFavorite}
              className="rounded-lg border px-4 py-2 text-sm font-medium transition hover:border-red-400 hover:bg-red-50 hover:text-red-600"
            >
              {favorite ? "♥ Saved" : "♡ Save"}
            </button>
          )}
        </div>

        <p className="mt-2 text-sm text-gray-500">
          {item.category} • {item.location}
        </p>

        <p className="mt-3 text-xl font-semibold text-orange-600">
          ${item.rentalPrice} / {item.rentalType}
        </p>

        <p className="mt-4 leading-7 text-gray-600">{item.description}</p>

        <ul className="mt-5 grid gap-2 text-sm text-gray-700">
          <li>
            <span className="font-semibold">Brand:</span> {item.brand}
          </li>
          <li>
            <span className="font-semibold">Model:</span> {item.model}
          </li>
          <li>
            <span className="font-semibold">Condition:</span> {item.condition}
          </li>
          <li>
            <span className="font-semibold">In stock:</span> {item.quantity}
          </li>
          {item.ownerName && (
            <li>
              <span className="font-semibold">Owner:</span> {item.ownerName}
            </li>
          )}
        </ul>

        <h2 className="mt-6 font-semibold">Rental Terms</h2>
        <p className="mt-2 text-sm leading-6 text-gray-600">{item.terms}</p>
      </div>

      {/* RIGHT: booking form */}
      <div className="h-fit rounded-xl border bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-gray-900">
          Book This Equipment
        </h2>

        {/* Guest */}
        {role === null && (
          <p className="text-sm text-gray-600">
            Please{" "}
            <Link
              href="/login"
              className="font-semibold text-orange-600 underline hover:text-orange-700"
            >
              log in
            </Link>{" "}
            as a customer to book this equipment.
          </p>
        )}

        {/* Owner or admin */}
        {role !== null && role !== "customer" && (
          <p className="text-sm text-red-600">
            Only customers can book equipment.
          </p>
        )}

        {/* Customer */}
        {role === "customer" && (
          <form onSubmit={handleBook} className="grid gap-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="grid gap-1 text-sm font-medium text-gray-700">
                Start Date
                <input
                  type="date"
                  min={today}
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    // clear end date if it is now before the start date
                    if (endDate && e.target.value > endDate) setEndDate("");
                  }}
                  className={inputClass}
                  required
                />
              </label>

              <label className="grid gap-1 text-sm font-medium text-gray-700">
                End Date
                <input
                  type="date"
                  min={startDate || today}
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className={inputClass}
                  required
                />
              </label>
            </div>

            <label className="grid gap-1 text-sm font-medium text-gray-700">
              Quantity
              <input
                type="number"
                min={1}
                max={item.quantity}
                value={quantity}
                onChange={(e) => {
                  const value = Number(e.target.value);
                  if (value >= 1) setQuantity(Math.min(value, item.quantity));
                }}
                className={inputClass}
                required
              />
            </label>

            <label className="grid gap-1 text-sm font-medium text-gray-700">
              Contact Number
              <input
                type="tel"
                placeholder="Enter your phone number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className={inputClass}
                required
              />
            </label>

            <label className="grid gap-1 text-sm font-medium text-gray-700">
              Delivery Address
              <input
                type="text"
                placeholder="Enter delivery address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className={inputClass}
                required
              />
            </label>

            <label className="grid gap-1 text-sm font-medium text-gray-700">
              Notes (Optional)
              <textarea
                rows={3}
                placeholder="Any additional instructions..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className={inputClass}
              />
            </label>

            {/* Price preview */}
            {total > 0 && (
              <div className="rounded-lg bg-gray-50 p-3 text-sm text-gray-700">
                <p>
                  Rental duration:{" "}
                  <span className="font-semibold">{days} day(s)</span>
                </p>
                <p className="mt-1">
                  Quantity: <span className="font-semibold">{quantity}</span>
                </p>
                <p className="mt-2 text-base font-bold text-gray-900">
                  Estimated Total: ${total.toFixed(2)}
                </p>
              </div>
            )}

            {/* Free rental status */}
            {!usageLoading && (
              <div className="rounded-lg border border-orange-200 bg-orange-50 p-3 text-sm text-orange-900">
                <p className="font-semibold">
                  Free rentals remaining this month: {freeRentalsRemaining} /{" "}
                  {FREE_RENTALS_PER_MONTH}
                </p>
                <p className="mt-1">
                  {freeRentalsRemaining > 0
                    ? "You can book this equipment using your free rental."
                    : "Your free rentals are used. Payment is required to book."}
                </p>
              </div>
            )}

            {error && (
              <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={
                paying ||
                usageLoading ||
                !startDate ||
                !endDate ||
                endDate < startDate ||
                quantity < 1
              }
              className="w-full rounded-lg bg-orange-500 px-4 py-3 font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {paying
                ? "Processing Booking..."
                : usageLoading
                  ? "Checking Free Rentals..."
                  : freeRentalsRemaining > 0
                    ? `Book Free Rental (${freeRentalsRemaining} left)`
                    : "Pay & Book"}
            </button>

            {!usageLoading && freeRentalsRemaining === 0 && (
              <p className="text-center text-xs text-gray-500">
                You will be redirected to Stripe Checkout to complete payment.
              </p>
            )}
          </form>
        )}
      </div>
    </div>
  );
}