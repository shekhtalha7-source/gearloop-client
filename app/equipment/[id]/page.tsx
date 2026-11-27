"use client";

// ======================================================
// Equipment Details Page
// Customer equipment details দেখতে পারবে,
// Favorite করতে পারবে এবং Rental Booking করতে পারবে.
//
// প্রথম ৩টি rental free হলে backend confirm করবে।
// Free limit শেষ হলে Stripe Checkout-এ যাবে।
// ======================================================

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

import { getEquipmentById } from "@/lib/api/equipment";

import {
  EquipmentDetails,
  getMe,
  checkFavorite,
  addFavorite,
  removeFavoriteById,
  initiatePayment,
  getRentalUsage,
} from "@/lib/api/booking";

import { getErrorMessage } from "@/lib/utils";

// প্রতিটি rental price কত দিনের জন্য
const DAYS_PER_UNIT = {
  Daily: 1,
  Weekly: 7,
  Monthly: 30,
};

// আজকের তারিখ YYYY-MM-DD format-এ
const today = new Date().toISOString().slice(0, 10);

export default function EquipmentDetailsPage() {
  // URL থেকে equipment ID নেওয়া
  const { id } = useParams<{ id: string }>();

  // ================================================
  // States
  // ================================================

  // Equipment details
  const [item, setItem] = useState<EquipmentDetails | null>(null);

  // Equipment পাওয়া না গেলে
  const [notFound, setNotFound] = useState(false);

  // User role: customer, owner, admin অথবা guest
  const [role, setRole] = useState<string | null>(null);

  // এই মাসে কতটি free rental বাকি
  const [freeRentalsRemaining, setFreeRentalsRemaining] = useState(3);

  // Free rental usage load হচ্ছে কি না
  const [usageLoading, setUsageLoading] = useState(true);

  // Favorite status
  const [favorite, setFavorite] = useState(false);

  // Booking form states
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");

  // Booking/payment processing হচ্ছে কি না
  const [paying, setPaying] = useState(false);

  // Error message
  const [error, setError] = useState("");

  // ================================================
  // 1. Load Equipment Details
  // Equipment public, তাই login ছাড়াও দেখা যাবে
  // ================================================

  useEffect(() => {
    getEquipmentById(id)
      .then((data) => {
        if (!data) {
          setNotFound(true);
        } else {
          setItem(data);
        }
      })
      .catch(() => {
        setNotFound(true);
      });
  }, [id]);

  // ================================================
  // 2. Check User Role, Favorite and Free Rental Usage
  // ================================================

  useEffect(() => {
    setUsageLoading(true);

    getMe()
      .then(async (me) => {
        // User role save করা
        setRole(me.role);

        // শুধু customer rental করতে পারবে
        if (me.role === "customer") {
          // Favorite এবং free rental usage একসাথে load
          const [favoriteResult, usageResult] = await Promise.all([
            checkFavorite(id),
            getRentalUsage(),
          ]);

          setFavorite(favoriteResult.favorite);

          // এই মাসে কতটি free rental বাকি
          setFreeRentalsRemaining(usageResult.remaining);
        }
      })
      .catch(() => {
        // Login না থাকলে guest হিসেবে ধরা হবে
        setRole(null);
      })
      .finally(() => {
        setUsageLoading(false);
      });
  }, [id]);

  // ================================================
  // 3. Add or Remove Favorite
  // ================================================

  async function toggleFavorite() {
    try {
      if (favorite) {
        // আগে Favorite করা থাকলে remove
        await removeFavoriteById(id);
        setFavorite(false);
      } else {
        // Favorite না থাকলে add
        await addFavorite(id);
        setFavorite(true);
      }
    } catch (err) {
      alert(getErrorMessage(err, "Could not update favorite"));
    }
  }

  // ================================================
  // 4. Calculate Booking Price Preview
  // Frontend শুধু preview দেখায়।
  // আসল price backend আবার calculate করবে।
  // ================================================

  let days = 0;
  let total = 0;

  if (item && startDate && endDate && endDate >= startDate) {
    // Start date থেকে end date পর্যন্ত দিনের হিসাব
    days =
      Math.round(
        (new Date(endDate).getTime() -
          new Date(startDate).getTime()) /
          86400000
      ) + 1;

    // Rental type অনুযায়ী price unit
    const daysPerUnit =
      DAYS_PER_UNIT[
        item.rentalType as keyof typeof DAYS_PER_UNIT
      ] || 1;

    // কতটি price unit লাগবে
    const units = Math.ceil(days / daysPerUnit);

    // মোট price
    total = units * item.rentalPrice * quantity;
  }

  // ================================================
  // 5. Book Equipment
  //
  // Free booking:
  // Backend booking confirm করবে।
  // তারপর My Rentals page-এ যাবে।
  //
  // Paid booking:
  // Stripe Checkout URL পাবে।
  // তারপর Stripe payment page-এ যাবে।
  // ================================================

  async function handleBook(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");

    // Double click আটকানো
    if (paying) return;

    setPaying(true);

    try {
      // Backend-এ booking request পাঠানো
      const res = await initiatePayment({
        equipmentId: id,
        startDate,
        endDate,
        quantity,
        phone,
        address,
        notes,
      });

      // ----------------------------------------------
      // Free booking confirmed
      // ----------------------------------------------

      if (res.free === true) {
        // Backend free booking create করেছে
        // Customer My Rentals page-এ যাবে
        window.location.href = "/dashboard/customer/rentals";
        return;
      }

      // ----------------------------------------------
      // Paid booking: Stripe Checkout
      // ----------------------------------------------

      if (res.paymentUrl) {
        // Stripe Checkout page-এ redirect
        window.location.href = res.paymentUrl;
        return;
      }

      // Backend থেকে unexpected response
      throw new Error("Booking response was incomplete.");
    } catch (err) {
      // Error হলে user-কে দেখানো
      setError(getErrorMessage(err, "Booking failed"));

      // Button আবার enable হবে
      setPaying(false);
    }
  }

  // ================================================
  // 6. Loading and Not Found
  // ================================================

  if (notFound) {
    return (
      <p className="p-6">
        Equipment not found.
      </p>
    );
  }

  if (!item) {
    return (
      <p className="p-6">
        Loading equipment...
      </p>
    );
  }

  // Input field-এর common style
  const inputClass =
    "w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100";

  // ================================================
  // 7. Page UI
  // ================================================

  return (
    <div className="mx-auto grid max-w-6xl gap-8 p-6 lg:grid-cols-2">

      {/* ==========================================
          LEFT SIDE: Equipment Details
      ========================================== */}

      <div>
        {/* Equipment Image */}
        <img
          src={item.image}
          alt={item.name}
          className="h-80 w-full rounded-xl object-cover"
        />

        {/* Equipment name and Favorite button */}
        <div className="mt-4 flex items-start justify-between gap-4">
          <h1 className="text-2xl font-bold">
            {item.name}
          </h1>

          {/* Favorite button শুধু customer দেখবে */}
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

        {/* Category and location */}
        <p className="mt-2 text-sm text-gray-500">
          {item.category} • {item.location}
        </p>

        {/* Rental price */}
        <p className="mt-3 text-xl font-semibold text-orange-600">
          ${item.rentalPrice} / {item.rentalType}
        </p>

        {/* Description */}
        <p className="mt-4 leading-7 text-gray-600">
          {item.description}
        </p>

        {/* Equipment information */}
        <ul className="mt-5 grid gap-2 text-sm text-gray-700">
          <li>
            <span className="font-semibold">Brand:</span>{" "}
            {item.brand}
          </li>

          <li>
            <span className="font-semibold">Model:</span>{" "}
            {item.model}
          </li>

          <li>
            <span className="font-semibold">Condition:</span>{" "}
            {item.condition}
          </li>

          <li>
            <span className="font-semibold">In stock:</span>{" "}
            {item.quantity}
          </li>

          {item.ownerName && (
            <li>
              <span className="font-semibold">Owner:</span>{" "}
              {item.ownerName}
            </li>
          )}
        </ul>

        {/* Rental terms */}
        <h2 className="mt-6 font-semibold">
          Rental Terms
        </h2>

        <p className="mt-2 text-sm leading-6 text-gray-600">
          {item.terms}
        </p>
      </div>

      {/* ==========================================
          RIGHT SIDE: Booking Form
      ========================================== */}

      <div className="h-fit rounded-xl border bg-white p-5 shadow-sm">

        <h2 className="mb-4 text-lg font-semibold text-gray-900">
          Book This Equipment
        </h2>

        {/* ----------------------------------------
            Guest user
        ---------------------------------------- */}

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

        {/* ----------------------------------------
            Owner or Admin
        ---------------------------------------- */}

        {role !== null && role !== "customer" && (
          <p className="text-sm text-red-600">
            Only customers can book equipment.
          </p>
        )}

        {/* ----------------------------------------
            Customer Booking Form
        ---------------------------------------- */}

        {role === "customer" && (
          <form
            onSubmit={handleBook}
            className="grid gap-4"
          >

            {/* Start date and End date */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

              {/* Start date */}
              <label className="grid gap-1 text-sm font-medium text-gray-700">
                Start Date

                <input
                  type="date"
                  min={today}
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);

                    // Start date বদলালে invalid end date clear
                    if (
                      endDate &&
                      e.target.value > endDate
                    ) {
                      setEndDate("");
                    }
                  }}
                  className={inputClass}
                  required
                />
              </label>

              {/* End date */}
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

            {/* Quantity */}
            <label className="grid gap-1 text-sm font-medium text-gray-700">
              Quantity

              <input
                type="number"
                min={1}
                max={item.quantity}
                value={quantity}
                onChange={(e) => {
                  const value = Number(e.target.value);

                  // Quantity 1-এর কম হতে পারবে না
                  if (value >= 1) {
                    setQuantity(
                      Math.min(value, item.quantity)
                    );
                  }
                }}
                className={inputClass}
                required
              />
            </label>

            {/* Contact number */}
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

            {/* Delivery address */}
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

            {/* Optional notes */}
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

            {/* --------------------------------------
                Total Price Preview
            -------------------------------------- */}

            {total > 0 && (
              <div className="rounded-lg bg-gray-50 p-3 text-sm text-gray-700">
                <p>
                  Rental duration:{" "}
                  <span className="font-semibold">
                    {days} day(s)
                  </span>
                </p>

                <p className="mt-1">
                  Quantity:{" "}
                  <span className="font-semibold">
                    {quantity}
                  </span>
                </p>

                <p className="mt-2 text-base font-bold text-gray-900">
                  Estimated Total: ${total.toFixed(2)}
                </p>
              </div>
            )}

            {/* --------------------------------------
                Monthly Free Rental Status
            -------------------------------------- */}

            {!usageLoading && (
              <div className="rounded-lg border border-orange-200 bg-orange-50 p-3 text-sm text-orange-900">

                <p className="font-semibold">
                  Free rentals remaining this month:{" "}
                  {freeRentalsRemaining} / 3
                </p>

                {freeRentalsRemaining > 0 ? (
                  <p className="mt-1">
                    You can book this equipment using your free rental.
                  </p>
                ) : (
                  <p className="mt-1">
                    Your free rentals are used. Payment is required to book.
                  </p>
                )}
              </div>
            )}

            {/* --------------------------------------
                Error Message
            -------------------------------------- */}

            {error && (
              <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {error}
              </p>
            )}

            {/* --------------------------------------
                Booking Button
            -------------------------------------- */}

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

            {/* Button-এর নিচে payment information */}
            {!usageLoading &&
              freeRentalsRemaining === 0 && (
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