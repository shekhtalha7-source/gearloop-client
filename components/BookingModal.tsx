"use client";

// Popup form to book equipment. After "Confirm", the user goes to Stripe.
import { useState } from "react";
import { EquipmentDetails, initiatePayment } from "@/lib/api/booking";
import { getErrorMessage } from "@/lib/utils";

// How many days one price unit covers (same as the server)
const DAYS_PER_UNIT = { Daily: 1, Weekly: 7, Monthly: 30 };
const today = new Date().toISOString().slice(0, 10);
const inputClass = "w-full rounded border px-3 py-2";

export default function BookingModal({
  item,
  onClose,
}: {
  item: EquipmentDetails;
  onClose: () => void;
}) {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState("");

  // Price preview only. The server calculates the real price again.
  let days = 0;
  let total = 0;
  if (startDate && endDate && endDate >= startDate) {
    days =
      Math.round(
        (new Date(endDate).getTime() - new Date(startDate).getTime()) / 86400000
      ) + 1;
    total = Math.ceil(days / DAYS_PER_UNIT[item.rentalType]) * item.rentalPrice * quantity;
  }

  // Check availability on the server, create the payment, go to Stripe
  async function handleConfirm(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setPaying(true);
    try {
      const res = await initiatePayment({
        equipmentId: item._id,
        startDate,
        endDate,
        quantity,
        phone,
        address,
        notes,
      });
      window.location.href = res.paymentUrl;
    } catch (err) {
      setError(getErrorMessage(err, "Payment failed"));
      setPaying(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg bg-white p-6 text-[#111111]">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold">Book {item.name}</h2>
          <button onClick={onClose} aria-label="Close" className="text-2xl leading-none">
            ×
          </button>
        </div>

        <form onSubmit={handleConfirm} className="grid gap-3">
          <div className="grid grid-cols-2 gap-3">
            <label className="text-sm">
              Start date
              <input type="date" min={today} value={startDate} onChange={(e) => setStartDate(e.target.value)} className={inputClass} required />
            </label>
            <label className="text-sm">
              End date
              <input type="date" min={startDate || today} value={endDate} onChange={(e) => setEndDate(e.target.value)} className={inputClass} required />
            </label>
          </div>

          <label className="text-sm">
            Quantity (max {item.quantity})
            <input type="number" min={1} max={item.quantity} value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} className={inputClass} required />
          </label>

          <input className={inputClass} placeholder="Contact number" value={phone} onChange={(e) => setPhone(e.target.value)} required />
          <input className={inputClass} placeholder="Delivery address" value={address} onChange={(e) => setAddress(e.target.value)} required />
          <textarea className={inputClass} rows={2} placeholder="Additional notes (optional)" value={notes} onChange={(e) => setNotes(e.target.value)} />

          {total > 0 && (
            <p className="font-semibold">
              {days} day(s) • Total: ${total.toFixed(2)}
            </p>
          )}
          {error && <p className="text-red-600">{error}</p>}

          <button type="submit" disabled={paying} className="btn-brand disabled:opacity-50">
            {paying ? "Redirecting to payment..." : "Confirm & Pay"}
          </button>
        </form>
      </div>
    </div>
  );
}