"use client";

// Admin edits any equipment. The status stays as it is.
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import EquipmentForm from "@/components/owner/EquipmentForm";
import { getEquipmentForEdit, updateEquipment, OwnerEquipment } from "@/lib/api/owner";
import { getErrorMessage } from "@/lib/utils";

export default function AdminEditEquipmentPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [item, setItem] = useState<OwnerEquipment | null>(null);
  const [error, setError] = useState("");

  // Load the current values
  useEffect(() => {
    getEquipmentForEdit(id)
      .then(setItem)
      .catch((e) => setError(getErrorMessage(e, "Failed to load equipment")));
  }, [id]);

  if (error) return <p className="p-6 text-red-600">{error}</p>;
  if (!item) return <p className="p-6">Loading...</p>;

  return (
    <div className="p-6">
      <h1 className="mb-6 text-2xl font-bold">Update Equipment</h1>
      <EquipmentForm
        initial={item}
        submitLabel="Save Changes"
        onSubmit={async (data) => {
          await updateEquipment(id, data);
          router.push("/dashboard/admin/equipment");
        }}
      />
    </div>
  );
}