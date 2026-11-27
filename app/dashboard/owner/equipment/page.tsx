"use client";

// Owner sees all own items with status. Can edit or delete.
import { useEffect, useState } from "react";
import Link from "next/link";
import { getMyEquipment, deleteEquipment, OwnerEquipment } from "@/lib/api/owner";
import { getErrorMessage } from "@/lib/utils";

// Badge colors for each status
const badge = {
  pending: "bg-yellow-100 text-yellow-700",
  approved: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
};

export default function MyEquipmentPage() {
  const [items, setItems] = useState<OwnerEquipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load own equipment once
  useEffect(() => {
    getMyEquipment()
      .then(setItems)
      .catch((e) => setError(getErrorMessage(e, "Failed to load equipment")))
      .finally(() => setLoading(false));
  }, []);

  // Delete after confirm, then remove from the list
  async function handleDelete(id: string) {
    if (!confirm("Delete this equipment?")) return;
    try {
      await deleteEquipment(id);
      setItems((prev) => prev.filter((i) => i._id !== id));
    } catch (e) {
      alert(getErrorMessage(e, "Failed to delete"));
    }
  }

  return (
    <div className="p-6">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">My Equipment</h1>
        <Link
          href="/dashboard/owner/equipment/new"
          className="rounded bg-black px-4 py-2 text-white"
        >
          Add Equipment
        </Link>
      </div>

      {loading && <p>Loading...</p>}
      {error && <p className="text-red-600">{error}</p>}
      {!loading && !error && items.length === 0 && <p>You have no equipment yet.</p>}

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <tbody>
            {items.map((item) => (
              <tr key={item._id} className="border-b">
                <td className="p-2">
                  <img src={item.image} alt={item.name} className="h-14 w-14 rounded object-cover" />
                </td>
                <td className="p-2">
                  <p className="font-medium">{item.name}</p>
                  <p className="text-sm text-gray-500">{item.category}</p>
                </td>
                <td className="p-2">
                  ${item.rentalPrice} / {item.rentalType}
                </td>
                <td className="p-2">Qty: {item.quantity}</td>
                <td className="p-2">
                  <span className={`rounded px-2 py-1 text-xs capitalize ${badge[item.status]}`}>
                    {item.status}
                  </span>
                </td>
                <td className="p-2">
                  <div className="flex gap-2">
                    <Link
                      href={`/dashboard/owner/equipment/${item._id}/edit`}
                      className="rounded border px-3 py-1"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(item._id)}
                      className="rounded bg-red-600 px-3 py-1 text-white"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}