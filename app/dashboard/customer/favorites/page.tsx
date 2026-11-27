"use client";

// Customer favorites in a table. Actions: View Details, Remove.
import { useEffect, useState } from "react";
import Link from "next/link";
import { getFavorites, removeFavorite, FavoriteItem } from "@/lib/api/customer";
import { getErrorMessage } from "@/lib/utils";

export default function FavoritesPage() {
  const [items, setItems] = useState<FavoriteItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load favorites once
  useEffect(() => {
    getFavorites()
      .then(setItems)
      .catch((e) => setError(getErrorMessage(e, "Failed to load favorites")))
      .finally(() => setLoading(false));
  }, []);

  // Remove on the server, then remove the row
  async function handleRemove(equipmentId: string) {
    try {
      await removeFavorite(equipmentId);
      setItems((prev) => prev.filter((f) => f.equipmentId !== equipmentId));
    } catch (e) {
      alert(getErrorMessage(e, "Failed to remove favorite"));
    }
  }

  return (
    <div className="p-6">
      <h1 className="mb-4 text-2xl font-bold">Favorites</h1>

      {loading && <p>Loading...</p>}
      {error && <p className="text-red-600">{error}</p>}
      {!loading && !error && items.length === 0 && <p>No favorites yet.</p>}

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <tbody>
            {items.map(({ _id, equipmentId, equipment }) => (
              <tr key={_id} className="border-b">
                <td className="p-2">
                  <img src={equipment.image} alt={equipment.name} className="h-14 w-14 rounded object-cover" />
                </td>
                <td className="p-2">
                  <p className="font-medium">{equipment.name}</p>
                  <p className="text-sm text-gray-500">{equipment.category}</p>
                </td>
                <td className="p-2">{equipment.location}</td>
                <td className="p-2">
                  ${equipment.rentalPrice} / {equipment.rentalType}
                </td>
                <td className="p-2">
                  <div className="flex gap-2">
                    <Link href={`/equipment/${equipmentId}`} className="btn-brand">
                      View Details
                    </Link>
                    <button onClick={() => handleRemove(equipmentId)} className="rounded border px-3 py-1 text-red-600">
                      Remove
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