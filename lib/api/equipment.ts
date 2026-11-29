// Card data type, so TypeScript knows what the server sends
import type { EquipmentSummary } from "@/components/GearCard";

const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ||"https://gearloop-server-ten.vercel.app"

// filter sidebar-এর সংখ্যার আকার (server /equipment/counts-এর সাথে মেলে)
export type Counts = {
  category: Record<string, number>;
  rentalType: Record<string, number>;
};

// filter অনুযায়ী equipment আনো
// query উদাহরণ: "search=canon&category=Electronics&page=1"
export async function getEquipment(query: string = "") {
  const res = await fetch(`${BASE_URL}/equipment${query ? `?${query}` : ""}`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Failed to fetch equipment: ${res.status}`);
  return res.json(); // { items, total, page, limit, totalPages }
}

// sidebar-এর পাশের সংখ্যা
export async function getEquipmentCounts(query: string = ""): Promise<Counts> {
  const res = await fetch(
    `${BASE_URL}/equipment/counts${query ? `?${query}` : ""}`,
    { cache: "no-store" }
  );
  if (!res.ok) throw new Error(`Failed to fetch counts: ${res.status}`);
  return res.json();
}

// Latest 6 items for the home page
export async function getFeaturedEquipment() {
  const res = await fetch(`${BASE_URL}/equipment/featured`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Failed to fetch featured: ${res.status}`);
  return res.json() as Promise<EquipmentSummary[]>; // tell TypeScript the shape
}

export async function getEquipmentById(id: string) {
  const res = await fetch(`${BASE_URL}/equipment/${id}`, { cache: "no-store" });
  if (res.status === 404 || res.status === 400) return null;
  if (!res.ok) throw new Error(`Failed to fetch equipment: ${res.status}`);
  return res.json();
}
// Latest reviews for the home page (public, no login needed)
export async function getReviews() {
  const res = await fetch(`${BASE_URL}/reviews`, { cache: "no-store" });
  if (!res.ok) throw new Error(`Failed to fetch reviews: ${res.status}`);
  return res.json() as Promise<
    { _id: string; name: string; image?: string; rating: number; comment: string }[]
  >;
}