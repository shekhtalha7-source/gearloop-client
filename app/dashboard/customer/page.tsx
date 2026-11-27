"use client";

// Customer home: small numbers and a form to write a review.
import { useEffect, useState } from "react";
import { getMyBookings, getFavorites, addReview } from "@/lib/api/customer";
import { getErrorMessage } from "@/lib/utils";

export default function CustomerOverviewPage() {
  const [totalRentals, setTotalRentals] = useState(0);
  const [activeRentals, setActiveRentals] = useState(0);
  const [favoritesCount, setFavoritesCount] = useState(0);
  const [error, setError] = useState("");

  // Review form state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState("");

  // Load both lists at the same time
  useEffect(() => {
    Promise.all([getMyBookings(1, 50), getFavorites()])
      .then(([bookings, favorites]) => {
        setTotalRentals(bookings.total);
        // "Active" = still Confirmed (counted from the latest 50)
        setActiveRentals(
          bookings.items.filter((b) => b.bookingStatus === "Confirmed").length
        );
        setFavoritesCount(favorites.length);
      })
      .catch((e) => setError(getErrorMessage(e, "Failed to load dashboard")));
  }, []);

  // Send the review to the server
  async function handleReview(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    setSending(true);
    try {
      await addReview(rating, comment);
      setComment("");
      setMessage("Thank you! Your review was added.");
    } catch (err) {
      setMessage(getErrorMessage(err, "Failed to add review"));
    } finally {
      setSending(false);
    }
  }

  const cards = [
    { label: "Total Rentals", value: totalRentals },
    { label: "Active Rentals", value: activeRentals },
    { label: "Favorites", value: favoritesCount },
  ];

  return (
    <div className="p-6">
      <h1 className="mb-6 text-2xl font-bold">My Dashboard</h1>

      {error && <p className="mb-4 text-red-600">{error}</p>}

      <div className="mb-10 grid gap-4 sm:grid-cols-3">
        {cards.map((c) => (
          <div key={c.label} className="rounded-lg border p-4">
            <p className="text-sm text-gray-500">{c.label}</p>
            <p className="mt-1 text-2xl font-bold">{c.value}</p>
          </div>
        ))}
      </div>

      <h2 className="mb-3 text-lg font-semibold">Write a Review</h2>

      <form onSubmit={handleReview} className="grid max-w-md gap-3">
        <select
          value={rating}
          onChange={(e) => setRating(Number(e.target.value))}
          className="rounded border px-3 py-2"
        >
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={n}>
              {n} star{n > 1 ? "s" : ""}
            </option>
          ))}
        </select>

        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={3}
          minLength={5}
          placeholder="Tell us about your experience"
          className="rounded border px-3 py-2"
          required
        />

        <button
          type="submit"
          disabled={sending}
          className="rounded bg-black px-4 py-2 text-white disabled:opacity-50"
        >
          {sending ? "Sending..." : "Submit Review"}
        </button>

        {message && <p className="text-sm">{message}</p>}
      </form>
    </div>
  );
}