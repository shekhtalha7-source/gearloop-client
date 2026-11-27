// API calls for the equipment details page, favorites and payment.
import { api } from "@/lib/api";


// Monthly Free Rental usage
export type RentalUsage = {
  success: boolean;
  month: string;
  used: number;
  remaining: number;
  paymentRequired: boolean;
};

// Booking response
// Free booking: free = true
// Paid booking: paymentUrl থাকবে
export type InitiatePaymentResponse = {
  success: boolean;
  free: boolean;
  message?: string;
  paymentUrl?: string;
};


export type EquipmentDetails = {
  _id: string;
  name: string;
  description: string;
  category: string;
  location: string;
  rentalPrice: number;
  rentalType: "Daily" | "Weekly" | "Monthly";
  quantity: number;
  condition: string;
  brand: string;
  model: string;
  image: string;
  terms: string;
  ownerName?: string;
};

export type BookingInput = {
  equipmentId: string;
  startDate: string; // "YYYY-MM-DD"
  endDate: string; // "YYYY-MM-DD"
  quantity: number;
  phone: string;
  address: string;
  notes: string;
};

// Who is logged in? Fails (401) if nobody is logged in.
export const getMe = () =>
  api<{ name: string; email: string; role: string }>("/users/me");

// Heart button
export const checkFavorite = (equipmentId: string) =>
  api<{ favorite: boolean }>(`/favorites/check?equipmentId=${equipmentId}`);

export const addFavorite = (equipmentId: string) =>
  api("/favorites", { method: "POST", body: { equipmentId } });

export const removeFavoriteById = (equipmentId: string) =>
  api(`/favorites/${equipmentId}`, { method: "DELETE" });

// Starts the Stripe payment. Returns the Stripe page link.
export const initiatePayment = (data: BookingInput) =>
  api<{ success: boolean; paymentUrl: string }>("/payments/booking/initiate", {
    method: "POST",
    body: data,
  });


  // Customer-brought away Free Rental count in funtion
export async function getRentalUsage(): Promise<RentalUsage> {
  const tokenResponse = await fetch("/api/token", {
    credentials: "include",
    cache: "no-store",
  });

  const tokenData = await tokenResponse.json();

  if (!tokenResponse.ok || !tokenData?.token) {
    throw new Error("Please login again.");
  }

  const apiUrl = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
  ).replace(/\/$/, "");

  const response = await fetch(
    `${apiUrl}/payments/booking/usage`,
    {
      headers: {
        Authorization: `Bearer ${tokenData.token}`,
      },
      cache: "no-store",
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data?.message || "Could not get rental usage"
    );
  }

  return data as RentalUsage;
}

// Finds the booking after payment (webhook may be a little late)
export const getBookingBySession = (sessionId: string) =>
  api<{
    _id: string;                                                 
    equipmentName: string;
    startDate: string;
    endDate: string;
    days: number;
    quantity: number;
    totalAmount: number;
    bookingStatus: string;
  }>(`/bookings/by-session/${sessionId}`);

  export type RentalUsage = {
  success: boolean;
  month: string;
  used: number;
  remaining: number;
  paymentRequired: boolean;
};