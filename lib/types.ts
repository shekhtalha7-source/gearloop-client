// Shapes of the data the Express server sends

export type Role = "customer" | "owner" | "admin";

export type EquipmentStatus = "pending" | "approved" | "rejected";

export type Equipment = {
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
  status: EquipmentStatus;
  ownerEmail: string;
  ownerName: string;
  ownerImage: string;
  createdAt: string;
};

export type Paged<T> = {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type Booking = {
  _id: string;
  equipmentId: string;
  equipmentName: string;
  equipmentImage: string;
  customerEmail: string;
  customerName: string;
  customerPhone: string;
  ownerEmail: string;
  ownerName: string;
  startDate: string;
  endDate: string;
  days: number;
  quantity: number;
  totalAmount: number;
  address: string;
  notes: string;
  paymentStatus: string;
  bookingStatus: "Confirmed" | "Completed" | "Cancelled";
  createdAt: string;
};

export type Profile = {
  name: string;
  email: string;
  image?: string;
  role: Role;
  phone?: string;
  address?: string;
};