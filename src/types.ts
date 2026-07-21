export type ReceptionMode = 'delivery' | 'pickup';

export type UrgencyLevel = 'normal' | 'fast' | 'very_urgent';

export type OrderStatus = 'pending' | 'preparing' | 'delivered' | 'picked_up';

export interface Pizza {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
}

export interface CartItem {
  pizza: Pizza;
  quantity: number;
}

export interface Order {
  id: string;          // e.g. "PIZ-XXXXX"
  orderNumber: string; // unique short ID
  date: string;        // Date and time of order
  type: ReceptionMode;
  status: OrderStatus;
  customerName: string;
  phone: string;
  urgency: UrgencyLevel;
  neighborhood?: string;  // only if delivery
  gpsCoordinates?: {
    latitude: number;
    longitude: number;
  };
  gpsLink?: string;       // google maps link or manually entered link
  items: {
    pizzaId: string;
    name: string;
    quantity: number;
    price: number;
  }[];
  total: number;
}

export interface DashboardStats {
  total: number;
  pending: number;
  delivered: number;
  pickedUp: number;
}
