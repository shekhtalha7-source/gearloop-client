"use client";

// Shown after Stripe payment. Waits for the webhook to create the booking.
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { getBookingBySession } from "@/lib/api/booking";

type Booking = Awaited<ReturnType<typeof getBookingBySession>>;

// Show date like 24/11/2026
const fmt = (d: string) => new Date(d).toLocaleDateString("en-GB");

function SuccessContent() {
  const sessionId = useSearchParams().get("session_id");
  const [booking, setBooking] = useState<Booking | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!sessionId) return;

    let tries = 0;
    let stopped = false;

    // Ask every 2 seconds, up to 10 times (the webhook can be late)
    async function check() {
      try {
        const data = await getBookingBySession(sessionId as string);
        if (!stopped) setBooking(data);
      } catch {
        tries += 1;
        if (tries >= 10) {
          if (!stopped) setFailed(true);
        } else {
          setTimeout(check, 2000);
        }
      }
    }

    check();
    return () => {
      stopped = true;
    };
  }, [sessionId]);

  if (!sessionId) return <p className="p-6">Missing payment information.</p>;

  return (
    <div className="mx-auto max-w-lg p-6 text-center">
      {!booking && !failed && <p>Confirming your booking...</p>}

      {failed && (
        <div>
          <p className="mb-4">
            Your payment went through, but the booking is taking longer than
            usual. Please check My Rentals in a minute.
          </p>
          <Link href="/dashboard/customer/rentals" className="underline">
            Go to My Rentals
          </Link>
        </div>
      )}

      {booking && (
        <div className="rounded-lg border p-6">
          <h1 className="mb-2 text-2xl font-bold">Booking confirmed!</h1>
          <p className="font-medium">{booking.equipmentName}</p>
          <p className="text-sm text-gray-500">
            {fmt(booking.startDate)} - {fmt(booking.endDate)} ({booking.days}{" "}
            day{booking.days > 1 ? "s" : ""}) • Qty {booking.quantity}
          </p>
          <p className="mt-2 text-lg">Paid: ${booking.totalAmount}</p>

          <Link
            href="/dashboard/customer/rentals"
            className="mt-4 inline-block rounded bg-black px-4 py-2 text-white"
          >
            View My Rentals
          </Link>
        </div>
      )}
    </div>
  );
}

// useSearchParams needs Suspense in Next.js
export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<p className="p-6">Loading...</p>}>
      <SuccessContent />
    </Suspense>
  );
}