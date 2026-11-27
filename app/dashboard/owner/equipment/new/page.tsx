"use client";

// Owner adds a new item. It goes to admin approval first (status: pending).
import { useRouter } from "next/navigation";
import EquipmentForm from "@/components/owner/EquipmentForm";
import { createEquipment } from "@/lib/api/owner";

export default function NewEquipmentPage() {
  const router = useRouter();

  return (
    <div className="p-6">
      <h1 className="mb-2 text-2xl font-bold">Add Equipment</h1>
      <p className="mb-6 text-sm text-gray-500">
        Your item will show on the site after an admin approves it.
      </p>

      <EquipmentForm
        submitLabel="Add Equipment"
        onSubmit={async (data) => {
          await createEquipment(data);
          router.push("/dashboard/owner/equipment"); // go to the list
        }}
      />
    </div>
  );
}