"use client";

// Customer favorites in a table. Actions: View Details, Remove (with confirm dialog).
import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { getFavorites, removeFavorite, FavoriteItem } from "@/lib/api/customer";
import { getErrorMessage } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function FavoritesPage() {
  const [items, setItems] = useState<FavoriteItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // The favorite the user wants to remove (null = dialog is closed)
  const [itemToRemove, setItemToRemove] = useState<FavoriteItem | null>(null);
  const [removing, setRemoving] = useState(false);

  // Load favorites once
  useEffect(() => {
    getFavorites()
      .then(setItems)
      .catch((e) => setError(getErrorMessage(e, "Failed to load favorites")))
      .finally(() => setLoading(false));
  }, []);

  // Called only after the user confirms in the dialog
  async function confirmRemove() {
    if (!itemToRemove) return;

    setRemoving(true);
    try {
      await removeFavorite(itemToRemove.equipmentId);

      // Remove the row from the table
      setItems((prev) => prev.filter((f) => f.equipmentId !== itemToRemove.equipmentId));
      toast.success("Removed from favorites");

      setItemToRemove(null); // close the dialog
    } catch (e) {
      toast.error(getErrorMessage(e, "Failed to remove favorite"));
    } finally {
      setRemoving(false);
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
            {items.map((fav) => {
              const { _id, equipmentId, equipment } = fav;
              return (
                <tr key={_id} className="border-b">
                  <td className="p-2">
                    <img
                      src={equipment.image}
                      alt={equipment.name}
                      className="h-14 w-14 rounded object-cover"
                    />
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

                      {/* Opens the dialog, does not delete yet */}
                      <button
                        onClick={() => setItemToRemove(fav)}
                        className="rounded border px-3 py-1 text-red-600"
                      >
                        Remove
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Confirm dialog: open when itemToRemove has a value */}
      <Dialog
        open={itemToRemove !== null}
        onOpenChange={(open) => {
          // Block closing while the request is running
          if (!open && !removing) setItemToRemove(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remove from favorites?</DialogTitle>
            <DialogDescription>
              {itemToRemove
                ? `"${itemToRemove.equipment.name}" will be removed from your favorites.`
                : ""}
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setItemToRemove(null)}
              disabled={removing}
            >
              Cancel
            </Button>
            <Button onClick={confirmRemove} disabled={removing}>
              {removing ? "Removing..." : "Yes, Remove"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}