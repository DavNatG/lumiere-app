'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link'; // <-- Importado para la navegación externa al admin
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Package,
  ClipboardList,
  CalendarDays,
  Users,
  Tag,
  Settings,
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingBag,
  UserCircle,
  Receipt,
  Plus,
  Loader2,
  ChevronLeft,
  Menu,
  Clock,
  Home, // <-- Icono para volver a la tienda
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { supabase, type Order, type Product, type Reservation } from '@/lib/supabase';
import { type User } from '@supabase/supabase-js';

/* ----------------------------- Types & config ---------------------------- */

type ViewId =
  | 'dashboard'
  | 'productos'
  | 'pedidos'
  | 'reservas'
  | 'clientes'
  | 'promociones'
  | 'configuracion';

interface NavItem {
  id: ViewId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'productos', label: 'Productos', icon: Package },
  { id: 'pedidos', label: 'Pedidos', icon: ClipboardList },
  { id: 'reservas', label: 'Reservas', icon: CalendarDays },
  { id: 'clientes', label: 'Clientes', icon: Users },
  { id: 'promociones', label: 'Promociones', icon: Tag },
  { id: 'configuracion', label: 'Configuración', icon: Settings },
];

const GOLD = 'hsl(43 74% 56%)';
const WINE = 'hsl(348 58% 52%)';
const GREEN = 'hsl(142 71% 45%)';
const AMBER = 'hsl(38 92% 50%)';
const BLUE = 'hsl(210 80% 60%)';
const PIE_COLORS = [GOLD, WINE, GREEN, AMBER, BLUE];

const ORDER_STATUSES = [
  'Todos',
  'pendiente',
  'preparando',
  'listo',
  'en reparto',
  'entregado',
  'cancelado',
] as const;

const statusBadge = (status: string) => {
  const s = status.toLowerCase();
  if (s === 'entregado') return <Badge className="bg-success/20 text-success border-success/30">Entregado</Badge>;
  if (s === 'en reparto') return <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30">En reparto</Badge>;
  if (s === 'listo') return <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30">Listo</Badge>;
  if (s === 'preparando') return <Badge className="bg-primary/20 text-primary border-primary/30">Preparando</Badge>;
  if (s === 'cancelado') return <Badge variant="destructive">Cancelado</Badge>;
  return <Badge variant="outline">Pendiente</Badge>;
};

// Formateador localizado para Chile en CLP sin decimales
const fmtCurrency = (n: number) =>
  new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', minimumFractionDigits: 0 }).format(n);

const fmtDate = (d: string) => new Date(d).toLocaleDateString('es-CL', { day: '2-digit', month: 'short', year: 'numeric' });
const fmtTime = (d: string) => new Date(d).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' });

const TOP_PRODUCTS = [
  { name: 'Bife de Chorizo', ventas: 142 },
  { name: 'Lumière Signature', ventas: 118 },
  { name: 'Margherita', ventas: 96 },
  { name: 'Old Fashioned', ventas: 84 },
  { name: 'Ravioles de Langosta', ventas: 67 },
  { name: 'Tiramisú', ventas: 52 },
];

/* --------------------------- Interfaces de Tipado --------------------------- */

interface TooltipPayloadItem {
  name: string;
  value: number | string;
  color?: string;
  fill?: string;
}

interface ChartTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
}

/* --------------------------- Small UI helpers --------------------------- */

function KpiCard({
  title, value, icon: Icon, trend, trendUp, loading,
}: { title: string; value: string; icon: React.ComponentType<{ className?: string }>; trend: string; trendUp: boolean; loading: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="glass rounded-xl p-5 relative overflow-hidden group"
    >
      <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-primary/10 blur-2xl transition-opacity group-hover:opacity-80" />
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs uppercase tracking-wider text-muted-foreground">{title}</p>
          {loading ? (
            <Skeleton className="mt-2 h-7 w-24" />
          ) : (
            <p className="mt-2 text-2xl font-display font-semibold text-foreground">{value}</p>
          )}
        </div>
        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <div className="mt-3 flex items-center gap-1.5 text-xs">
        {trendUp ? (
          <TrendingUp className="h-3.5 w-3.5 text-success" />
        ) : (
          <TrendingDown className="h-3.5 w-3.5 text-destructive" />
        )}
        <span className={trendUp ? 'text-success' : 'text-destructive'}>{trend}</span>
        <span className="text-muted-foreground">vs. ayer</span>
      </div>
    </motion.div>
  );
}

