'use client';

import { type Session } from '@supabase/supabase-js';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import {
  UtensilsCrossed,
  Package,
  Heart,
  MapPin,
  CalendarDays,
  Settings,
  LogOut,
  Mail,
  User as UserIcon,
  ChevronRight,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Loader2,
  Pencil,
  Trash2,
  Plus,
  Users,
  Calendar,
  Lock,
} from 'lucide-react';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { CartDrawer } from '@/components/cart-drawer';
import { ProductCard } from '@/components/product-card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import {
  supabase,
  type Order,
  type Reservation,
  type Address,
  type Favorite,
  type Product,
} from '@/lib/supabase';

// ---------- Types for joined queries ----------
type FavoriteWithProduct = Favorite & { product: Product | null };
type OrderWithItems = Order & {
  order_items?: { product_name: string; quantity: number; total_price: number }[];
};

// ---------- Status helpers ----------
const statusConfig: Record<
  string,
  { label: string; color: string; icon: typeof CheckCircle2 }
> = {
  pending: { label: 'Pendiente', color: 'text-warning', icon: AlertCircle },
  processing: { label: 'En proceso', color: 'text-primary', icon: Clock },
  completed: { label: 'Completado', color: 'text-success', icon: CheckCircle2 },
  cancelled: { label: 'Cancelado', color: 'text-destructive', icon: XCircle },
  confirmed: { label: 'Confirmada', color: 'text-success', icon: CheckCircle2 },
  delivered: { label: 'Entregado', color: 'text-success', icon: CheckCircle2 },
};

