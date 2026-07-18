// lib/supabase.ts
import { createClient } from '@supabase/supabase-js';

// Usamos tus credenciales reales del archivo .env
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase env vars missing. Check .env file.');
}

// Cliente con la configuración de persistencia que Bolt espera encontrar
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});

// =========================================================================
// Mapeo de Tipos de TypeScript (Extraídos de Bolt para evitar errores de UI)
// =========================================================================

export type Product = {
  id: string;
  category_id: string | null;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  discount_price: number | null;
  image_url: string | null;
  gallery: string[] | null;
  ingredients: string[] | null;
  calories: number | null;
  prep_time_minutes: number | null;
  rating: number;
  stock_quantity: number;
  is_available: boolean;
  is_vegan: boolean;
  is_vegetarian: boolean;
  is_gluten_free: boolean;
  is_spicy: boolean;
  tags: string[] | null;
  created_at: string;
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  sort_order: number;
  is_active: boolean;
};

export type Promotion = {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  discount_percent: number | null;
  start_date: string | null;
  end_date: string | null;
  is_active: boolean;
};

export type RestaurantTable = {
  id: string;
  name: string;
  seats: number;
  location: string | null;
  is_active: boolean;
};

export type Order = {
  id: string;
  user_id: string;
  order_number: string;
  status: string;
  order_type: string;
  subtotal: number;
  tax: number;
  delivery_fee: number;
  tip: number;
  total: number;
  payment_method: string | null;
  payment_status: string;
  delivery_address: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type OrderItem = {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  quantity: number;
  unit_price: number;
  total_price: number;
};

export type Reservation = {
  id: string;
  user_id: string;
  table_id: string | null;
  date: string;
  time: string;
  party_size: number;
  status: string;
  notes: string | null;
  created_at: string;
};

export type Coupon = {
  id: string;
  code: string;
  description: string | null;
  discount_type: string;
  discount_value: number;
  min_order: number;
  max_uses: number | null;
  used_count: number;
  is_active: boolean;
  expires_at: string | null;
};

export type Address = {
  id: string;
  user_id: string;
  label: string | null;
  street: string;
  city: string | null;
  state: string | null;
  zip_code: string | null;
  latitude: number | null;
  longitude: number | null;
  is_default: boolean;
};

export type Favorite = {
  id: string;
  user_id: string;
  product_id: string;
  created_at: string;
};

export type Review = {
  id: string;
  user_id: string;
  product_id: string | null;
  rating: number;
  comment: string | null;
  created_at: string;
};