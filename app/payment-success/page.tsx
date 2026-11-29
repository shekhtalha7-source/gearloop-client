"use client";

// Shown after Stripe payment. Waits for the webhook to create the booking.
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, CalendarDays, Package, Hash, Loader2, Clock } from "lucide-react";
import { getBookingBySession } from "@/lib/api/booking";

type Booking = Awaited<ReturnType<typeof getBookingBySession>>;

// Show date like 24/11/2026
const fmt = (d: string) => new Date(d).toLocaleDateString("en-GB");

// One row of information (icon + label + value)
function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <span className="flex items-center gap-2 text-sm text-gray-400">
        <Icon className="h-4 w-4 text-[#f28c28]" />
        {label}
      </span>
      <span className="text-right text-sm font-medium text-white">{value}</span>
    </div>
  );
}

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

  // Card wrapper used by every state
  const card = "w-full max-w-md rounded-2xl border border-white/10 bg-neutral-900 p-8 text-center shadow-xl";

  if (!sessionId) {
    return (
      <div className={card}>
        <p className="text-gray-300">Missing payment information.</p>
      </div>
    );
  }

  // Loading
  if (!booking && !failed) {
    return (
      <div className={card}>
        <Loader2 className="mx-auto h-10 w-10 animate-spin text-[#f28c28]" />
        <h1 className="mt-4 text-xl font-bold text-white">Confirming your booking...</h1>
        <p className="mt-1 text-sm text-gray-400">Please do not close this page.</p>
      </div>
    );
  }

  // Took too long
  if (failed) {
    return (
      <div className={card}>
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-yellow-500/15">
          <Clock className="h-9 w-9 text-yellow-500" />
        </div>
        <h1 className="mt-5 text-xl font-bold text-white">Almost there</h1>
        <p className="mt-2 text-sm text-gray-400">
          Your payment went through, but the booking is taking longer than usual.
          Please check My Bookings in a minute.
        </p>
        <Link
          href="/dashboard/customer/my-booking"
          className="mt-6 inline-block rounded-lg bg-[#f28c28] px-5 py-3 text-sm font-semibold text-black transition hover:opacity-90"
        >
          Go to My Bookings
        </Link>
      </div>
    );
  }

  // Success (booking is loaded here)
  return (
    <div className={card}>
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-500/15">
        <CheckCircle2 className="h-9 w-9 text-green-500" />
      </div>

      <h1 className="mt-5 text-2xl font-bold text-white">Booking confirmed!</h1>
      <p className="mt-1 text-sm text-gray-400">Thank you. Your payment was successful.</p>

      <div className="mt-6 divide-y divide-white/10 rounded-xl border border-white/10 bg-black/30 px-4 text-left">
        <InfoRow icon={Package} label="Equipment" value={booking!.equipmentName} />
        <InfoRow
          icon={CalendarDays}
          label="Dates"
          value={`${fmt(booking!.startDate)} - ${fmt(booking!.endDate)}`}
        />
        <InfoRow
          icon={Hash}
          label="Duration"
          value={`${booking!.days} day${booking!.days > 1 ? "s" : ""} · Qty ${booking!.quantity}`}
        />
      </div>

      <div className="mt-5 flex items-center justify-between rounded-xl bg-green-500/10 px-4 py-3">
        <span className="text-sm text-green-400">Amount paid</span>
        <span className="text-xl font-bold text-green-400">${booking!.totalAmount}</span>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Link
          href="/dashboard/customer/my-booking"
          className="flex-1 rounded-lg bg-[#f28c28] px-4 py-3 text-sm font-semibold text-black transition hover:opacity-90"
        >
          View My Bookings
        </Link>
        <Link
          href="/equipment"
          className="flex-1 rounded-lg border border-white/20 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
        >
          Browse More
        </Link>
      </div>
    </div>
  );
}

// useSearchParams needs Suspense in Next.js
export default function PaymentSuccessPage() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4 py-12">
      <Suspense fallback={<p className="text-gray-300">Loading...</p>}>
        <SuccessContent />
      </Suspense>
    </div>
  );
}