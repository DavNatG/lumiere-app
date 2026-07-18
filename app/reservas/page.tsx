'use client';

import React, { useState, useEffect, useMemo, SyntheticEvent} from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import Link from 'next/link';
import {
  Calendar as CalendarIcon,
  Clock,
  Users,
  UtensilsCrossed,
  MapPin,
  Check,
  Loader2,
  LogIn,
  StickyNote,
} from 'lucide-react';

// Componentes del layout y ui (Uso de alias global @/)
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { CartDrawer } from '@/components/cart-drawer';
import { Calendar } from '@/components/ui/calendar';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

// Conexión a Supabase y utilidades (Uso de alias global @/)
import { supabase, type RestaurantTable } from '@/lib/supabase';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

// Generar bloques horarios desde las 12:00 a las 23:00 en intervalos de 30 minutos
const TIME_SLOTS = (() => {
  const slots: string[] = [];
  for (let h = 12; h <= 23; h++) {
    slots.push(`${String(h).padStart(2, '0')}:00`);
    if (h < 23) slots.push(`${String(h).padStart(2, '0')}:30`);
  }
  return slots;
})();

const PARTY_SIZES = Array.from({ length: 10 }, (_, i) => i + 1);

export default function ReservationsPage() {
  const [tables, setTables] = useState<RestaurantTable[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [success, setSuccess] = useState(false);

  // Estados de selección de reserva
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [partySize, setPartySize] = useState<number>(2);
  const [selectedTableId, setSelectedTableId] = useState<string>('');
  const [notes, setNotes] = useState('');

  // Verificar estado de autenticación (vincular a Supabase Auth)
  useEffect(() => {
    let mounted = true;

    async function checkAuth() {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!mounted) return;
      if (session?.user) {
        setUserId(session.user.id);
      }
      setAuthChecked(true);
    }

    checkAuth();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (!mounted) return;
        setUserId(session?.user?.id ?? null);
        setAuthChecked(true);
      }
    );

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  // Cargar mesas reales desde tu Supabase
  useEffect(() => {
    let mounted = true;
    async function fetchTables() {
      const { data, error } = await supabase
        .from('tables')
        .select('*')
        .eq('is_active', true)
        .order('seats', { ascending: true });

      if (!mounted) return;
      if (error) {
        toast.error('No se pudieron cargar las mesas disponibles.');
      } else {
        setTables(data || []);
      }
      setLoading(false);
    }
    fetchTables();

    return () => {
      mounted = false;
    };
  }, []);

  // Validación de formulario
  const isFormValid = useMemo(
    () =>
      !!selectedDate && !!selectedTime && !!selectedTableId && partySize > 0,
    [selectedDate, selectedTime, selectedTableId, partySize]
  );

  const selectedTable = useMemo(
    () => tables.find((t) => t.id === selectedTableId),
    [tables, selectedTableId]
  );

  // Filtrar mesas físicamente aptas para albergar el número de comensales elegido
  const filteredTables = useMemo(() => {
    return tables.filter((t) => t.seats >= partySize);
  }, [tables, partySize]);

// Si cambia el party size, deseleccionar la mesa si ya no cumple con los asientos mínimos
  useEffect(() => {
    if (selectedTable && selectedTable.seats < partySize) {
      // Usamos un timeout o programamos la actualización de forma segura
      const handle = setTimeout(() => {
        setSelectedTableId('');
      }, 0);
      return () => clearTimeout(handle);
    }
  }, [partySize, selectedTable]);

  // Guardar la reserva
  async function handleSubmit(e: SyntheticEvent) {
    e.preventDefault();

    if (!userId) {
      toast.error('Debes iniciar sesión para hacer una reserva.', {
        description: 'Te redirigiremos a la pantalla de acceso.',
      });
      return;
    }
    if (!isFormValid) {
      toast.error('Por favor, completa todos los campos requeridos.');
      return;
    }

    setSubmitting(true);

    try {
      // Ajuste de fecha local para evitar desfases de zona horaria al guardar
      const offset = selectedDate!.getTimezoneOffset();
      const localDate = new Date(selectedDate!.getTime() - (offset * 60 * 1000));
      const dateStr = localDate.toISOString().split('T')[0];

      const { error } = await supabase.from('reservations').insert({
        user_id: userId,
        table_id: selectedTableId,
        date: dateStr,
        time: `${selectedTime}:00`, // Formato TIME esperado por PostgreSQL
        party_size: partySize,
        status: 'pending',
        notes: notes.trim() || null,
      });

      if (error) throw error;

      setSuccess(true);
      toast.success('¡Reserva creada con éxito!', {
        description: 'Te contactaremos a la brevedad para confirmar tu mesa.',
        duration: 5000,
      });

      // Resetear campos
      setSelectedDate(undefined);
      setSelectedTime('');
      setPartySize(2);
      setSelectedTableId('');
      setNotes('');
    } catch {
      toast.error('Hubo un error al crear la reserva. Por favor intenta de nuevo.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <Navbar />
      <CartDrawer />

      {/* HERO HEADER */}
      <section className="relative pt-32 pb-16 px-4 sm:px-6 lg:px-8 overflow-hidden bg-zinc-950">
        {/* Background glow */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-150 h-100 bg-amber-500/10 rounded-full blur-[120px]" />
          <div className="absolute top-40 right-10 w-75 h-75 bg-amber-500/5 rounded-full blur-[100px]" />
        </div>

        <div className="relative max-w-4xl mx-auto text-center">
          <motion.span
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-zinc-900 border border-zinc-800 text-sm text-amber-500 font-medium mb-6 animate-fade-in"
          >
            Reservas en línea
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight mb-4 text-white"
          >
            Reserva tu <span className="text-amber-500">mesa</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-lg text-zinc-400 max-w-2xl mx-auto"
          >
            Elige la fecha, el horario y la mesa que prefieras. Te esperamos para una experiencia gastronómica inolvidable.
          </motion.p>
        </div>
      </section>

      {/* MAIN CONTENT */}
      <section className="pb-24 px-4 sm:px-6 lg:px-8 bg-zinc-950 text-white">
        <div className="max-w-7xl mx-auto">
          {/* Not logged in warning */}
          {authChecked && !userId && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8 max-w-5xl mx-auto"
            >
              <Card className="bg-zinc-900/40 border-zinc-900 rounded-3xl backdrop-blur-md shadow-xl">
                <CardContent className="p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-4 text-left">
                    <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center shrink-0">
                      <LogIn className="w-6 h-6 text-amber-500" />
                    </div>
                    <div>
                      <p className="font-semibold mb-0.5 text-white">
                        Necesitás iniciar sesión
                      </p>
                      <p className="text-sm text-zinc-400">
                        Iniciá sesión para crear y gestionar tus reservas.
                      </p>
                    </div>
                  </div>
                  <Button asChild className="rounded-full px-6 bg-amber-500 hover:bg-amber-600 text-black font-bold h-11 shrink-0">
                    <Link href="/login?redirect=/reservas">
                      <LogIn className="w-4 h-4 mr-2" />
                      Iniciar sesión
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )}

          <AnimatePresence mode="wait">
            {success ? (
              <motion.div
                key="success-message"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="max-w-xl mx-auto bg-zinc-900/40 border border-zinc-900 rounded-3xl p-8 text-center shadow-2xl"
              >
                <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto mb-4">
                  <Check className="w-8 h-8 text-emerald-500 stroke-[3px]" />
                </div>
                <h2 className="font-display text-2xl font-bold mb-2 text-white">
                  ¡Mesa Solicitada!
                </h2>
                <p className="text-zinc-400 mb-6 text-sm leading-relaxed">
                  Tu solicitud de reserva ha sido enviada con éxito. Te hemos despachado un correo electrónico con los detalles a tu bandeja y te confirmaremos en breve.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <Button onClick={() => setSuccess(false)} className="bg-amber-500 hover:bg-amber-600 text-black font-bold rounded-full px-6">
                    Hacer otra reserva
                  </Button>
                  <Button asChild variant="outline" className="border-zinc-800 text-zinc-300 hover:bg-zinc-900 rounded-full px-6 bg-zinc-950">
                    <Link href="/menu">Explorar Platos</Link>
                  </Button>
                </div>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} key="booking-form">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* LEFT COLUMN — Date, Time, Party Size */}
                  <div className="lg:col-span-2 space-y-6">
                    {/* Date & Party Size */}
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5 }}
                    >
                      <Card className="bg-zinc-900/40 border-zinc-900 rounded-3xl h-full shadow-xl">
                        <CardHeader className="border-b border-zinc-900 pb-4">
                          <CardTitle className="font-display text-xl flex items-center gap-2 text-white">
                            <CalendarIcon className="w-5 h-5 text-amber-500" />
                            Fecha y comensales
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6 pt-6">
                          {/* Calendar */}
                          <div>
                            <label className="text-sm text-zinc-400 mb-3 block font-medium">
                              Elegí una fecha
                            </label>
                            <div className="flex justify-center rounded-2xl bg-zinc-950/45 border border-zinc-900 p-2">
                              <Calendar
                                mode="single"
                                selected={selectedDate}
                                onSelect={setSelectedDate}
                                disabled={(date) =>
                                  date < new Date(new Date().setHours(0, 0, 0, 0))
                                }
                                locale={es}
                                classNames={{
                                  day_selected:
                                    'bg-amber-500 text-black font-bold hover:bg-amber-500 hover:text-black',
                                  day_today:
                                    'bg-amber-500/10 text-amber-500 border border-amber-500/20',
                                }}
                              />
                            </div>
                          </div>

                          {/* Party Size */}
                          <div>
                            <label className="text-sm text-zinc-400 mb-3 flex items-center gap-1.5 font-medium">
                              <Users className="w-4 h-4 text-amber-500" />
                              Cantidad de comensales
                            </label>
                            <div className="flex flex-wrap gap-2">
                              {PARTY_SIZES.map((size) => (
                                <motion.button
                                  key={size}
                                  type="button"
                                  whileTap={{ scale: 0.95 }}
                                  onClick={() => setPartySize(size)}
                                  className={cn(
                                    'w-11 h-11 rounded-xl text-sm font-semibold transition-all border',
                                    partySize === size
                                      ? 'bg-amber-500 text-black border-amber-500 shadow-lg shadow-amber-500/10 font-bold'
                                      : 'bg-zinc-900/60 border-zinc-850 text-zinc-400 hover:text-white hover:border-zinc-800'
                                  )}
                                >
                                  {size}
                                </motion.button>
                              ))}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>

                    {/* Time Slots */}
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: 0.1 }}
                    >
                      <Card className="bg-zinc-900/40 border-zinc-900 rounded-3xl h-full shadow-xl">
                        <CardHeader className="border-b border-zinc-900 pb-4">
                          <CardTitle className="font-display text-xl flex items-center gap-2 text-white">
                            <Clock className="w-5 h-5 text-amber-500" />
                            Horario
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-6">
                          <label className="text-sm text-zinc-400 mb-3 block font-medium">
                            Elegí un horario
                          </label>
                          <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-2">
                            {TIME_SLOTS.map((slot, i) => (
                              <motion.button
                                key={slot}
                                type="button"
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: i * 0.015 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => setSelectedTime(slot)}
                                className={cn(
                                  'h-11 rounded-xl text-sm font-medium transition-all border',
                                  selectedTime === slot
                                    ? 'bg-amber-500 text-black border-amber-500 shadow-lg shadow-amber-500/10 font-bold'
                                    : 'bg-zinc-900/60 border-zinc-850 text-zinc-400 hover:text-white hover:border-zinc-800'
                                )}
                              >
                                {slot}
                              </motion.button>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>

                    {/* Table Selection */}
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: 0.2 }}
                    >
                      <Card className="bg-zinc-900/40 border-zinc-900 rounded-3xl h-full shadow-xl">
                        <CardHeader className="border-b border-zinc-900 pb-4">
                          <CardTitle className="font-display text-xl flex items-center gap-2 text-white">
                            <UtensilsCrossed className="w-5 h-5 text-amber-500" />
                            Elige tu mesa
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-6">
                          {loading ? (
                            <div className="flex items-center justify-center py-12">
                              <Loader2 className="w-6 h-6 animate-spin text-amber-500" />
                            </div>
                          ) : filteredTables.length === 0 ? (
                            <div className="text-center py-12 text-zinc-500">
                              <UtensilsCrossed className="w-10 h-10 mx-auto mb-3 opacity-30 text-amber-500" />
                              <p className="text-sm">No hay mesas disponibles con la capacidad requerida.</p>
                            </div>
                          ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                              {filteredTables.map((table, i) => {
                                const isSelected = selectedTableId === table.id;
                                return (
                                  <motion.button
                                    key={table.id}
                                    type="button"
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.05 }}
                                    whileHover={{ y: -4 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={() => setSelectedTableId(table.id)}
                                    className={cn(
                                      'relative text-left rounded-2xl p-5 border transition-all overflow-hidden flex flex-col',
                                      isSelected
                                        ? 'border-amber-500 bg-amber-500/5 shadow-lg shadow-amber-500/5'
                                        : 'bg-zinc-900/60 border-zinc-850 text-zinc-400 hover:border-zinc-800 hover:text-white'
                                    )}
                                  >
                                    {/* Selected indicator */}
                                    {isSelected && (
                                      <motion.div
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        className="absolute top-3.5 right-3.5 w-6 h-6 rounded-full bg-amber-500 flex items-center justify-center"
                                      >
                                        <Check className="w-3.5 h-3.5 text-black stroke-[3px]" />
                                      </motion.div>
                                    )}

                                    <div className={cn(
                                      'w-11 h-11 rounded-xl flex items-center justify-center mb-3 transition-colors',
                                      isSelected ? 'bg-amber-500 text-black' : 'bg-zinc-900 text-zinc-400'
                                    )}>
                                      <UtensilsCrossed className="w-5 h-5" />
                                    </div>

                                    <h4 className="font-display font-bold text-base mb-1 text-white">
                                      {table.name}
                                    </h4>

                                    <div className="flex items-center gap-3 text-xs text-zinc-500 mt-0.5">
                                      <span className="flex items-center gap-1">
                                        <Users className="w-3.5 h-3.5" />
                                        {table.seats} personas
                                      </span>
                                      {table.location && (
                                        <span className="flex items-center gap-1 capitalize">
                                          <MapPin className="w-3.5 h-3.5" />
                                          {table.location}
                                        </span>
                                      )}
                                    </div>
                                  </motion.button>
                                );
                              })}
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    </motion.div>
                  </div>

                  {/* RIGHT COLUMN — Summary & Submit */}
                  <div className="lg:col-span-1">
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: 0.15 }}
                      className="lg:sticky lg:top-24"
                    >
                      <Card className="bg-zinc-900/40 border-zinc-900 rounded-3xl shadow-xl">
                        <CardHeader className="border-b border-zinc-900 pb-4">
                          <CardTitle className="font-display text-xl flex items-center gap-2 text-white">
                            Resumen
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-5 pt-6">
                          {/* Summary rows */}
                          <div className="space-y-3">
                            <SummaryRow
                              icon={CalendarIcon}
                              label="Fecha"
                              value={
                                selectedDate
                                  ? format(selectedDate, "d 'de' MMMM, yyyy", {
                                      locale: es,
                                    })
                                  : 'Sin seleccionar'
                              }
                              active={!!selectedDate}
                            />
                            <SummaryRow
                              icon={Clock}
                              label="Horario"
                              value={selectedTime || 'Sin seleccionar'}
                              active={!!selectedTime}
                            />
                            <SummaryRow
                              icon={Users}
                              label="Comensales"
                              value={
                                partySize === 1
                                  ? '1 persona'
                                  : `${partySize} personas`
                              }
                              active
                            />
                            <SummaryRow
                              icon={UtensilsCrossed}
                              label="Mesa"
                              value={selectedTable?.name ? `${selectedTable.name} (${selectedTable.location})` : 'Sin seleccionar'}
                              active={!!selectedTableId}
                            />
                          </div>

                          {/* Notes */}
                          <div className="pt-3 border-t border-zinc-900">
                            <label
                              htmlFor="notes"
                              className="text-sm text-zinc-400 mb-2.5 flex items-center gap-1.5 font-medium"
                            >
                              <StickyNote className="w-4 h-4 text-zinc-500" />
                              Notas especiales
                            </label>
                            <Textarea
                              id="notes"
                              value={notes}
                              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setNotes(e.target.value)}
                              placeholder="Alergias, ocasión especial, preferencias..."
                              className="bg-zinc-950/60 border-zinc-900 text-white rounded-xl focus:border-amber-500 placeholder-zinc-650 resize-none min-h-22.5"
                              maxLength={500}
                            />
                          </div>

                          {/* Submit */}
                          <Button
                            type="submit"
                            size="lg"
                            className="w-full rounded-full text-base h-12 bg-amber-500 hover:bg-amber-600 text-black font-bold"
                            disabled={
                              !isFormValid ||
                              submitting ||
                              (authChecked && !userId)
                            }
                          >
                            {submitting ? (
                              <>
                                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                                Confirmando...
                              </>
                            ) : (
                              <>
                                <Check className="w-5 h-5 mr-2 stroke-[2.5px]" />
                                Confirmar reserva
                              </>
                            )}
                          </Button>

                          {/* Helper text */}
                          {authChecked && !userId && (
                            <p className="text-xs text-center text-zinc-500">
                              Necesitás{' '}
                              <Link
                                href="/login?redirect=/reservas"
                                className="text-amber-500 hover:underline font-semibold"
                              >
                                iniciar sesión
                              </Link>{' '}
                              para reservar
                            </p>
                          )}
                          {!authChecked && (
                            <p className="text-xs text-center text-zinc-500">
                              Verificando sesión...
                            </p>
                          )}
                          {authChecked && userId && !isFormValid && (
                            <p className="text-xs text-center text-zinc-500">
                              Completá todos los campos para continuar
                            </p>
                          )}

                          {/* Trust badge */}
                          <div className="flex items-center justify-center gap-2 pt-1 text-xs text-zinc-500">
                            Confirmación inmediata 
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  </div>
                </div>
              </form>
            )}
          </AnimatePresence>

          {/* Info banner */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4"
          >
            {[
              {
                icon: Clock,
                title: 'Horario de atención',
                desc: 'Lunes a Domingo · 12:00 - 00:00',
              },
              {
                icon: Users,
                title: 'Grupos grandes',
                desc: 'Para más de 10 personas, contactanos directamente',
              },
              {
                icon: Check,
                title: 'Confirmación',
                desc: 'Recibirás confirmación por email en breve',
              },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-zinc-900/20 border border-zinc-900 rounded-2xl p-5 flex items-start gap-4 backdrop-blur-sm"
              >
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center shrink-0">
                  <item.icon className="w-5 h-5 text-amber-500" />
                </div>
                <div className="text-left">
                  <h4 className="font-semibold text-sm mb-0.5 text-white">
                    {item.title}
                  </h4>
                  <p className="text-xs text-zinc-500">{item.desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <Footer />
    </>
  );
}

/* ---------- Helper Components ---------- */

function SummaryRow({
  icon: Icon,
  label,
  value,
  active,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  active: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 text-sm text-zinc-500">
        <Icon className="w-4 h-4" />
        {label}
      </div>
      <span
        className={cn(
          'text-sm font-semibold text-right',
          active ? 'text-white' : 'text-zinc-650'
        )}
      >
        {value}
      </span>
    </div>
  );
}