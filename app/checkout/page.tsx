'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import {
  Truck,
  Store,
  UtensilsCrossed,
  CreditCard,
  Wallet,
  Apple,
  Banknote,
  Check,
  ChevronRight,
  ChevronLeft,
  MapPin,
  User,
  Mail,
  Phone,
  Lock,
  Loader2,
  ShoppingBag,
  PartyPopper,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';
import type { Session } from '@supabase/supabase-js';

// Componentes y utilidades con rutas relativas
import { Navbar } from '../../components/navbar';
import { Footer } from '../../components/footer';
import { useCart } from '../../lib/cart-context';
import { supabase } from '../../lib/supabase';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { cn, formatCLP } from '../../lib/utils';

/* ------------------------------------------------------------------ */
/* Types                                                              */
/* ------------------------------------------------------------------ */

type DeliveryMethod = 'delivery' | 'pickup' | 'dine-in';
type PaymentMethod = 'card' | 'googlepay' | 'applepay' | 'cash';

type CustomerInfo = {
  name: string;
  email: string;
  phone: string;
};

type AddressInfo = {
  street: string;
  comuna: string;
  notes: string;
};

/* ------------------------------------------------------------------ */
/* Static config                                                      */
/* ------------------------------------------------------------------ */

const STEPS = [
  { id: 1, label: 'Tus datos' },
  { id: 2, label: 'Despacho' },
  { id: 3, label: 'Entrega' },
  { id: 4, label: 'Pago' },
  { id: 5, label: 'Confirmación' },
];

const SANTIAGO_COMUNAS = [
  'Santiago Centro', 'Providencia', 'Las Condes', 'Vitacura', 
  'Ñuñoa', 'La Reina', 'Lo Barnechea', 'Maipú', 'La Florida', 
  'Macul', 'Peñalolén', 'San Miguel', 'Estación Central'
].sort();

const DELIVERY_OPTIONS: {
  id: DeliveryMethod;
  label: string;
  description: string;
  icon: typeof Truck;
}[] = [
  {
    id: 'delivery',
    label: 'Delivery',
    description: 'A tu domicilio en Santiago',
    icon: Truck,
  },
  {
    id: 'pickup',
    label: 'Retiro',
    description: 'Retiras en el restaurante',
    icon: Store,
  },
  {
    id: 'dine-in',
    label: 'En Mesa',
    description: 'Te servimos en el local',
    icon: UtensilsCrossed,
  },
];

const PAYMENT_OPTIONS: {
  id: PaymentMethod;
  label: string;
  icon: typeof CreditCard;
}[] = [
  { id: 'card', label: 'Tarjeta', icon: CreditCard },
  { id: 'googlepay', label: 'Google Pay', icon: Wallet },
  { id: 'applepay', label: 'Apple Pay', icon: Apple },
  { id: 'cash', label: 'Efectivo', icon: Banknote },
];

/* ------------------------------------------------------------------ */
/* Helpers                                                            */
/* ------------------------------------------------------------------ */

function generateOrderNumber(): string {
  const n = Math.floor(100000 + Math.random() * 900000);
  return `LUM-${n}`;
}

/* ------------------------------------------------------------------ */
/* Page                                                               */
/* ------------------------------------------------------------------ */

