"use client";

// Admin approves, rejects or deletes equipment.
import { useEffect, useState } from "react";
import {
  getAdminEquipment,
  updateEquipmentStatus,
  deleteEquipmentAsAdmin,
  AdminEquipment,
  EquipmentStatus,
} from "@/lib/api/admin";
import { getErrorMessage } from "@/lib/utils";

const TABS: EquipmentStatus[] = ["pending", "approved", "rejected"];

export default function AdminEquipmentPage() {
  const [status, setStatus] = useState<EquipmentStatus>("pending");
  const [items, setItems] = useState<AdminEquipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load the list when the tab changes
  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError("");
      try {
        const data = await getAdminEquipment(status);
        if (!cancelled) setItems(data);
      } catch (e) {
        if (!cancelled) setError(getErrorMessage(e, "Failed to load equipment"));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [status]);

  // Approve or reject, then remove the row from this tab
  async function changeStatus(id: string, newStatus: EquipmentStatus) {
    try {
      await updateEquipmentStatus(id, newStatus);
      setItems((prev) => prev.filter((i) => i._id !== id));
    } catch (e) {
      alert(getErrorMessage(e, "Failed to update status"));
    }
  }

  // Delete after confirm, then remove the row
  async function handleDelete(id: string) {
    if (!confirm("Delete this equipment for good?")) return;
    try {
      await deleteEquipmentAsAdmin(id);
      setItems((prev) => prev.filter((i) => i._id !== id));
    } catch (e) {
      alert(getErrorMessage(e, "Failed to delete"));
    }
  }

  return (
    <div className="p-6">
      <h1 className="mb-4 text-2xl font-bold">Equipment Approval</h1>

      {/* Tabs */}
      <div className="mb-6 flex gap-2">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setStatus(t)}
            className={`rounded px-4 py-2 capitalize ${
              status === t ? "bg-black text-white" : "border"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {loading && <p>Loading...</p>}
      {error && <p className="text-red-600">{error}</p>}
      {!loading && !error && items.length === 0 && <p>No {status} equipment.</p>}

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <tbody>
            {items.map((item) => (
              <tr key={item._id} className="border-b">
                <td className="p-2">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-14 w-14 rounded object-cover"
                  />
                </td>
                <td className="p-2">
                  <p className="font-medium">{item.name}</p>
                  <p className="text-sm text-gray-500">{item.category}</p>
                </td>
                <td className="p-2 text-sm">
                  {item.ownerName}
                  <br />
                  {item.ownerEmail}
                </td>
                <td className="p-2">
                  ${item.rentalPrice} / {item.rentalType}
                </td>
                <td className="p-2">
                  <div className="flex gap-2">
                    {item.status !== "approved" && (
                      <button
                        onClick={() => changeStatus(item._id, "approved")}
                        className="rounded bg-green-600 px-3 py-1 text-white"
                      >
                        Approve
                      </button>
                    )}
                    {item.status !== "rejected" && (
                      <button
                        onClick={() => changeStatus(item._id, "rejected")}
                        className="rounded bg-red-600 px-3 py-1 text-white"
                      >
                        Reject
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(item._id)}
                      className="rounded border px-3 py-1 text-red-600"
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