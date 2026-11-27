// All owner API calls live here. Every call sends the login token.
import { api } from "@/lib/api";
import type { AdminBooking, BookingStatus } from "./admin";

export type OwnerBooking = AdminBooking;
export type { BookingStatus };

// Fields the owner fills in the form
export type EquipmentInput = {
  name: string;
  description: string;
  category: string;
  location: string;
  rentalPrice: number;
  rentalType: string;
  quantity: number;
  condition: string;
  brand: string;
  model: string;
  image: string;
  terms: string;
};

// One equipment document from the database
export type OwnerEquipment = EquipmentInput & {
  _id: string;
  status: "pending" | "approved" | "rejected";
};

export type OwnerAnalytics = {
  totalEquipment: number;
  completedRentals: number;
  totalEarnings: number;
  monthlyEarnings: { month: string; earnings: number; bookings: number }[];
};

// Same lists as the server (the server rejects other values)
export const CATEGORIES = [
  "Construction Equipment",
  "Photography Equipment",
  "Vehicles & Transportation",
  "Agriculture Equipment",
  "Electronics",
  "Event Equipment",
];
export const RENTAL_TYPES = ["Daily", "Weekly", "Monthly"];

// ---- Equipment ----
export const getMyEquipment = () => api<OwnerEquipment[]>("/equipment/mine");

export const getEquipmentForEdit = (id: string) =>
  api<OwnerEquipment>(`/equipment/${id}`);

export const createEquipment = (data: EquipmentInput) =>
  api("/equipment", { method: "POST", body: data });

export const updateEquipment = (id: string, data: EquipmentInput) =>
  api(`/equipment/${id}`, { method: "PATCH", body: data });

export const deleteEquipment = (id: string) =>
  api(`/equipment/${id}`, { method: "DELETE" });

// ---- Bookings ----
export const getOwnerBookings = () => api<OwnerBooking[]>("/bookings/owner");

export const updateOwnerBookingStatus = (
  id: string,
  status: "Completed" | "Cancelled"
) => api(`/bookings/${id}/status`, { method: "PATCH", body: { status } });

// ---- Dashboard numbers ----
export const getOwnerAnalytics = () => api<OwnerAnalytics>("/analytics/owner");