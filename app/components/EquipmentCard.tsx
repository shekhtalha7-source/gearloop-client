import Link from "next/link";
import type { Equipment } from "@/lib/types";

export default function EquipmentCard({ item }: { item: Equipment }) {
  return (
    <Link
      href={`/equipment/${item._id}`}
      className="block overflow-hidden rounded-lg border bg-white transition hover:shadow-md"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={item.image}
        alt={item.name}
        className="h-44 w-full object-cover"
      />
      <div className="space-y-1 p-4">
        <p className="text-xs text-emerald-700">{item.category}</p>
        <h3 className="font-semibold">{item.name}</h3>
        <p className="text-sm text-gray-500">{item.location}</p>
        <div className="flex items-center justify-between pt-2">
          <p className="font-bold">
            ${item.rentalPrice}
            <span className="text-sm font-normal text-gray-500">
              {" "}
              / {item.rentalType.toLowerCase()}
            </span>
          </p>
          <p className="text-xs text-gray-500">{item.quantity} available</p>
        </div>
      </div>
    </Link>
  );
}