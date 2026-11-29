



const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ||"https://gearloop-server-ten.vercel.app"
).replace(/\/$/, "");

async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  // Step 1: Get JWT from your existing Next.js token route
  const tokenResponse = await fetch("/api/token", {
    method: "GET",
    credentials: "include",
    cache: "no-store",
  });

  const tokenData = await tokenResponse.json().catch(() => null);

  if (!tokenResponse.ok || !tokenData?.token) {
    throw new Error(
      tokenData?.message || "Authentication failed. Please login again."
    );
  }

  const token = tokenData.token;

  // Step 2: Send JWT to the Express backend
  const headers = new Headers(options.headers);

  headers.set("Content-Type", "application/json");
  headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    credentials: "include",
    headers,
    cache: "no-store",
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      data?.message || `API Error: ${response.status}`
    );
  }

  return data as T;
}


  

// ==============================
// Favorites
// ==============================

export type FavoriteItem = {
  _id: string;
  equipmentId: string;
  equipment: {
    _id?: string;
    name: string;
    category: string;
    image: string;
    location: string;
    rentalPrice: number;
    rentalType: string;
  };
};

export async function getFavorites(): Promise<FavoriteItem[]> {
  return apiRequest<FavoriteItem[]>("/favorites");
}

export async function removeFavorite(
  equipmentId: string
): Promise<void> {
  await apiRequest(`/favorites/${equipmentId}`, {
    method: "DELETE",
  });
}

// ==============================
// My Bookings / My Rentals
// ==============================

export type BookingItem = {
  _id: string;
  bookingId?: string;
  equipmentId: string;
  equipmentName?: string;
  equipment?: {
    name: string;
    image: string;
  };
  customerEmail: string;
  ownerEmail?: string;
  startDate: string;
  endDate: string;
  totalAmount: number;
  bookingStatus: string;
  paymentStatus: string;
  stripeSessionId?: string;
};

export type BookingListResponse = {
  total: number;
  page: number;
  limit: number;
  items: BookingItem[];
};

export async function getMyBookings(
  page = 1,
  limit = 50
): Promise<BookingListResponse> {
  return apiRequest<BookingListResponse>(
    `/bookings/mine?page=${page}&limit=${limit}`
  );
}

// ==============================
// Reviews
// ==============================

export type ReviewResponse = {
  message: string;
  review?: {
    _id: string;
    rating: number;
    comment: string;
  };
};

export async function addReview(
  rating: number,
  comment: string
): Promise<ReviewResponse> {
  return apiRequest<ReviewResponse>("/reviews", {
    method: "POST",
    body: JSON.stringify({
      rating,
      comment,
    }),
  });
}



