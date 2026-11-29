"use client";

import { ShoppingCart, Wrench, ShieldCheck } from "lucide-react";

type Role = "customer" | "owner" | "admin";

const roles = [
  { value: "customer", title: "Customer", desc: "Rent equipment", Icon: ShoppingCart },
  { value: "owner", title: "Owner", desc: "List my equipment", Icon: Wrench },
  { value: "admin", title: "Admin", desc: "Needs a code", Icon: ShieldCheck },
] as const;

export default function RoleCards({
  role,
  setRole,
}: {
  role: Role;
  setRole: (role: Role) => void;
}) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {roles.map(({ value, title, desc, Icon }) => {
        const selected = role === value;
        return (
          <button
            key={value}
            type="button"
            onClick={() => setRole(value)}
            aria-pressed={selected}
            className={`flex flex-col items-center rounded-lg border p-3 text-center transition ${
              selected
                ? "border-[#f28c28] bg-[#f28c28]/10 ring-1 ring-[#f28c28]"
                : "border-gray-300 hover:border-gray-400"
            }`}
          >
            <Icon className={`h-5 w-5 ${selected ? "text-[#f28c28]" : "text-gray-500"}`} />
            <span className="mt-1 text-sm font-semibold">{title}</span>
            <span className="text-[11px] text-gray-500">{desc}</span>
          </button>
        );
      })}
    </div>
  );
}