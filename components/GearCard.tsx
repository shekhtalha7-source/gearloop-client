// One equipment card. All cards have the same height and button style.
import Link from "next/link";

export type EquipmentSummary = {
  _id: string;
  name: string;
  image: string;
  category: string;
  location: string;
  rentalPrice: number;
  rentalType: string;
  quantity: number;
};

export default function GearCard({ item }: { item: EquipmentSummary }) {
  const available = item.quantity > 0;

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-lg border bg-white shadow-sm transition hover:shadow-md">
      <div className="relative">
        <img
          src={item.image}
          alt={item.name}
          className="h-52 w-full object-cover"
        />
        {/* Availability badge */}
        <span
          className={`absolute left-3 top-3 rounded px-2 py-1 text-xs font-semibold text-white ${
            available ? "bg-green-600" : "bg-gray-700"
          }`}
        >
          {available ? "Available" : "Out of stock"}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#f28c28]">
          {item.category}
        </p>
        <h3 className="mt-1 text-lg font-bold text-[#111111]">{item.name}</h3>
        <p className="text-sm text-gray-500">{item.location}</p>

        {/* mt-auto pushes the price row to the bottom */}
        <div className="mt-auto flex items-end justify-between pt-5">
          <p>
            <span className="text-2xl font-bold text-[#111111]">
              ${item.rentalPrice}
            </span>
            <span className="text-sm text-gray-500"> / {item.rentalType}</span>
          </p>
          <Link href={`/equipment/${item._id}`} className="btn-brand">
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
}