export default function CheckoutPage() {
  const router = useRouter();
  const {
    items,
    subtotal,
    tax,
    deliveryFee,
    tip,
    total,
    couponDiscount,
    clearCart,
  } = useCart();

  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1);
  const [session, setSession] = useState<Session | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  // Form state
  const [customer, setCustomer] = useState<CustomerInfo>({
    name: '',
    email: '',
    phone: '',
  });
  const [address, setAddress] = useState<AddressInfo>({
    street: '',
    comuna: '',
    notes: '',
  });
  const [deliveryMethod, setDeliveryMethod] =
    useState<DeliveryMethod>('delivery');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [card, setCard] = useState({
    number: '',
    expiry: '',
    cvc: '',
  });

  // Submission state
  const [submitting, setSubmitting] = useState(false);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const [savedOrder, setSavedOrder] = useState<{
    items: { name: string; quantity: number; total_price: number }[];
    total: number;
    method: DeliveryMethod;
    payment: PaymentMethod;
  } | null>(null);

  /* ---------------- Auth Check ---------------- */
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (!mounted) return;
        setSession(data.session);
        if (data.session?.user) {
          const u = data.session.user;
          setCustomer((c) => ({
            name:
              c.name ||
              (u.user_metadata?.full_name as string) ||
              (u.user_metadata?.name as string) ||
              '',
            email: c.email || u.email || '',
            phone:
              c.phone ||
              (u.user_metadata?.phone as string) ||
              '',
          }));
        }
      } catch {
        // ignore
      } finally {
        if (mounted) setAuthChecked(true);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  /* ---------------- Empty cart guard ---------------- */
  useEffect(() => {
    if (items.length === 0 && !orderNumber) {
      router.replace('/menu');
    }
  }, [items.length, orderNumber, router]);

  /* ---------------- Navigation ---------------- */
  const goTo = (next: number) => {
    setDirection(next > step ? 1 : -1);
    setStep(next);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const validateStep = (s: number): boolean => {
    if (s === 1) {
      if (!customer.name.trim() || !customer.email.trim() || !customer.phone.trim()) {
        toast.error('Completa nombre, email y teléfono para continuar');
        return false;
      }
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email);
      if (!emailOk) {
        toast.error('El email ingresado no es válido');
        return false;
      }
    }
    if (s === 2 && deliveryMethod === 'delivery') {
      if (!address.street.trim() || !address.comuna) {
        toast.error('Completa la dirección y comuna de entrega');
        return false;
      }
    }
    return true;
  };

  const handleContinue = () => {
    if (!validateStep(step)) return;
    if (step < 4) {
      goTo(step + 1);
    } else {
      void handleSubmit();
    }
  };

  const handleBack = () => {
    if (step > 1) goTo(step - 1);
  };

  /* ---------------- Submit order ---------------- */
  const handleSubmit = async () => {
    if (items.length === 0) {
      toast.error('Tu carrito está vacío');
      return;
    }

    setSubmitting(true);
    try {
      const newOrderNumber = generateOrderNumber();
      const deliveryAddress =
        deliveryMethod === 'delivery'
          ? `${address.street}, ${address.comuna}, Santiago`.trim()
          : null;

      // Inserción en la tabla de órdenes de Supabase
      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .insert({
          order_number: newOrderNumber,
          status: 'pending',
          order_type: deliveryMethod,
          subtotal,
          tax,
          delivery_fee: deliveryFee,
          tip,
          total,
          payment_method: paymentMethod,
          payment_status: 'pending',
          delivery_address: deliveryAddress,
          notes: address.notes.trim() || null,
          user_id: session?.user?.id || null, // Guardamos ID si está logeado, de lo contrario compra como invitado
        })
        .select('id')
        .single();

      if (orderError || !orderData) {
        throw new Error(orderError?.message || 'No se pudo crear el pedido');
      }

      const orderId = orderData.id;
      const orderItemsPayload = items.map((item) => {
        const unit = item.product.discount_price || item.product.price;
        return {
          order_id: orderId,
          product_id: item.product.id,
          product_name: item.product.name,
          quantity: item.quantity,
          unit_price: unit,
          total_price: unit * item.quantity,
        };
      });

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItemsPayload);

      if (itemsError) {
        throw new Error(itemsError.message);
      }

      setOrderNumber(newOrderNumber);
      setSavedOrder({
        items: orderItemsPayload.map((i) => ({
          name: i.product_name,
          quantity: i.quantity,
          total_price: Number(i.total_price),
        })),
        total,
        method: deliveryMethod,
        payment: paymentMethod,
      });
      clearCart();
      goTo(5);
      toast.success('¡Pedido confirmado con éxito!');
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Ocurrió un error inesperado';
      toast.error(`No se pudo procesar tu pedido: ${message}`);
    } finally {
      setSubmitting(false);
    }
  };

  /* ---------------- Derived Address ---------------- */
  const deliveryAddressString = useMemo(() => {
    if (deliveryMethod !== 'delivery') return null;
    return `${address.street}, ${address.comuna}`.trim();
  }, [deliveryMethod, address]);

  return (
    <>
      <Navbar />

      <main className="min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-8 bg-zinc-950 text-white">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center mb-10"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-zinc-900 border border-zinc-800 text-sm text-amber-500 font-medium mb-4">
              <Sparkles className="w-4 h-4" />
              Checkout Premium
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-white">
              Completa tu pedido
            </h1>
            <p className="text-zinc-400 mt-3 max-w-xl mx-auto">
              Unos pocos pasos y la alta cocina de Lumière estará en camino.
            </p>
          </motion.div>

          {/* Progress Indicator */}
          <ProgressIndicator currentStep={step} />

          {/* Step content */}
          <div className="mt-10">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={step}
                custom={direction}
                initial={{ opacity: 0, x: direction > 0 ? 40 : -40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction > 0 ? -40 : 40 }}
                transition={{ duration: 0.35, ease: 'easeInOut' }}
              >
                {step === 1 && (
                  <StepCustomer
                    customer={customer}
                    setCustomer={setCustomer}
                    session={session}
                    authChecked={authChecked}
                  />
                )}
                {step === 2 && (
                  <StepAddress
                    address={address}
                    setAddress={setAddress}
                    deliveryMethod={deliveryMethod}
                  />
                )}
                {step === 3 && (
                  <StepDelivery
                    deliveryMethod={deliveryMethod}
                    setDeliveryMethod={setDeliveryMethod}
                    deliveryFee={deliveryFee}
                    subtotal={subtotal}
                  />
                )}
                {step === 4 && (
                  <StepPayment
                    paymentMethod={paymentMethod}
                    setPaymentMethod={setPaymentMethod}
                    card={card}
                    setCard={setCard}
                    address={address}
                    setAddress={setAddress}
                    subtotal={subtotal}
                    tax={tax}
                    deliveryFee={deliveryFee}
                    tip={tip}
                    total={total}
                    couponDiscount={couponDiscount}
                    items={items}
                    deliveryMethod={deliveryMethod}
                    deliveryAddressString={deliveryAddressString}
                  />
                )}
                {step === 5 && (
                  <StepConfirmation
                    orderNumber={orderNumber}
                    savedOrder={savedOrder}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Navigation buttons */}
          {step < 5 && (
            <div className="flex items-center justify-between mt-10 gap-4">
              <Button
                variant="outline"
                size="lg"
                onClick={handleBack}
                disabled={step === 1 || submitting}
                className="border-zinc-800 text-zinc-300 hover:bg-zinc-900 bg-zinc-950 rounded-full px-6"
              >
                <ChevronLeft className="w-4 h-4 mr-1" />
                Volver
              </Button>

              <Button
                size="lg"
                onClick={handleContinue}
                disabled={submitting}
                className="min-w-45 group bg-amber-500 hover:bg-amber-600 text-black font-bold rounded-full px-6"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Procesando…
                  </>
                ) : (
                  <>
                    {step === 4 ? `Pagar ${formatCLP(total)}` : 'Continuar'}
                    <ChevronRight className="w-4 h-4 ml-1 transition-transform group-hover:translate-x-1" />
                  </>
                )}
              </Button>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}

/* ================================================================== */
/* Progress Indicator                                                  */
/* ================================================================== */

function ProgressIndicator({ currentStep }: { currentStep: number }) {
  const progress = ((currentStep - 1) / (STEPS.length - 1)) * 100;
  return (
    <div className="relative max-w-3xl mx-auto my-8">
      {/* Track */}
      <div className="absolute top-5 left-0 right-0 h-0.5 bg-zinc-900 rounded-full" />
      <motion.div
        className="absolute top-5 left-0 h-0.5 bg-amber-500 rounded-full"
        initial={{ width: 0 }}
        animate={{ width: `${progress}%` }}
        transition={{ duration: 0.5, ease: 'easeInOut' }}
      />

      {/* Steps */}
      <div className="relative flex items-center justify-between">
        {STEPS.map((s) => {
          const done = s.id < currentStep;
          const active = s.id === currentStep;
          return (
            <div
              key={s.id}
              className="flex flex-col items-center gap-2 flex-1 animate-fade-in"
            >
              <motion.div
                initial={false}
                animate={{
                  scale: active ? 1.1 : 1,
                  backgroundColor: done || active ? '#f59e0b' : '#18181b', // Amber o Zinc 900
                }}
                className={cn(
                  'w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm border-2 transition-colors',
                  done || active
                    ? 'border-amber-500 text-black'
                    : 'border-zinc-800 text-zinc-500'
                )}
              >
                {done ? (
                  <Check className="w-5 h-5 stroke-[3px]" />
                ) : (
                  s.id
                )}
              </motion.div>
              <span
                className={cn(
                  'text-xs font-semibold transition-colors hidden sm:block',
                  active ? 'text-white' : 'text-zinc-500'
                )}
              >
                {s.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ================================================================== */
/* Reusable Glass Card                                                 */
/* ================================================================== */

function GlassCard({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        'bg-zinc-900/40 border border-zinc-900 rounded-3xl p-6 sm:p-8 shadow-xl backdrop-blur-md',
        className
      )}
    >
      {children}
    </div>
  );
}

function StepHeader({
  icon: Icon,
  title,
  subtitle,
}: {
  icon: typeof User;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="flex items-start gap-4 mb-8">
      <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0">
        <Icon className="w-6 h-6 text-amber-500" />
      </div>
      <div>
        <h2 className="font-display text-2xl font-bold text-white">{title}</h2>
        <p className="text-sm text-zinc-400 mt-1">{subtitle}</p>
      </div>
    </div>
  );
}

/* ================================================================== */
/* Step 1 — Customer info                                             */
/* ================================================================== */

function StepCustomer({
  customer,
  setCustomer,
  session,
  authChecked,
}: {
  customer: CustomerInfo;
  setCustomer: (updater: (c: CustomerInfo) => CustomerInfo) => void;
  session: Session | null;
  authChecked: boolean;
}) {
  return (
    <GlassCard>
      <StepHeader
        icon={User}
        title="Información Personal"
        subtitle="Dinos quién eres para preparar y etiquetar tu pedido."
      />

      {authChecked && !session?.user && (
        <div className="mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 rounded-2xl bg-amber-500/5 border border-amber-500/10 p-4">
          <div className="flex items-center gap-2 text-sm text-zinc-300">
            <Lock className="w-4 h-4 text-amber-500 shrink-0" />
            <span>
              ¿Quieres acumular puntos y revisar tu historial? Inicia sesión.
            </span>
          </div>
          <Button size="sm" variant="outline" asChild className="border-zinc-800 text-zinc-300 hover:bg-zinc-900">
            <Link href="/login?redirect=/checkout">Iniciar sesión</Link>
          </Button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="space-y-2">
          <label htmlFor="name" className="text-zinc-300 text-xs font-semibold">Nombre Completo *</label>
          <div className="relative">
            <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <Input
              id="name"
              placeholder="Juan Pérez"
              value={customer.name}
              onChange={(e) =>
                setCustomer((c) => ({ ...c, name: e.target.value }))
              }
              className="pl-11 bg-zinc-900/60 border-zinc-800 text-white rounded-xl focus:border-amber-500 placeholder-zinc-600"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="email" className="text-zinc-300 text-xs font-semibold">Correo Electrónico *</label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <Input
              id="email"
              type="email"
              placeholder="juan.perez@email.cl"
              value={customer.email}
              onChange={(e) =>
                setCustomer((c) => ({ ...c, email: e.target.value }))
              }
              className="pl-11 bg-zinc-900/60 border-zinc-800 text-white rounded-xl focus:border-amber-500 placeholder-zinc-600"
            />
          </div>
        </div>

        <div className="space-y-2 sm:col-span-2">
          <label htmlFor="phone" className="text-zinc-300 text-xs font-semibold">Teléfono *</label>
          <div className="relative">
            <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <Input
              id="phone"
              placeholder="+56 9 1234 5678"
              value={customer.phone}
              onChange={(e) =>
                setCustomer((c) => ({ ...c, phone: e.target.value }))
              }
              className="pl-11 bg-zinc-900/60 border-zinc-800 text-white rounded-xl focus:border-amber-500 placeholder-zinc-600"
            />
          </div>
        </div>
      </div>
    </GlassCard>
  );
}

/* ================================================================== */
/* Step 2 — Address                                                   */
/* ================================================================== */

function StepAddress({
  address,
  setAddress,
  deliveryMethod,
}: {
  address: AddressInfo;
  setAddress: (updater: (a: AddressInfo) => AddressInfo) => void;
  deliveryMethod: DeliveryMethod;
}) {
  const isDelivery = deliveryMethod === 'delivery';

  return (
    <GlassCard>
      <StepHeader
        icon={MapPin}
        title="Despacho de Pedido"
        subtitle={
          isDelivery
            ? 'Ingresa tu dirección de entrega dentro de Santiago.'
            : 'No necesitas dirección para retiro o consumo en mesa.'
        }
      />

      {!isDelivery ? (
        <div className="rounded-2xl bg-zinc-900/50 border border-zinc-800 p-8 text-center">
          <Store className="w-10 h-10 text-amber-500 mx-auto mb-3" />
          <p className="text-zinc-400">
            Seleccionaste <span className="text-amber-500 font-semibold">
              {deliveryMethod === 'pickup' ? 'Retiro en Local' : 'Servicio en Mesa'}
            </span>. Puedes continuar directamente al siguiente paso.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="comuna" className="text-zinc-300 text-xs font-semibold">Comuna (Santiago) *</label>
              <select
                id="comuna"
                value={address.comuna}
                onChange={(e) =>
                  setAddress((a) => ({ ...a, comuna: e.target.value }))
                }
                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 h-10 text-sm text-zinc-300 hover:bg-zinc-850 focus:outline-none focus:border-amber-500 cursor-pointer"
              >
                <option value="">Selecciona tu comuna</option>
                {SANTIAGO_COMUNAS.map((comuna) => (
                  <option key={comuna} value={comuna}>{comuna}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label htmlFor="street" className="text-zinc-300 text-xs font-semibold">Calle y Número *</label>
              <Input
                id="street"
                placeholder="Av. Providencia 1234, Depto 402"
                value={address.street}
                onChange={(e) =>
                  setAddress((a) => ({ ...a, street: e.target.value }))
                }
                className="bg-zinc-900/60 border-zinc-800 text-white rounded-xl focus:border-amber-500 placeholder-zinc-600"
              />
            </div>
          </div>

          {/* Mapa con OSM personalizado en Santiago */}
          <div className="relative rounded-2xl overflow-hidden h-65 lg:h-auto min-h-60 border border-zinc-900">
            <iframe
              src="https://www.openstreetmap.org/export/embed.html?bbox=-70.6800%2C-33.4800%2C-70.5800%2C-33.4000&layer=mapnik"
              className="w-full h-full"
              style={{
                border: 0,
                filter:
                  'invert(0.92) hue-rotate(180deg) brightness(0.9) contrast(0.95)',
              }}
              loading="lazy"
              title="Mapa de Santiago"
            />
            <div className="absolute bottom-3 left-3 right-3 bg-zinc-950/80 backdrop-blur-md border border-zinc-800 rounded-xl p-3 flex items-center gap-2 pointer-events-none">
              <MapPin className="w-4 h-4 text-amber-500 shrink-0" />
              <span className="text-xs text-zinc-300 truncate">
                {address.street
                  ? `${address.street}${address.comuna ? `, ${address.comuna}` : ''}`
                  : 'Ingresa tu dirección de Santiago'}
              </span>
            </div>
          </div>
        </div>
      )}
    </GlassCard>
  );
}

/* ================================================================== */
/* Step 3 — Delivery method                                          */
/* ================================================================== */

function StepDelivery({
  deliveryMethod,
  setDeliveryMethod,
  deliveryFee,
  subtotal,
}: {
  deliveryMethod: DeliveryMethod;
  setDeliveryMethod: (m: DeliveryMethod) => void;
  deliveryFee: number;
  subtotal: number;
}) {
  return (
    <GlassCard>
      <StepHeader
        icon={Truck}
        title="Forma de Entrega"
        subtitle="Selecciona cómo prefieres obtener tu comida."
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {DELIVERY_OPTIONS.map((opt) => {
          const selected = deliveryMethod === opt.id;
          const Icon = opt.icon;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setDeliveryMethod(opt.id)}
              className={cn(
                'relative text-left rounded-2xl p-6 border-2 transition-all overflow-hidden group',
                selected
                  ? 'border-amber-500 bg-amber-500/5'
                  : 'border-zinc-900 bg-zinc-900/20 hover:border-zinc-800'
              )}
            >
              {selected && (
                <motion.div
                  layoutId="delivery-selected"
                  className="absolute -top-px -right-px"
                >
                  <div className="w-7 h-7 rounded-bl-2xl rounded-tr-2xl bg-amber-500 flex items-center justify-center">
                    <Check className="w-4 h-4 text-black stroke-[3px]" />
                  </div>
                </motion.div>
              )}
              <div
                className={cn(
                  'w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-colors',
                  selected
                    ? 'bg-amber-500 text-black'
                    : 'bg-zinc-900 text-zinc-500 group-hover:text-white'
                )}
              >
                <Icon className="w-6 h-6" />
              </div>
              <h3 className="font-display text-lg font-bold mb-1 text-white">
                {opt.label}
              </h3>
              <p className="text-sm text-zinc-400">{opt.description}</p>
            </button>
          );
        })}
      </div>

      {/* Costo de Despacho */}
      <div className="mt-6 rounded-2xl bg-zinc-900/20 border border-zinc-900 p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Truck className="w-5 h-5 text-amber-500" />
            <span className="text-sm font-medium text-white">Valor Despacho</span>
          </div>
          {deliveryMethod === 'delivery' ? (
            <span className="text-sm font-semibold text-amber-500">
              {deliveryFee === 0 ? 'Gratis' : formatCLP(deliveryFee)}
            </span>
          ) : (
            <span className="text-sm text-zinc-400">Sin costo adicional</span>
          )}
        </div>
        {deliveryMethod === 'delivery' && (
          <p className="text-xs text-zinc-500 mt-2">
            {deliveryFee === 0
              ? `¡Despacho gratuito! Superaste el monto mínimo de ${formatCLP(45000)}.`
              : `Despacho gratis en compras sobre ${formatCLP(45000)}. Compra actual: ${formatCLP(subtotal)}.`}
          </p>
        )}
      </div>
    </GlassCard>
  );
}

/* ================================================================== */
/* Step 4 — Payment                                                   */
/* ================================================================== */

function StepPayment({
  paymentMethod,
  setPaymentMethod,
  card,
  setCard,
  address,
  setAddress,
  subtotal,
  tax,
  deliveryFee,
  tip,
  total,
  couponDiscount,
  items,
  deliveryMethod,
  deliveryAddressString,
}: {
  paymentMethod: PaymentMethod;
  setPaymentMethod: (m: PaymentMethod) => void;
  card: { number: string; expiry: string; cvc: string };
  setCard: (updater: (c: { number: string; expiry: string; cvc: string }) => { number: string; expiry: string; cvc: string }) => void;
  address: AddressInfo;
  setAddress: (updater: (a: AddressInfo) => AddressInfo) => void;
  subtotal: number;
  tax: number;
  deliveryFee: number;
  tip: number;
  total: number;
  couponDiscount: number;
  items: { product: { id: string; name: string; price: number; discount_price: number | null; image_url: string | null }; quantity: number }[];
  deliveryMethod: DeliveryMethod;
  deliveryAddressString: string | null;
}) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">
      {/* Opciones de pago */}
      <div className="lg:col-span-3 space-y-6">
        <GlassCard>
          <StepHeader
            icon={CreditCard}
            title="Detalles de Pago"
            subtitle="Elige el medio de pago electrónico de tu preferencia."
          />

          <div className="grid grid-cols-2 gap-3">
            {PAYMENT_OPTIONS.map((opt) => {
              const selected = paymentMethod === opt.id;
              const Icon = opt.icon;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPaymentMethod(opt.id)}
                  className={cn(
                    'flex items-center gap-3 rounded-2xl p-4 border-2 transition-all text-left',
                    selected
                      ? 'border-amber-500 bg-amber-500/5'
                      : 'border-zinc-900 bg-zinc-900/20 hover:border-zinc-800'
                  )}
                >
                  <div
                    className={cn(
                      'w-10 h-10 rounded-xl flex items-center justify-center transition-colors',
                      selected
                        ? 'bg-amber-500 text-black'
                        : 'bg-zinc-900 text-zinc-500'
                    )}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="font-semibold text-sm text-zinc-200">{opt.label}</span>
                  {selected && (
                    <Check className="w-4 h-4 text-amber-500 ml-auto" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Formulario de tarjeta con auto-formateo */}
          <AnimatePresence>
            {paymentMethod === 'card' && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="mt-6 space-y-4">
                  <div className="space-y-2">
                    <label htmlFor="card-number" className="text-zinc-300 text-xs font-medium">Número de tarjeta</label>
                    <Input
                      id="card-number"
                      placeholder="4567 1234 5678 9012"
                      maxLength={19}
                      value={card.number}
                      onChange={(e) => {
                        const targetVal = e.target.value.replace(/\s?/g, '').replace(/[^0-9]/g, '');
                        let formatted = '';
                        for (let i = 0; i < targetVal.length; i++) {
                          if (i > 0 && i % 4 === 0) formatted += ' ';
                          formatted += targetVal[i];
                        }
                        setCard((c) => ({ ...c, number: formatted }));
                      }}
                      className="bg-zinc-900/60 border-zinc-800 text-white rounded-xl focus:border-amber-500 placeholder-zinc-600"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label htmlFor="card-expiry" className="text-zinc-300 text-xs font-medium">Vencimiento</label>
                      <Input
                        id="card-expiry"
                        placeholder="MM/AA"
                        maxLength={5}
                        value={card.expiry}
                        onChange={(e) => {
                          const targetVal = e.target.value.replace(/\//g, '').replace(/[^0-9]/g, '');
                          let formatted = targetVal;
                          if (targetVal.length >= 2) {
                            formatted = targetVal.slice(0, 2) + '/' + targetVal.slice(2);
                          }
                          setCard((c) => ({ ...c, expiry: formatted }));
                        }}
                        className="bg-zinc-900/60 border-zinc-800 text-white rounded-xl focus:border-amber-500 placeholder-zinc-600"
                      />
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="card-cvc" className="text-zinc-300 text-xs font-medium">CVV / CVC</label>
                      <Input
                        id="card-cvc"
                        placeholder="123"
                        maxLength={4}
                        value={card.cvc}
                        type="password"
                        onChange={(e) => {
                          const targetVal = e.target.value.replace(/[^0-9]/g, '');
                          setCard((c) => ({ ...c, cvc: targetVal }));
                        }}
                        className="bg-zinc-900/60 border-zinc-800 text-white rounded-xl focus:border-amber-500 placeholder-zinc-600"
                      />
                    </div>
                  </div>
                  <p className="text-xs text-zinc-500 flex items-center gap-1.5 pt-1">
                    <Lock className="w-3.5 h-3.5 text-amber-500" />
                    Pasarela cifrada con Webpay / Transbank. Simulación de pago segura.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Notas de Cocina / Envío */}
          <div className="mt-6 space-y-2">
            <label htmlFor="notes" className="text-zinc-300 text-xs font-medium">Indicaciones especiales (Opcional)</label>
            <textarea
              id="notes"
              placeholder="Sin cebolla, tocar timbre de depto, dejar en conserjería, etc."
              value={address.notes}
              onChange={(e) => setAddress((a) => ({ ...a, notes: e.target.value }))}
              rows={3}
              className="w-full rounded-xl bg-zinc-900 border border-zinc-850 px-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-amber-500 resize-none transition-colors"
            />
          </div>
        </GlassCard>
      </div>

      {/* Resumen del carro flotante */}
      <div className="lg:col-span-2">
        <GlassCard className="lg:sticky lg:top-24">
          <h3 className="font-display text-lg font-bold mb-4 flex items-center gap-2 text-white">
            <ShoppingBag className="w-5 h-5 text-amber-500" />
            Orden de Pedido
          </h3>

          <div className="space-y-3 max-h-52 overflow-y-auto pr-1 no-scrollbar mb-4 border-b border-zinc-900 pb-4">
            {items.map((item) => {
              const unit = item.product.discount_price || item.product.price;
              return (
                <div
                  key={item.product.id}
                  className="flex items-center gap-3 text-sm text-zinc-300"
                >
                  <div className="w-10 h-10 rounded-lg overflow-hidden bg-zinc-950 shrink-0 border border-zinc-900">
                    {item.product.image_url && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.product.image_url}
                        alt={item.product.name}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="truncate font-medium text-white">{item.product.name}</p>
                    <p className="text-xs text-zinc-500">
                      Cant. {item.quantity} × {formatCLP(unit)}
                    </p>
                  </div>
                  <span className="font-semibold text-zinc-300">
                    {formatCLP(unit * item.quantity)}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="space-y-2 text-sm text-zinc-400">
            <Row label="Subtotal" value={formatCLP(subtotal)} />
            {couponDiscount > 0 && (
              <Row
                label="Cupón Descuento"
                value={`-${formatCLP(couponDiscount)}`}
                className="text-emerald-500 font-medium"
              />
            )}
            <Row label="IVA (19% incl.)" value={formatCLP(tax)} muted />
            <Row
              label="Despacho"
              value={
                deliveryMethod === 'delivery'
                  ? deliveryFee === 0
                    ? 'Gratis'
                    : formatCLP(deliveryFee)
                  : 'Sin costo'
              }
              muted
            />
            {tip > 0 && (
              <Row label="Propina" value={formatCLP((subtotal * tip) / 100)} muted />
            )}
            <div className="flex justify-between font-bold text-base pt-3 border-t border-zinc-900">
              <span className="text-white">Total Final</span>
              <span className="text-amber-500">{formatCLP(total)}</span>
            </div>
          </div>

          {deliveryMethod === 'delivery' && deliveryAddressString && (
            <div className="mt-4 flex items-start gap-2 text-xs text-zinc-500 bg-zinc-900/40 border border-zinc-900 rounded-xl p-3">
              <MapPin className="w-3.5 h-3.5 text-amber-500 mt-0.5 shrink-0" />
              <span>{deliveryAddressString}, Santiago</span>
            </div>
          )}
        </GlassCard>
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  muted,
  className,
}: {
  label: string;
  value: string;
  muted?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex justify-between',
        muted && 'text-zinc-500',
        className
      )}
    >
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}

/* ================================================================== */
/* Step 5 — Confirmation                                              */
/* ================================================================== */

function StepConfirmation({
  orderNumber,
  savedOrder,
}: {
  orderNumber: string | null;
  savedOrder: {
    items: { name: string; quantity: number; total_price: number }[];
    total: number;
    method: DeliveryMethod;
    payment: PaymentMethod;
  } | null;
}) {
  const methodLabel =
    savedOrder?.method === 'delivery'
      ? 'Delivery a Domicilio'
      : savedOrder?.method === 'pickup'
      ? 'Retiro en Restaurante'
      : 'Servicio en Mesa';

  return (
    <div className="max-w-2xl mx-auto">
      <GlassCard className="text-center">
        {/* Animación del check con Framer Motion */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', damping: 12, stiffness: 200 }}
          className="w-20 h-20 mx-auto rounded-full bg-amber-500 flex items-center justify-center mb-6"
        >
          <Check className="w-10 h-10 text-black stroke-[3.5px]" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <PartyPopper className="w-7 h-7 text-amber-500 mx-auto mb-2 animate-bounce" />
          <h2 className="font-display text-3xl font-bold mb-2 text-white">
            ¡Compra Confirmada!
          </h2>
          <p className="text-zinc-400 mb-6 text-sm">
            Tu orden ha sido ingresada de forma segura a nuestra cocina y está siendo preparada con los más altos estándares.
          </p>
        </motion.div>

        {/* Nro de Pedido */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 }}
          className="inline-block rounded-2xl bg-zinc-900 border border-zinc-800 px-6 py-3 mb-8 shadow-inner"
        >
          <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1 font-semibold">
            Código de Seguimiento
          </p>
          <p className="font-display text-2xl font-bold text-amber-500 tracking-wider">
            {orderNumber ?? 'LUM-000000'}
          </p>
        </motion.div>

        {/* Resumen Final del Pedido */}
        {savedOrder && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="text-left rounded-2xl bg-zinc-950/60 border border-zinc-900 p-5 mb-8"
          >
            <h3 className="font-bold text-sm mb-4 flex items-center gap-2 text-white pb-2 border-b border-zinc-900">
              <ShoppingBag className="w-4 h-4 text-amber-500" />
              Resumen del Pedido
            </h3>
            <div className="space-y-2 mb-4">
              {savedOrder.items.map((item, i) => (
                <div
                  key={i}
                  className="flex justify-between text-sm text-zinc-300"
                >
                  <span className="text-zinc-400">
                    {item.quantity} × {item.name}
                  </span>
                  <span className="font-medium">{formatCLP(item.total_price)}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-zinc-900 pt-3 space-y-2 text-sm text-zinc-400">
              <div className="flex justify-between">
                <span>Entrega</span>
                <span className="text-white font-medium">{methodLabel}</span>
              </div>
              <div className="flex justify-between">
                <span>Forma de Pago</span>
                <span className="capitalize text-white font-medium">
                  {savedOrder.payment === 'googlepay'
                    ? 'Google Pay'
                    : savedOrder.payment === 'applepay'
                    ? 'Apple Pay'
                    : savedOrder.payment === 'card'
                    ? 'Tarjeta Bancaria'
                    : 'Efectivo'}
                </span>
              </div>
              <div className="flex justify-between font-bold text-base pt-2 border-t border-zinc-900 text-white">
                <span>Total Cancelado</span>
                <span className="text-amber-500">
                  {formatCLP(savedOrder.total)}
                </span>
              </div>
            </div>
          </motion.div>
        )}

        {/* Acciones */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-3"
        >
          <Button size="lg" className="w-full sm:w-auto bg-amber-500 hover:bg-amber-600 text-black font-bold rounded-full px-6" asChild>
            <Link href="/">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Volver al Inicio
            </Link>
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="w-full sm:w-auto border-zinc-800 text-zinc-300 hover:bg-zinc-900 rounded-full px-6 bg-zinc-950"
            asChild
          >
            <Link href="/menu">Seguir Explorando</Link>
          </Button>
        </motion.div>
      </GlassCard>
    </div>
  );
}