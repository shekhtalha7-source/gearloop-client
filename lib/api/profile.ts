// Profile API calls. Works for customer, owner and admin.
import { api } from "@/lib/api";

export type Profile = {
  name: string;
  email: string;
  image?: string;
  role: "customer" | "owner" | "admin";
  phone?: string;
  address?: string;
};

// Load my own profile
export const getProfile = () => api<Profile>("/users/me");

// Save my name, photo, phone and address
export const updateProfile = (data: {
  name: string;
  image: string;
  phone: string;
  address: string;
}) => api("/users/me", { method: "PATCH", body: data });