function ChartCard({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <Card className={`glass rounded-xl border-white/5 bg-transparent ${className ?? ''}`}>
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-display font-medium">{title}</CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

function ChartTooltip({ active, payload, label }: ChartTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-strong rounded-lg px-3 py-2 text-xs border border-white/10">
      {label && <p className="mb-1 font-medium text-foreground">{label}</p>}
      {payload.map((p, i) => (
        <p key={i} className="text-muted-foreground">
          <span style={{ color: p.color || p.fill }} className="font-medium">{p.name}:</span> {typeof p.value === 'number' && p.name === 'ventas' ? fmtCurrency(p.value) : p.value}
        </p>
      ))}
    </div>
  );
}

function TableSkeleton({ rows = 5, cols = 4 }: { rows?: number; cols?: number }) {
  return (
    <div className="space-y-3 p-4">
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex gap-4">
          {Array.from({ length: cols }).map((_, c) => (
            <Skeleton key={c} className="h-5 flex-1" />
          ))}
        </div>
      ))}
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return <div className="py-12 text-center text-sm text-muted-foreground">{message}</div>;
}

/* ------------------------------ Dashboard view -------------------------- */

function DashboardView({ 
  orders, 
  reservations, 
  loading,
  isMounted 
}: { 
  orders: Order[]; 
  reservations: Reservation[]; 
  loading: boolean;
  isMounted: boolean;
}) {
  const today = new Date().toDateString();
  
  const todayOrders = useMemo(() => orders.filter((o) => new Date(o.created_at).toDateString() === today), [orders, today]);
  const todaySales = useMemo(() => todayOrders.reduce((s, o) => s + Number(o.total ?? 0), 0), [todayOrders]);
  const avgTicket = useMemo(() => todayOrders.length ? todaySales / todayOrders.length : 0, [todayOrders, todaySales]);
  const pendingRes = useMemo(() => reservations.filter((r) => r.status.toLowerCase() === 'pendiente').length, [reservations]);
  const totalCustomers = useMemo(() => new Set(orders.map(o => o.user_id).filter(Boolean)).size, [orders]);
  const recent = useMemo(() => [...orders].sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at)).slice(0, 6), [orders]);

  const hourlySalesData = useMemo(() => {
    const map = Array.from({ length: 12 }, (_, i) => {
      const h = 11 + i;
      return { hour: `${h}:00`, ventas: 0 };
    });
    todayOrders.forEach((o) => {
      const hour = new Date(o.created_at).getHours();
      const slot = map.find((item) => item.hour === `${hour}:00`);
      if (slot) slot.ventas += Math.round(Number(o.total ?? 0));
    });
    return map;
  }, [todayOrders]);

  const ordersByStatusData = useMemo(() => {
    const statuses = [
      { key: 'entregado', label: 'Entregado' },
      { key: 'en reparto', label: 'En reparto' },
      { key: 'listo', label: 'Listo' },
      { key: 'preparando', label: 'Preparando' },
      { key: 'pendiente', label: 'Pendiente' },
    ];
    return statuses.map((s) => {
      const count = orders.filter((o) => o.status?.toLowerCase() === s.key).length;
      return { name: s.label, value: count };
    });
  }, [orders]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard title="Ventas del día" value={fmtCurrency(todaySales)} icon={DollarSign} trend="+12.5%" trendUp loading={loading} />
        <KpiCard title="Pedidos" value={String(todayOrders.length)} icon={ShoppingBag} trend="+8.2%" trendUp loading={loading} />
        <KpiCard title="Clientes Únicos" value={String(totalCustomers)} icon={UserCircle} trend="+3.1%" trendUp loading={loading} />
        <KpiCard title="Ticket promedio" value={fmtCurrency(avgTicket)} icon={Receipt} trend="-2.4%" trendUp={false} loading={loading} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <ChartCard title="Ventas por hour (hoy)" className="lg:col-span-2">
          {isMounted ? (
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={hourlySalesData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="goldGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={GOLD} stopOpacity={0.5} />
                    <stop offset="100%" stopColor={GOLD} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(0 0% 16%)" vertical={false} />
                <XAxis dataKey="hour" stroke="hsl(0 0% 64%)" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="hsl(0 0% 64%)" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v}`} />
                <Tooltip content={<ChartTooltip />} />
                <Area type="monotone" dataKey="ventas" stroke={GOLD} strokeWidth={2.5} fill="url(#goldGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <Skeleton className="h-70 w-full rounded-lg" />
          )}
        </ChartCard>

        <ChartCard title="Pedidos por estado">
          {isMounted ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={ordersByStatusData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3}>
                  {ordersByStatusData.map((_, i) => (
                    <Cell key={i} stroke="none" fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <Skeleton className="h-70 w-full rounded-lg" />
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            {ordersByStatusData.map((s, i) => (
              <div key={s.name} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: PIE_COLORS[i % PIE_COLORS.length] }} />
                {s.name} ({s.value})
              </div>
            ))}
          </div>
        </ChartCard>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <ChartCard title="Top productos" className="lg:col-span-1">
          {isMounted ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={TOP_PRODUCTS} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(0 0% 16%)" horizontal={false} />
                <XAxis type="number" stroke="hsl(0 0% 64%)" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis type="category" dataKey="name" stroke="hsl(0 0% 64%)" fontSize={10} tickLine={false} axisLine={false} width={110} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                <Bar dataKey="ventas" fill={WINE} radius={[0, 4, 4, 0]} barSize={16} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <Skeleton className="h-70 w-full rounded-lg" />
          )}
        </ChartCard>

        <Card className="glass rounded-xl border-white/5 bg-transparent lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-display font-medium">Pedidos recientes</CardTitle>
            <Badge className="bg-accent/20 text-accent border-accent/30">{pendingRes} reservas pendientes</Badge>
          </CardHeader>
          <CardContent>
            {loading ? (
              <TableSkeleton rows={5} cols={4} />
            ) : recent.length === 0 ? (
              <EmptyState message="No hay pedidos recientes" />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="border-white/5 hover:bg-transparent">
                    <TableHead className="text-xs uppercase text-muted-foreground">Pedido</TableHead>
                    <TableHead className="text-xs uppercase text-muted-foreground">Estado</TableHead>
                    <TableHead className="text-xs uppercase text-muted-foreground">Total</TableHead>
                    <TableHead className="text-xs uppercase text-muted-foreground">Fecha</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recent.map((o) => (
                    <TableRow key={o.id} className="border-white/5">
                      <TableCell className="font-medium">{o.order_number}</TableCell>
                      <TableCell>{statusBadge(o.status)}</TableCell>
                      <TableCell className="font-medium">{fmtCurrency(Number(o.total))}</TableCell>
                      <TableCell className="text-muted-foreground">{fmtDate(o.created_at)} · {fmtTime(o.created_at)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

/* ------------------------------ Productos view -------------------------- */

function ProductosView({ products, loading }: { products: (Product & { categories?: { name: string } | null })[]; loading: boolean }) {
  return (
    <Card className="glass rounded-xl border-white/5 bg-transparent">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-lg font-display">Productos</CardTitle>
          <p className="text-sm text-muted-foreground">{products.length || 0} productos en catálogo</p>
        </div>
        <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
          <Plus className="mr-1.5 h-4 w-4" /> Agregar Producto
        </Button>
      </CardHeader>
      <CardContent>
        {loading ? (
          <TableSkeleton rows={6} cols={5} />
        ) : products.length === 0 ? (
          <EmptyState message="No hay productos cargados" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="border-white/5 hover:bg-transparent">
                <TableHead className="w-16">Imagen</TableHead>
                <TableHead className="text-xs uppercase text-muted-foreground">Nombre</TableHead>
                <TableHead className="text-xs uppercase text-muted-foreground">Categoría</TableHead>
                <TableHead className="text-xs uppercase text-muted-foreground">Precio</TableHead>
                <TableHead className="text-xs uppercase text-muted-foreground">Stock</TableHead>
                <TableHead className="text-xs uppercase text-muted-foreground">Disponible</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((p) => (
                <TableRow key={p.id} className="border-white/5">
                  <TableCell>
                    {p.image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.image_url} alt={p.name} className="h-11 w-11 rounded-lg object-cover" />
                    ) : (
                      <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                        <Package className="h-4 w-4" />
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="font-medium">{p.name}</TableCell>
                  <TableCell className="text-muted-foreground">{p.categories?.name ?? '—'}</TableCell>
                  <TableCell className="font-medium">{fmtCurrency(Number(p.price))}</TableCell>
                  <TableCell>
                    <span className={p.stock_quantity > 5 ? 'text-foreground' : 'text-amber-400'}>
                      {p.stock_quantity}
                    </span>
                  </TableCell>
                  <TableCell>
                    {p.is_available ? (
                      <Badge className="bg-success/20 text-success border-success/30">Sí</Badge>
                    ) : (
                      <Badge variant="outline" className="text-muted-foreground">No</Badge>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}

/* ------------------------------- Pedidos view --------------------------- */

function PedidosView({ orders, loading }: { orders: Order[]; loading: boolean }) {
  const [filter, setFilter] = useState<string>('Todos');
  const filtered = filter === 'Todos' ? orders : orders.filter((o) => o.status.toLowerCase() === filter.toLowerCase());

  return (
    <Card className="glass rounded-xl border-white/5 bg-transparent">
      <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="text-lg font-display">Pedidos</CardTitle>
          <p className="text-sm text-muted-foreground">{filtered.length} pedidos</p>
        </div>
        <Tabs value={filter} onValueChange={setFilter}>
          <TabsList className="flex h-auto flex-wrap gap-1 bg-muted/50 p-1">
            {ORDER_STATUSES.map((s) => (
              <TabsTrigger key={s} value={s} className="text-xs capitalize data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                {s}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </CardHeader>
      <CardContent>
        {loading ? (
          <TableSkeleton rows={6} cols={5} />
        ) : filtered.length === 0 ? (
          <EmptyState message="No hay pedidos para este filtro" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="border-white/5 hover:bg-transparent">
                <TableHead className="text-xs uppercase text-muted-foreground">Pedido</TableHead>
                <TableHead className="text-xs uppercase text-muted-foreground">Tipo</TableHead>
                <TableHead className="text-xs uppercase text-muted-foreground">Estado</TableHead>
                <TableHead className="text-xs uppercase text-muted-foreground">Total</TableHead>
                <TableHead className="text-xs uppercase text-muted-foreground">Fecha</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((o) => (
                <TableRow key={o.id} className="border-white/5">
                  <TableCell className="font-medium">{o.order_number}</TableCell>
                  <TableCell className="capitalize text-muted-foreground">{o.order_type}</TableCell>
                  <TableCell>{statusBadge(o.status)}</TableCell>
                  <TableCell className="font-medium">{fmtCurrency(Number(o.total))}</TableCell>
                  <TableCell className="text-muted-foreground">{fmtDate(o.created_at)} · {fmtTime(o.created_at)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}

/* ------------------------------ Reservas view --------------------------- */

function ReservasView({ reservations, loading }: { reservations: Reservation[]; loading: boolean }) {
  return (
    <Card className="glass rounded-xl border-white/5 bg-transparent">
      <CardHeader>
        <CardTitle className="text-lg font-display">Reservas</CardTitle>
        <p className="text-sm text-muted-foreground">{reservations.length} reservas registradas</p>
      </CardHeader>
      <CardContent>
        {loading ? (
          <TableSkeleton rows={5} cols={4} />
        ) : reservations.length === 0 ? (
          <EmptyState message="No hay reservas cargadas" />
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="border-white/5 hover:bg-transparent">
                <TableHead className="text-xs uppercase text-muted-foreground">Fecha</TableHead>
                <TableHead className="text-xs uppercase text-muted-foreground">Hora</TableHead>
                <TableHead className="text-xs uppercase text-muted-foreground">Comensales</TableHead>
                <TableHead className="text-xs uppercase text-muted-foreground">Estado</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reservations.map((r) => (
                <TableRow key={r.id} className="border-white/5">
                  <TableCell className="font-medium">{fmtDate(r.date)}</TableCell>
                  <TableCell className="text-muted-foreground">{r.time}</TableCell>
                  <TableCell>
                    <span className="inline-flex items-center gap-1.5 text-foreground">
                      <Users className="h-3.5 w-3.5 text-primary" /> {r.party_size}
                    </span>
                  </TableCell>
                  <TableCell>{statusBadge(r.status)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}

/* --------------------------- Placeholder view --------------------------- */

function PlaceholderView({ title, icon: Icon }: { title: string; icon: React.ComponentType<{ className?: string }> }) {
  return (
    <Card className="glass flex min-h-[50vh] flex-col items-center justify-center rounded-xl border-white/5 bg-transparent text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Icon className="h-8 w-8" />
      </div>
      <h2 className="mt-4 text-xl font-display font-semibold">{title}</h2>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">
        Esta sección estará disponible próximamente. Estamos preparando una experiencia premium para gestionar {title.toLowerCase()}.
      </p>
    </Card>
  );
}

/* ------------------------------- Main page ------------------------------ */

export default function AdminPage() {
  const router = useRouter();
  const [view, setView] = useState<ViewId>('dashboard');
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  
  // Parche de hidratación y sesión
  const [isMounted, setIsMounted] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [user, setUser] = useState<User | null>(null);

  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<(Product & { categories?: { name: string } | null })[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);

  // 1. Efecto para controlar hidratación y validar sesión con Supabase
  useEffect(() => {
    const handle = setTimeout(() => {
      setIsMounted(true);
    }, 0);

    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push('/login');
      } else {
        setUser(session.user);
        setCheckingAuth(false);
      }
    };

    checkSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        router.push('/login');
      } else {
        setUser(session.user);
      }
    });

    return () => {
      clearTimeout(handle);
      subscription.unsubscribe();
    };
  }, [router]);

  // 2. Efecto para cargar los datos del panel con soporte Realtime en vivo
  useEffect(() => {
    if (checkingAuth) return;

    let active = true;

    const fetchDashboardData = async () => {
      try {
        const [o, p, r] = await Promise.all([
          supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(100),
          supabase.from('products').select('*, categories(name)').order('created_at', { ascending: false }),
          supabase.from('reservations').select('*').order('date', { ascending: false }).limit(100),
        ]);
        
        if (!active) return;
        
        if (!o.error) setOrders(o.data as Order[]);
        if (!p.error) setProducts(p.data as (Product & { categories?: { name: string } | null })[]);
        if (!r.error) setReservations(r.data as Reservation[]);
      } catch (e) {
        console.error('Error loading admin data:', e);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchDashboardData();

    const realtimeChannel = supabase
      .channel('admin_live_updates')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
        fetchDashboardData();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reservations' }, () => {
        fetchDashboardData();
      })
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(realtimeChannel);
    };
  }, [checkingAuth]);

  const activeLabel = NAV_ITEMS.find((n) => n.id === view)?.label ?? 'Dashboard';

  const renderView = () => {
    switch (view) {
      case 'dashboard': 
        return (
          <DashboardView 
            orders={orders} 
            reservations={reservations} 
            loading={loading} 
            isMounted={isMounted}
          />
        );
      case 'productos': return <ProductosView products={products} loading={loading} />;
      case 'pedidos': return <PedidosView orders={orders} loading={loading} />;
      case 'reservas': return <ReservasView reservations={reservations} loading={loading} />;
      case 'clientes': return <PlaceholderView title="Clientes" icon={Users} />;
      case 'promociones': return <PlaceholderView title="Promociones" icon={Tag} />;
      case 'configuracion': return <PlaceholderView title="Configuración" icon={Settings} />;
    }
  };

  if (!isMounted || checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground animate-pulse">Comprobando credenciales de administrador...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Sidebar — desktop */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-white/5 bg-card/40 backdrop-blur-xl transition-all duration-300 md:flex ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div className="flex h-16 items-center gap-2 border-b border-white/5 px-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-linear-to-br from-primary to-accent text-primary-foreground">
            <span className="font-display text-lg font-bold">L</span>
          </div>
          {!collapsed && (
            <div className="overflow-hidden">
              <p className="font-display text-lg font-semibold leading-tight text-gradient-gold">Lumière</p>
              <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Admin Panel</p>
            </div>
          )}
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3 no-scrollbar">
          {NAV_ITEMS.map((item) => {
            const active = view === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setView(item.id)}
                title={item.label}
                className={`group relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all ${
                  active ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-white/5 hover:text-foreground'
                }`}
              >
                {active && <motion.span layoutId="navActive" className="absolute left-0 h-7 w-1 rounded-r-full bg-primary" />}
                <item.icon className="h-5 w-5 shrink-0" />
                {!collapsed && <span className="font-medium Ramillas">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* ACCESO DIRECTO: Volver a la vista pública de la tienda (Escritorio) */}
        <div className="px-3 mb-2">
          <Link href="/">
            <button
              className="group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-muted-foreground transition-all hover:bg-white/5 hover:text-foreground"
              title="Volver a la Tienda"
            >
              <Home className="h-5 w-5 shrink-0 text-amber-500/80 transition-colors group-hover:text-amber-400" />
              {!collapsed && <span className="font-medium">Volver a la Tienda</span>}
            </button>
          </Link>
        </div>

        <div className="border-t border-white/5 p-3">
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-white/5 hover:text-foreground"
          >
            <ChevronLeft className={`h-4 w-4 transition-transform ${collapsed ? 'rotate-180' : ''}`} />
            {!collapsed && <span>Contraer</span>}
          </button>
        </div>
      </aside>

      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
            />
            <motion.aside
              initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 26, stiffness: 240 }}
              className="fixed inset-y-0 left-0 z-50 w-64 border-r border-white/5 bg-card/95 backdrop-blur-xl md:hidden"
            >
              <div className="flex h-16 items-center gap-2 border-b border-white/5 px-4">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-linear-to-br from-primary to-accent text-primary-foreground">
                  <span className="font-display text-lg font-bold">L</span>
                </div>
                <div>
                  <p className="font-display text-lg font-semibold leading-tight text-gradient-gold">Lumière</p>
                  <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Admin Panel</p>
                </div>
              </div>
              <nav className="space-y-1 p-3">
                {NAV_ITEMS.map((item) => {
                  const active = view === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => { setView(item.id); setMobileOpen(false); }}
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all ${
                        active ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-white/5 hover:text-foreground'
                      }`}
                    >
                      <item.icon className="h-5 w-5" />
                      <span className="font-medium">{item.label}</span>
                    </button>
                  );
                })}
              </nav>

              {/* ACCESO DIRECTO: Volver a la vista pública de la tienda (Móvil) */}
              <div className="px-3 mt-4 border-t border-white/5 pt-4">
                <Link href="/">
                  <button
                    onClick={() => setMobileOpen(false)}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-muted-foreground transition-all hover:bg-white/5 hover:text-foreground"
                  >
                    <Home className="h-5 w-5 text-amber-500/80" />
                    <span className="font-medium">Volver a la Tienda</span>
                  </button>
                </Link>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className={`flex min-h-screen flex-col transition-all duration-300 ${collapsed ? 'md:pl-20' : 'md:pl-64'}`}>
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/5 bg-background/80 px-4 backdrop-blur-xl md:px-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setMobileOpen(true)}>
              <Menu className="h-5 w-5" />
            </Button>
            <h1 className="font-display text-lg font-semibold capitalize sm:text-xl">{activeLabel}</h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-lg bg-muted/40 px-3 py-1.5 text-xs text-muted-foreground sm:flex">
              <Clock className="h-3.5 w-3.5" />
              {isMounted ? (
                new Date().toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' })
              ) : (
                "Cargando..."
              )}
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-linear-to-br from-primary to-accent text-sm font-semibold text-primary-foreground">
              {user?.email ? user.email.charAt(0).toUpperCase() : 'A'}
            </div>
          </div>
        </header>

        {/* View content */}
        <main className="flex-1 p-4 md:p-6">
          {loading && view === 'dashboard' ? (
            <div className="flex h-64 items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={view}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3 }}
              >
                {renderView()}
              </motion.div>
            </AnimatePresence>
          )}
        </main>
      </div>

      {/* Bottom nav — mobile */}
      <nav className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-white/5 bg-card/90 px-2 py-2 backdrop-blur-xl md:hidden">
        {NAV_ITEMS.slice(0, 5).map((item) => {
          const active = view === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setView(item.id)}
              className={`flex flex-col items-center gap-0.5 rounded-lg px-2 py-1.5 text-[10px] transition-colors ${
                active ? 'text-primary' : 'text-muted-foreground'
              }`}
            >
              <item.icon className="h-5 w-5" />
              <span className="font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}