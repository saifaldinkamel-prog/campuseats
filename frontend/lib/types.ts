// Types matching the team JSON fields. If your service returns other fields, update your type here.
export type User = { id: number; name: string; email: string };

// Restaurants and menus
export type Restaurant = { id: number; name: string; cuisine: string; description: string };
export type MenuItem = { id: number; restaurantId: number; name: string; price: number; available: boolean };

// Cart and orders
export type Cart = { userId: number; items: { itemId: number; name: string; price: number; quantity: number }[]; total: number };
export type OrderStatus = 'placed' | 'paid' | 'preparing' | 'out_for_delivery' | 'delivered' | 'cancelled';
export type Order = {
  id: number; userId: number; restaurantId: number;
  items: { itemId: number; name: string; price: number; quantity: number }[];
  total: number; status: OrderStatus; address: string; createdAt: string;
};

// Payments and coupons
export type Payment = {
  id: number; orderId: number; userId: number; amount: number; discount: number; finalAmount: number;
  couponCode: string | null; status: 'pending' | 'succeeded' | 'failed'; createdAt: string;
};
export type Coupon = { id: number; code: string; percent: number; active: boolean; expiresAt: string };

// Delivery and support
export type Delivery = {
  id: number; orderId: number; driverId: number; driverName: string;
  status: string; address: string; updatedAt: string;
};
export type Driver = { id: number; name: string; phone: string; rating: number; available: boolean };
export type Ticket = { id: number; userId: number; orderId?: number; subject: string; status: string; createdAt: string };
export type Message = { id: number; ticketId: number; from: string; text: string; time: string };
