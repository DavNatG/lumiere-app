'use client';

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from 'react';
import type { Product } from './supabase';
import { toast } from 'sonner';

export type CartItem = {
  product: Product;
  quantity: number;
};

type CartContextType = {
  items: CartItem[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  itemCount: number;
  subtotal: number;
  tax: number;
  deliveryFee: number;
  tip: number;
  setTip: (amount: number) => void;
  total: number;
  couponCode: string | null;
  couponDiscount: number;
  applyCoupon: (code: string) => Promise<boolean>;
  removeCoupon: () => void;
};

const CartContext = createContext<CartContextType | null>(null);

// ==========================================
// CONSTANTES (Declaradas arriba para evitar errores de inicialización)
// ==========================================
const STORAGE_KEY = 'lumiere-cart';
const TAX_RATE = 0.21;
const DELIVERY_FEE = 5.0;
const FREE_DELIVERY_THRESHOLD = 50.0;

export function CartProvider({ children }: { children: ReactNode }) {
  // ==========================================
  // ESTADOS INICIALES (Leídos en el constructor del estado para React 19)
  // ==========================================
  const [items, setItems] = useState<CartItem[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          return parsed.items || [];
        }
      } catch (error) {
        console.error('Error parsing cart items from localStorage:', error);
        return [];
      }
    }
    return [];
  });

  const [isOpen, setIsOpen] = useState(false);

  const [tip, setTip] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          return parsed.tip || 0;
        }
      } catch {
        return 0;
      }
    }
    return 0;
  });

  const [couponCode, setCouponCode] = useState<string | null>(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          return parsed.couponCode || null;
        }
      } catch {
        return null;
      }
    }
    return null;
  });

  const [couponDiscount, setCouponDiscount] = useState(0);

  // ==========================================
  // EFECTOS (Únicamente para guardar cambios del estado externo)
  // ==========================================
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ items, tip, couponCode })
      );
    }
  }, [items, tip, couponCode]);

  // ==========================================
  // FUNCIONES Y MÉTODOS DEL CARRITO
  // ==========================================
  const addItem = useCallback((product: Product, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id
            ? { ...i, quantity: i.quantity + quantity }
            : i
        );
      }
      return [...prev, { product, quantity }];
    });
    toast.success(`${product.name} agregado al carrito`);
  }, []);

  const removeItem = useCallback((productId: string) => {
    setItems((prev) => prev.filter((i) => i.product.id !== productId));
  }, []);

  const updateQuantity = useCallback(
    (productId: string, quantity: number) => {
      if (quantity <= 0) {
        removeItem(productId);
        return;
      }
      setItems((prev) =>
        prev.map((i) =>
          i.product.id === productId ? { ...i, quantity } : i
        )
      );
    },
    [removeItem]
  );

  const clearCart = useCallback(() => {
    setItems([]);
    setTip(0);
    setCouponCode(null);
    setCouponDiscount(0);
  }, []);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);

  const subtotal = items.reduce(
    (sum, i) =>
      sum +
      (i.product.discount_price || i.product.price) * i.quantity,
    0
  );

  const couponDiscountAmount = couponDiscount
    ? (subtotal * couponDiscount) / 100
    : 0;

  const afterCoupon = Math.max(0, subtotal - couponDiscountAmount);
  const tax = afterCoupon * TAX_RATE;
  const deliveryFee =
    afterCoupon >= FREE_DELIVERY_THRESHOLD || afterCoupon === 0
      ? 0
      : DELIVERY_FEE;
  const total = afterCoupon + tax + deliveryFee + tip;

  const applyCoupon = useCallback(
    async (code: string): Promise<boolean> => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL}/rest/v1/coupons?code=eq.${code.toUpperCase()}&is_active=eq.true&select=discount_value,discount_type,min_order,expires_at`,
          {
            headers: {
              apikey:
                process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
                process.env.SUPABASE_ANON_KEY ||
                '',
            },
          }
        );
        if (!res.ok) throw new Error('Request failed');
        const data = await res.json();
        if (!data || data.length === 0) {
          toast.error('Cupón no válido');
          return false;
        }
        const coupon = data[0];
        if (coupon.min_order && subtotal < coupon.min_order) {
          toast.error(`Pedido mínimo de $${coupon.min_order} para este cupón`);
          return false;
        }
        setCouponCode(code.toUpperCase());
        setCouponDiscount(coupon.discount_value);
        toast.success(`Cupón aplicado: ${coupon.discount_value}% de descuento`);
        return true;
      } catch {
        toast.error('No se pudo validar el cupón');
        return false;
      }
    },
    [subtotal]
  );

  const removeCoupon = useCallback(() => {
    setCouponCode(null);
    setCouponDiscount(0);
  }, []);

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        openCart,
        closeCart,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        itemCount,
        subtotal,
        tax,
        deliveryFee,
        tip,
        setTip,
        total,
        couponCode,
        couponDiscount: couponDiscountAmount,
        applyCoupon,
        removeCoupon,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}