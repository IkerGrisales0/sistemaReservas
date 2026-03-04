export type UserRole = 'customer' | 'restaurant' | 'admin';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  created_at: string;
}

// Eliminamos ClientProfile ya que tu SQL usa solo 'users' por ahora
// O podemos asumir que la info del cliente vive en auth.users metadata

export interface Restaurant {
  id: string;
  owner_id: string;
  name: string;
  description?: string;
  address: string;
  phone?: string;
  email?: string;
  image_url?: string;
  opening_time?: string;
  closing_time?: string;
  cuisine_type?: string;
  average_price?: number;
  created_at: string;
}

export interface Booking {
  id: string;
  restaurant_id: string;
  user_id: string;
  date: string;
  time: string;
  guests: number;
  special_requests?: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  created_at: string;
}
