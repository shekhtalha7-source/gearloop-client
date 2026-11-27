"use client";

// One form used by both "Add Equipment" and "Edit Equipment" pages.
import { useState } from "react";
import {
  CATEGORIES,
  RENTAL_TYPES,
  EquipmentInput,
} from "@/lib/api/owner";
import { getErrorMessage } from "@/lib/utils";

type Props = {
  initial?: Partial<EquipmentInput>; // filled values (edit mode)
  submitLabel: string; // button text
  onSubmit: (data: EquipmentInput) => Promise<void>; // parent saves the data
};

const inputClass = "w-full rounded border px-3 py-2";

export default function EquipmentForm({ initial, submitLabel, onSubmit }: Props) {
  // Form state. Numbers are kept as text while typing.
  const [form, setForm] = useState({
    name: initial?.name ?? "",
    description: initial?.description ?? "",
    category: initial?.category ?? CATEGORIES[0],
    location: initial?.location ?? "",
    rentalPrice: String(initial?.rentalPrice ?? ""),
    rentalType: initial?.rentalType ?? RENTAL_TYPES[0],
    quantity: String(initial?.quantity ?? "1"),
    condition: initial?.condition ?? "",
    brand: initial?.brand ?? "",
    model: initial?.model ?? "",
    image: initial?.image ?? "",
    terms: initial?.terms ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Update one field
  const set = (key: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm((prev) => ({ ...prev, [key]: e.target.value }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      // Turn text numbers into real numbers before sending
      await onSubmit({
        ...form,
        rentalPrice: Number(form.rentalPrice),
        quantity: Number(form.quantity),
      });
    } catch (err) {
      setError(getErrorMessage(err, "Failed to save equipment"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid max-w-2xl gap-4">
      <input className={inputClass} placeholder="Name" value={form.name} onChange={set("name")} required />

      <textarea className={inputClass} rows={3} placeholder="Description" value={form.description} onChange={set("description")} required />

      <div className="grid gap-4 sm:grid-cols-2">
        <select className={inputClass} value={form.category} onChange={set("category")}>
          {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <input className={inputClass} placeholder="Location" value={form.location} onChange={set("location")} required />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <input className={inputClass} type="number" min="0.01" step="0.01" placeholder="Price (USD)" value={form.rentalPrice} onChange={set("rentalPrice")} required />
        <select className={inputClass} value={form.rentalType} onChange={set("rentalType")}>
          {RENTAL_TYPES.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <input className={inputClass} type="number" min="1" step="1" placeholder="Quantity" value={form.quantity} onChange={set("quantity")} required />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <input className={inputClass} placeholder="Brand" value={form.brand} onChange={set("brand")} required />
        <input className={inputClass} placeholder="Model" value={form.model} onChange={set("model")} required />
        <input className={inputClass} placeholder="Condition (e.g. Like new)" value={form.condition} onChange={set("condition")} required />
      </div>

      <input className={inputClass} type="url" placeholder="Image URL" value={form.image} onChange={set("image")} required />

      <textarea className={inputClass} rows={3} placeholder="Rental terms" value={form.terms} onChange={set("terms")} required />

      {error && <p className="text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={saving}
        className="rounded bg-black px-4 py-2 text-white disabled:opacity-50"
      >
        {saving ? "Saving..." : submitLabel}
      </button>
    </form>
  );
}