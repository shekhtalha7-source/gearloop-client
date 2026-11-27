import { api } from "@/lib/api";
import { request } from "http";

export type EquipmentStatus = "pending" | "approved" | "rejected";
export type Role = "customer" | "owner" | "admin";

export type AdminEquipment = {
  _id: string;
  name: string;
  image: string;
  category: string;
  ownerName: string;
  ownerEmail: string;
  rentalPrice: number;
  rentalType: string;
  status: EquipmentStatus;
};

export type AppUser = {
  _id: string;
  name: string;
  email: string;
  image?: string;
  role: Role;
  createdAt?: string;
};

// ---- Equipment approval ----
export const getAdminEquipment = (status: EquipmentStatus) =>
  api<AdminEquipment[]>(`/admin/equipment?status=${status}`);

export const updateEquipmentStatus = (id: string, status: EquipmentStatus) =>
  api(`/equipment/${id}/status`, { method: "PATCH", body: { status } });

// ---- Users ----
export const getUsers = (search = "") =>
  api<AppUser[]>(`/users${search ? `?search=${encodeURIComponent(search)}` : ""}`);

export const updateUserRole = (id: string, role: Role) =>
  api(`/users/${id}/role`, { method: "PATCH", body: { role } });

// Remove (kick out) a user. Admin only. Server route: DELETE /users/:id
export const removeUser = (id: string) =>
  api(`/users/${id}`, { method: "DELETE" }); // same helper as updateUserRole, but DELETE and no body


// ---- Rentals (used by admin, owner and customer pages) ----
export type BookingStatus = "Confirmed" | "Completed" | "Cancelled";

// One booking document from the database
export type AdminBooking = {
  _id: string;
  equipmentName: string;
  equipmentImage?: string;
  customerName: string;
  customerEmail: string;
  ownerEmail: string;
  startDate: string;
  endDate: string;
  days: number;
  quantity: number;
  totalAmount: number;
  bookingStatus: BookingStatus;
  paymentStatus: string;
};

// Numbers for the admin overview page
export type AdminAnalytics = {
  totalUsers: number;
  totalEquipment: number;
  totalBookings: number;
  pendingApprovals: number;
  completedRentals: number;
  totalRevenue: number;
  monthlyBookings: { month: string; bookings: number; revenue: number }[];
};

// Admin: all rentals
export const getAdminBookings = () => api<AdminBooking[]>("/admin/bookings");

// Admin: mark a rental as Completed or Cancelled
export const updateBookingStatus = (
  id: string,
  status: "Completed" | "Cancelled"
) => api(`/bookings/${id}/status`, { method: "PATCH", body: { status } });

// Admin: overview numbers and chart data
export const getAdminAnalytics = () => api<AdminAnalytics>("/analytics/admin");

// Admin: delete any equipment (the server allows this for admins)
export const deleteEquipmentAsAdmin = (id: string) =>
  api(`/equipment/${id}`, { method: "DELETE" });