function getStatus(s: string) {
  return (
    statusConfig[s] || {
      label: s.charAt(0).toUpperCase() + s.slice(1),
      color: 'text-muted-foreground',
      icon: AlertCircle,
    }
  );
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('es-CL', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function formatTime(dateStr: string) {
  return new Date(dateStr).toLocaleTimeString('es-CL', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

// ---------- Loading skeleton ----------
function SkeletonCard() {
  return (
    <div className="glass rounded-2xl p-5 animate-pulse">
      <div className="h-4 w-1/3 bg-muted rounded mb-3" />
      <div className="h-3 w-2/3 bg-muted/60 rounded mb-2" />
      <div className="h-3 w-1/2 bg-muted/60 rounded" />
    </div>
  );
}

function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionHref,
}: {
  icon: typeof Package;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col items-center justify-center text-center py-16 px-4"
    >
      <div className="w-20 h-20 rounded-full bg-secondary flex items-center justify-center mb-4">
        <Icon className="w-10 h-10 text-muted-foreground" />
      </div>
      <h3 className="font-display text-xl font-semibold mb-2">{title}</h3>
      <p className="text-muted-foreground max-w-sm mb-6">{description}</p>
      {actionLabel && actionHref && (
        <Button asChild>
          <Link href={actionHref}>{actionLabel}</Link>
        </Button>
      )}
    </motion.div>
  );
}

export default function PerfilPage() {
  const router = useRouter();
  const [isMounted, setIsMounted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const [orders, setOrders] = useState<OrderWithItems[]>([]);
  const [favorites, setFavorites] = useState<FavoriteWithProduct[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [activeTab, setActiveTab] = useState('historial');
  const [dataLoaded, setDataLoaded] = useState<Set<string>>(new Set());

  // ---------- Check session & Role Redirect ----------
  useEffect(() => {
    let mounted = true;
    
    // Control de hidratación asíncrono para evitar errores en React 19
    const handle = setTimeout(() => {
      setIsMounted(true);
    }, 0);

    (async () => {
      const {
        data: { session: sess },
      } = await supabase.auth.getSession();
      
      if (!mounted) return;
      
      if (!sess) {
        setLoading(false);
        return;
      }

      // DESVÍO INTELIGENTE: Si detecta rol admin, salta directo al panel sin renderizar nada más
      if (sess.user?.user_metadata?.role === 'admin') {
        router.push('/admin');
        return;
      }

      setSession(sess);
      setLoading(false);
    })();

    return () => {
      mounted = false;
      clearTimeout(handle);
    };
  }, [router]);

  // ---------- Fetch data per tab ----------
  const fetchData = useCallback(
    async (tab: string, userId: string) => {
      if (dataLoaded.has(tab)) return;
      try {
        if (tab === 'historial') {
          const { data, error } = await supabase
            .from('orders')
            .select('*, order_items(*)')
            .eq('user_id', userId)
            .order('created_at', { ascending: false });
          if (error) throw error;
          setOrders((data as OrderWithItems[]) || []);
        } else if (tab === 'favoritos') {
          const { data, error } = await supabase
            .from('favorites')
            .select('*, product:products(*)')
            .eq('user_id', userId)
            .order('created_at', { ascending: false });
          if (error) throw error;
          setFavorites((data as FavoriteWithProduct[]) || []);
        } else if (tab === 'direcciones') {
          const { data, error } = await supabase
            .from('addresses')
            .select('*')
            .eq('user_id', userId)
            .order('is_default', { ascending: false });
          if (error) throw error;
          setAddresses((data as Address[]) || []);
        } else if (tab === 'reservas') {
          const { data, error } = await supabase
            .from('reservations')
            .select('*')
            .eq('user_id', userId)
            .order('date', { ascending: false });
          if (error) throw error;
          setReservations((data as Reservation[]) || []);
        }
        setDataLoaded((prev) => new Set(prev).add(tab));
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Intenta nuevamente.';
        toast.error('Error al cargar datos', {
          description: errorMsg,
        });
      }
    },
    [dataLoaded]
  );

  useEffect(() => {
    const userId = session?.user?.id;

    if (userId && !dataLoaded.has(activeTab)) {
      // Deferimos la ejecución para sacarla del hilo síncrono del efecto
      const timer = setTimeout(() => {
        fetchData(activeTab, userId);
      }, 0);

      // Limpiamos el temporizador si el componente se desmonta antes de ejecutar
      return () => clearTimeout(timer);
    }
  }, [session, activeTab, fetchData, dataLoaded]);
    

  // ---------- Logout ----------
  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast.success('Sesión cerrada', {
      description: 'Hasta pronto. ¡Te esperamos de vuelta!',
    });
    router.push('/login');
  };

  // ---------- Loading state ----------
  if (!isMounted || loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  // ---------- Not logged in ----------
  if (!session) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <CartDrawer />
        <div className="pt-32 pb-20 px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-md mx-auto text-center glass rounded-2xl p-10"
          >
            <div className="w-20 h-20 rounded-full bg-secondary flex items-center justify-center mx-auto mb-6">
              <UserIcon className="w-10 h-10 text-muted-foreground" />
            </div>
            <h1 className="font-display text-2xl font-bold mb-3">
              Inicia sesión para ver tu perfil
            </h1>
            <p className="text-muted-foreground mb-8">
              Accede a tu cuenta para ver tus pedidos, favoritos, direcciones y
              reservas.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button asChild size="lg">
                <Link href="/login">Iniciar Sesión</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/signup">Crear Cuenta</Link>
              </Button>
            </div>
          </motion.div>
        </div>
        <Footer />
      </div>
    );
  }

  const userId = session.user.id;
  const userEmail = session.user.email || '';

  const tabConfig = [
    { value: 'historial', label: 'Historial', icon: Package },
    { value: 'favoritos', label: 'Favoritos', icon: Heart },
    { value: 'direcciones', label: 'Direcciones', icon: MapPin },
    { value: 'reservas', label: 'Reservas', icon: CalendarDays },
    { value: 'configuracion', label: 'Configuración', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <CartDrawer />

      {/* Hero / Header */}
      <section className="relative pt-28 pb-12 overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-20 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex flex-col sm:flex-row items-center sm:items-end gap-6 mb-8"
          >
            {/* Avatar */}
            <div className="w-24 h-24 rounded-2xl bg-linear-to-br from-primary to-accent flex items-center justify-center shrink-0">
              <UtensilsCrossed className="w-12 h-12 text-background" />
            </div>

            {/* Info */}
            <div className="text-center sm:text-left flex-1">
              <h1 className="font-display text-3xl sm:text-4xl font-bold mb-1">
                Mi Perfil
              </h1>
              <p className="text-muted-foreground flex items-center justify-center sm:justify-start gap-2">
                <Mail className="w-4 h-4" />
                {userEmail}
              </p>
            </div>

            {/* Logout button (desktop) */}
            <Button
              variant="outline"
              onClick={handleLogout}
              className="hidden sm:flex"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Cerrar Sesión
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Tabs Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="w-full"
        >
          {/* Tabs List — scrollable on mobile */}
          <div className="overflow-x-auto no-scrollbar mb-8">
            <TabsList className="inline-flex w-auto min-w-full sm:w-full">
              {tabConfig.map((tab) => (
                <TabsTrigger
                  key={tab.value}
                  value={tab.value}
                  className="flex items-center gap-2 px-4 py-2"
                >
                  <tab.icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{tab.label}</span>
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          {/* ===== HISTORIAL ===== */}
          <TabsContent value="historial">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <h2 className="font-display text-2xl font-bold mb-6">
                Historial de Pedidos
              </h2>
              {!dataLoaded.has('historial') ? (
                <div className="grid gap-4">
                  <SkeletonCard />
                  <SkeletonCard />
                  <SkeletonCard />
                </div>
              ) : orders.length === 0 ? (
                <EmptyState
                  icon={Package}
                  title="Sin pedidos aún"
                  description="Cuando realices tu primer pedido, aparecerá aquí con todos los detalles."
                  actionLabel="Ver Menú"
                  actionHref="/menu"
                />
              ) : (
                <div className="grid gap-4">
                  {orders.map((order, i) => {
                    const status = getStatus(order.status);
                    const StatusIcon = status.icon;
                    return (
                      <motion.div
                        key={order.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, delay: i * 0.08 }}
                        className="glass rounded-2xl p-5 hover:border-primary/20 border border-transparent transition-colors"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          {/* Left: order info */}
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <span className="font-semibold text-lg">
                                #{order.order_number}
                              </span>
                              <span
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-secondary text-xs font-medium ${status.color}`}
                              >
                                <StatusIcon className="w-3 h-3" />
                                {status.label}
                              </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                              <span className="flex items-center gap-1.5">
                                <Calendar className="w-3.5 h-3.5" />
                                {formatDate(order.created_at)}
                              </span>
                              <span className="flex items-center gap-1.5">
                                <Clock className="w-3.5 h-3.5" />
                                {formatTime(order.created_at)}
                              </span>
                              <span className="capitalize">
                                {order.order_type}
                              </span>
                            </div>
                          </div>

                          {/* Right: total */}
                          <div className="flex items-center justify-between sm:justify-end gap-4 sm:gap-6">
                            <div className="text-right">
                              <p className="text-xs text-muted-foreground uppercase tracking-wider">
                                Total
                              </p>
                              <p className="font-display text-xl font-bold text-primary">
                                ${order.total.toFixed(2)}
                              </p>
                            </div>
                            <ChevronRight className="w-5 h-5 text-muted-foreground" />
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          </TabsContent>

          {/* ===== FAVORITOS ===== */}
          <TabsContent value="favoritos">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <h2 className="font-display text-2xl font-bold mb-6">
                Tus Favoritos
              </h2>
              {!dataLoaded.has('favoritos') ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <SkeletonCard />
                  <SkeletonCard />
                  <SkeletonCard />
                </div>
              ) : favorites.length === 0 ? (
                <EmptyState
                  icon={Heart}
                  title="Sin favoritos aún"
                  description="Marca tus platos preferidos con el corazón y aparecerán aquí."
                  actionLabel="Explorar Menú"
                  actionHref="/menu"
                />
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {favorites.map((fav, i) => {
                    if (!fav.product) return null;
                    return (
                      <ProductCard
                        key={fav.id}
                        product={fav.product}
                        index={i}
                      />
                    );
                  })}
                </div>
              )}
            </motion.div>
          </TabsContent>

          {/* ===== DIRECCIONES ===== */}
          <TabsContent value="direcciones">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display text-2xl font-bold">
                  Mis Direcciones
                </h2>
                <Button size="sm" variant="outline">
                  <Plus className="w-4 h-4 mr-2" />
                  Agregar
                </Button>
              </div>
              {!dataLoaded.has('direcciones') ? (
                <div className="grid gap-4">
                  <SkeletonCard />
                  <SkeletonCard />
                </div>
              ) : addresses.length === 0 ? (
                <EmptyState
                  icon={MapPin}
                  title="Sin direcciones guardadas"
                  description="Agrega direcciones para acelerar tus pedidos de delivery."
                  actionLabel="Ir al Menú"
                  actionHref="/menu"
                />
              ) : (
                <div className="grid gap-4">
                  {addresses.map((addr, i) => (
                    <motion.div
                      key={addr.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: i * 0.08 }}
                      className="glass rounded-2xl p-5 flex items-start justify-between gap-4 hover:border-primary/20 border border-transparent transition-colors"
                    >
                      <div className="flex items-start gap-4 flex-1">
                        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                          <MapPin className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold">
                              {addr.label || 'Dirección'}
                            </h3>
                            {addr.is_default && (
                              <span className="px-2 py-0.5 rounded-full bg-primary/20 text-primary text-xs font-medium">
                                Predeterminada
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {addr.street}
                            {addr.city && `, ${addr.city}`}
                            {addr.state && `, ${addr.state}`}
                            {addr.zip_code && ` (${addr.zip_code})`}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() =>
                            toast.info('Editar dirección', {
                              description: 'Funcionalidad próximamente disponible.',
                            })
                          }
                          className="p-2 rounded-lg hover:bg-secondary transition-colors"
                          aria-label="Editar"
                        >
                          <Pencil className="w-4 h-4 text-muted-foreground" />
                        </button>
                        <button
                          onClick={() =>
                            toast.error('Eliminar dirección', {
                              description: 'Funcionalidad próximamente disponible.',
                            })
                          }
                          className="p-2 rounded-lg hover:bg-destructive/10 transition-colors"
                          aria-label="Eliminar"
                        >
                          <Trash2 className="w-4 h-4 text-muted-foreground hover:text-destructive" />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          </TabsContent>

          {/* ===== RESERVAS ===== */}
          <TabsContent value="reservas">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display text-2xl font-bold">
                  Mis Reservas
                </h2>
                <Button size="sm" asChild>
                  <Link href="/reservas">
                    <Plus className="w-4 h-4 mr-2" />
                    Nueva Reserva
                  </Link>
                </Button>
              </div>
              {!dataLoaded.has('reservas') ? (
                <div className="grid sm:grid-cols-2 gap-4">
                  <SkeletonCard />
                  <SkeletonCard />
                </div>
              ) : reservations.length === 0 ? (
                <EmptyState
                  icon={CalendarDays}
                  title="Sin reservas aún"
                  description="Reserva tu mesa y disfruta de una experiencia gastronómica única."
                  actionLabel="Hacer Reserva"
                  actionHref="/reservas"
                />
              ) : (
                <div className="grid sm:grid-cols-2 gap-4">
                  {reservations.map((res, i) => {
                    const status = getStatus(res.status);
                    const StatusIcon = status.icon;
                    return (
                      <motion.div
                        key={res.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, delay: i * 0.08 }}
                        className="glass rounded-2xl p-5 hover:border-primary/20 border border-transparent transition-colors"
                      >
                        <div className="flex items-center justify-between mb-4">
                          <div className="w-10 h-10 rounded-xl bg-accent/20 flex items-center justify-center">
                            <CalendarDays className="w-5 h-5 text-accent" />
                          </div>
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-secondary text-xs font-medium ${status.color}`}
                          >
                            <StatusIcon className="w-3 h-3" />
                            {status.label}
                          </span>
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center gap-2 text-sm">
                            <Calendar className="w-4 h-4 text-muted-foreground" />
                            <span>{formatDate(res.date)}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <Clock className="w-4 h-4 text-muted-foreground" />
                            <span>{res.time}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <Users className="w-4 h-4 text-muted-foreground" />
                            <span>
                              {res.party_size}{' '}
                              {res.party_size === 1
                                ? 'persona'
                                : 'personas'}
                            </span>
                          </div>
                          {res.notes && (
                            <p className="text-sm text-muted-foreground pt-2 border-t border-border mt-2">
                              {res.notes}
                            </p>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          </TabsContent>

          {/* ===== CONFIGURACIÓN ===== */}
          <TabsContent value="configuracion">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <h2 className="font-display text-2xl font-bold mb-6">
                Configuración
              </h2>

              <div className="max-w-2xl space-y-4">
                {/* Account info card */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                  className="glass rounded-2xl p-6"
                >
                  <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                    <UserIcon className="w-5 h-5 text-primary" />
                    Información de la Cuenta
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
                        Correo Electrónico
                      </p>
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm">{userEmail}</span>
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
                        ID de Usuario
                      </p>
                      <div className="flex items-center gap-2">
                        <Lock className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm font-mono text-muted-foreground">
                          {userId.slice(0, 8)}...{userId.slice(-4)}
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>

                {/* Preferences card (visual) */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.1 }}
                  className="glass rounded-2xl p-6"
                >
                  <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                    <Settings className="w-5 h-5 text-primary" />
                    Preferencias
                  </h3>
                  <div className="space-y-3">
                    {[
                      { label: 'Notificaciones por email', desc: 'Recibir ofertas y novedades' },
                      { label: 'Notificaciones push', desc: 'Estado de pedidos y reservas' },
                      { label: 'Newsletter semanal', desc: 'Promociones exclusivas' },
                    ].map((pref, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between py-2 border-b border-border last:border-0"
                      >
                        <div>
                          <p className="text-sm font-medium">{pref.label}</p>
                          <p className="text-xs text-muted-foreground">
                            {pref.desc}
                          </p>
                        </div>
                        <button
                          onClick={() =>
                            toast.info('Preferencias', {
                              description: 'Funcionalidad próximamente disponible.',
                            })
                          }
                          className="w-10 h-6 rounded-full bg-secondary flex items-center justify-end px-1 hover:bg-muted transition-colors"
                        >
                          <span className="w-4 h-4 rounded-full bg-muted-foreground/40" />
                        </button>
                      </div>
                    ))}
                  </div>
                </motion.div>

                {/* Logout card */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.2 }}
                  className="glass rounded-2xl p-6"
                >
                  <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
                    <LogOut className="w-5 h-5 text-destructive" />
                    Sesión
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Cierra sesión en este dispositivo. Podrás volver a ingresar
                    cuando quieras.
                  </p>
                  <Button
                    variant="outline"
                    onClick={handleLogout}
                    className="w-full sm:w-auto border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    Cerrar Sesión
                  </Button>
                </motion.div>
              </div>
            </motion.div>
          </TabsContent>
        </Tabs>
      </section>

      <Footer />
    </div>
  );
}