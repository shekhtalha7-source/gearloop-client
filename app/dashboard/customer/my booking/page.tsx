"use client";

// Customer: my bookings with a details dialog and a cancel button
import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { getErrorMessage } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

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
  ownerName?: string;
  customerPhone?: string;
  address?: string;
  notes?: string;
  createdAt?: string;
};

type BookingResponse = { total: number; items: Booking[] };

// Badge colors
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

// One line: label on the left, value on the right
function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 border-b border-white/10 pb-2">
      <span className="text-gray-400">{label}</span>
      <span className="text-right font-medium">{value}</span>
    </div>
  );
}

// Small colored badge
function Badge({ text, color }: { text: string; color: string }) {
  return (
    <span className={`rounded px-2 py-1 text-xs font-semibold text-white ${color}`}>
      {text}
    </span>
  );
}

// ------------------------------------------------------------------
// Cancel button + confirm dialog (NOT exported: only used in this file)
// ------------------------------------------------------------------
type CancelProps = {
  booking: Booking;
  onCancelled: (id: string) => void;
};

function CancelBookingButton({ booking, onCancelled }: CancelProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Only confirmed FREE bookings can be cancelled for now
  // (PAID ones need a Stripe refund, which is not built yet).
  // To allow paid ones too, remove the paymentStatus check.
  if (booking.bookingStatus !== "Confirmed" || booking.paymentStatus === "PAID") {
    return null;
  }

  const handleCancel = async (e: React.MouseEvent) => {
    e.preventDefault(); // keep the dialog open until the request finishes
    setLoading(true);
    setError("");

    try {
      await api(`/bookings/${booking._id}/cancel`, { method: "PATCH" });
      setOpen(false);
      onCancelled(booking._id); // tell the page to update this row
    } catch (err) {
      setError(getErrorMessage(err, "Could not cancel booking"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <button className="ml-2 rounded-md bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700">
          Cancel
        </button>
      </AlertDialogTrigger>

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Cancel this booking?</AlertDialogTitle>
          <AlertDialogDescription>
            {booking.equipmentName} ({booking.days} day(s)) will be cancelled.
            This cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>Keep booking</AlertDialogCancel>
          <AlertDialogAction onClick={handleCancel} disabled={loading}>
            {loading ? "Cancelling..." : "Yes, cancel it"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

// ------------------------------------------------------------------
// The page (the ONLY default export)
// ------------------------------------------------------------------
export default function MyBookingPage() {
  const [items, setItems] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // The booking shown in the details dialog (null = closed)
  const [selected, setSelected] = useState<Booking | null>(null);

  // Load my bookings once
  useEffect(() => {
    api<BookingResponse>("/bookings/mine?page=1&limit=50")
      .then((data) => setItems(data.items))
      .catch((e) => setError(getErrorMessage(e, "Failed to load bookings")))
      .finally(() => setLoading(false));
  }, []);

  // After a cancel, flip that row to "Cancelled" without reloading
  const handleCancelled = (id: string) => {
    setItems((list) =>
      list.map((b) => (b._id === id ? { ...b, bookingStatus: "Cancelled" } : b))
    );
  };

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
                <td className="p-2">{b.totalAmount > 0 ? `$${b.totalAmount}` : "FREE"}</td>
                <td className="p-2">
                  <Badge text={b.paymentStatus} color={paymentColor[b.paymentStatus] || "bg-gray-600"} />
                </td>
                <td className="p-2">
                  <Badge text={b.bookingStatus} color={bookingColor[b.bookingStatus] || "bg-gray-600"} />
                </td>
                <td className="p-2">
                  {/* Opens the details dialog instead of leaving the page */}
                  <button onClick={() => setSelected(b)} className="btn-brand">
                    View
                  </button>

                  {/* Cancel button: each row gets its own dialog state */}
                  <CancelBookingButton booking={b} onCancelled={handleCancelled} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Booking details dialog */}
      <Dialog open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent>
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle>{selected.equipmentName}</DialogTitle>
                <DialogDescription>
                  Booking #{selected._id.slice(-6).toUpperCase()}
                </DialogDescription>
              </DialogHeader>

              {selected.equipmentImage && (
                <img
                  src={selected.equipmentImage}
                  alt={selected.equipmentName}
                  className="h-40 w-full rounded object-cover"
                />
              )}

              <div className="space-y-2 text-sm">
                <Row
                  label="Dates"
                  value={`${formatDate(selected.startDate)} - ${formatDate(selected.endDate)} (${selected.days} days)`}
                />
                <Row label="Quantity" value={String(selected.quantity)} />
                <Row
                  label="Total"
                  value={selected.totalAmount > 0 ? `$${selected.totalAmount}` : "FREE"}
                />
                <Row label="Payment" value={selected.paymentStatus} />
                <Row label="Status" value={selected.bookingStatus} />
                {selected.ownerName && <Row label="Owner" value={selected.ownerName} />}
                {selected.customerPhone && <Row label="Phone" value={selected.customerPhone} />}
                {selected.address && <Row label="Address" value={selected.address} />}
                {selected.notes && <Row label="Notes" value={selected.notes} />}
                {selected.createdAt && <Row label="Booked on" value={formatDate(selected.createdAt)} />}
              </div>

              <div className="flex gap-2">
                <Link href={`/equipment/${selected.equipmentId}`} className="btn-brand">
                  View Equipment
                </Link>
                <Button variant="outline" onClick={() => setSelected(null)}>
                  Close
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}