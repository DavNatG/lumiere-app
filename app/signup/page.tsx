'use client';

import { useState, SyntheticEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import {
  UtensilsCrossed,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2,
  Loader2,
} from 'lucide-react';

// Componentes con rutas relativas
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { supabase } from '../../lib/supabase';

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: SyntheticEvent) => {
    e.preventDefault();

    // Validar coincidencia de contraseñas
    if (password !== confirmPassword) {
      toast.error('Las contraseñas no coinciden', {
        description: 'Por favor, verifica que ambas contraseñas sean idénticas.',
      });
      return;
    }

    // Validar longitud de contraseña
    if (password.length < 6) {
      toast.error('Contraseña demasiado corta', {
        description: 'Por seguridad, la contraseña debe tener al menos 6 caracteres.',
      });
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: name,
          },
        },
      });

      if (error) {
        if (error.message.toLowerCase().includes('already registered')) {
          toast.error('Este correo ya está registrado', {
            description: 'Intenta iniciar sesión de manera directa.',
          });
        } else {
          toast.error('Error al registrarse', {
            description: error.message,
          });
        }
        return;
      }

      setSuccess(true);
      toast.success('¡Cuenta creada exitosamente!', {
        description: data.session
          ? 'Redirigiendo a tu cuenta...'
          : 'Por favor, revisa tu correo para confirmar tu registro.',
      });

      // Redirección al login después de un breve delay para que lean el éxito
      setTimeout(() => {
        router.push('/login');
      }, 2500);
    } catch {
      toast.error('Ocurrió un error inesperado al intentar crear tu cuenta');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-zinc-950 text-white">
      {/* Left side — Image (hidden on mobile) */}
      <div className="hidden lg:block lg:w-1/2 relative overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="https://images.pexels.com/photos/1813466/pexels-photo-1813466.jpeg"
          alt="Lumière — Experiencia gastronómica premium"
          className="absolute inset-0 w-full h-full object-cover grayscale opacity-80"
        />
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-linear-to-br from-zinc-950/90 via-zinc-950/40 to-amber-500/10" />
        <div className="absolute inset-0 bg-linear-to-t from-zinc-950 via-transparent to-transparent" />

        {/* Content overlay */}
        <div className="relative h-full flex flex-col justify-between p-12 z-10">
          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          >
            <Link href="/" className="inline-flex items-center gap-3 group">
              <div className="w-12 h-12 rounded-xl bg-linear-to-br from-amber-500 to-amber-600 flex items-center justify-center transition-transform group-hover:scale-110 shrink-0">
                <UtensilsCrossed className="w-6 h-6 text-black" />
              </div>
              <span className="font-display text-2xl font-bold tracking-tight text-white">
                Lumière
              </span>
            </Link>
          </motion.div>

          {/* Tagline */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: 'easeOut' }}
            className="max-w-md"
          >
            <h1 className="font-display text-4xl xl:text-5xl font-bold leading-tight mb-4 text-white">
              Únete a la <span className="text-amber-500">experiencia</span> Lumière
            </h1>
            <p className="text-lg text-zinc-400 leading-relaxed">
              Crea tu cuenta y disfruta de pedidos online rápidos en Santiago, reservas directas y promociones exclusivas.
            </p>
          </motion.div>

          {/* Feature bullets */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.4 }}
            className="space-y-3"
          >
            {[
              'Pedidos online con delivery y retiro rápido',
              'Reservas de mesa en tiempo real',
              'Promociones gastronómicas personalizadas',
            ].map((feature, i) => (
              <div key={i} className="flex items-center gap-3 text-sm">
                <CheckCircle2 className="w-5 h-5 text-amber-500 shrink-0" />
                <span className="text-zinc-400 font-medium">{feature}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Right side — Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 relative">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="w-full max-w-md relative z-10"
        >
          {/* Mobile logo */}
          <div className="lg:hidden mb-8 text-center">
            <Link href="/" className="inline-flex items-center gap-3 group">
              <div className="w-12 h-12 rounded-xl bg-linear-to-br from-amber-500 to-amber-600 flex items-center justify-center transition-transform group-hover:scale-110 mx-auto">
                <UtensilsCrossed className="w-6 h-6 text-black" />
              </div>
            </Link>
            <p className="font-display text-2xl font-bold mt-3 text-white">Lumière</p>
          </div>

          {/* Success state */}
          {success ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              className="bg-zinc-900/40 border border-zinc-900 rounded-3xl p-8 text-center shadow-xl"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
                className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto mb-4"
              >
                <CheckCircle2 className="w-8 h-8 text-emerald-500" />
              </motion.div>
              <h2 className="font-display text-2xl font-bold mb-2 text-white">
                ¡Cuenta Creada!
              </h2>
              <p className="text-zinc-400 mb-6 text-sm">
                Tu registro ha sido procesado de manera segura. Te estamos redirigiendo a la pantalla de acceso...
              </p>
              <Button asChild className="w-full bg-amber-500 hover:bg-amber-600 text-black font-bold rounded-full">
                <Link href="/login">Ir a Iniciar Sesión</Link>
              </Button>
            </motion.div>
          ) : (
            <>
              {/* Header */}
              <div className="mb-8">
                <h2 className="font-display text-3xl font-bold mb-2 text-white">
                  Crear Cuenta
                </h2>
                <p className="text-zinc-400">
                  Completa tus datos para unirte a la experiencia Lumière.
                </p>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Name */}
                <div className="space-y-1.5">
                  <label htmlFor="name" className="text-sm font-medium text-zinc-300">
                    Nombre completo
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 pointer-events-none" />
                    <Input
                      id="name"
                      type="text"
                      placeholder="Juan Pérez"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      autoComplete="name"
                      className="pl-11 bg-zinc-900/60 border-zinc-800 text-white rounded-xl focus:border-amber-500 placeholder-zinc-600"
                    />
                  </div>
                </div>

                {/* Email */}
                <div className="space-y-1.5">
                  <label htmlFor="email" className="text-sm font-medium text-zinc-300">
                    Correo electrónico
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 pointer-events-none" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="tu@email.cl"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      autoComplete="email"
                      className="pl-11 bg-zinc-900/60 border-zinc-800 text-white rounded-xl focus:border-amber-500 placeholder-zinc-600"
                    />
                  </div>
                </div>

                {/* Password */}
                <div className="space-y-1.5">
                  <label htmlFor="password" className="text-sm font-medium text-zinc-300">
                    Contraseña
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 pointer-events-none" />
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Mínimo 6 caracteres"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      autoComplete="new-password"
                      className="pl-11 pr-10 bg-zinc-900/60 border-zinc-800 text-white rounded-xl focus:border-amber-500 placeholder-zinc-600"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white transition-colors"
                      aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Confirm Password */}
                <div className="space-y-1.5">
                  <label htmlFor="confirmPassword" className="text-sm font-medium text-zinc-300">
                    Confirmar contraseña
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 pointer-events-none" />
                    <Input
                      id="confirmPassword"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Repite tu contraseña"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      autoComplete="new-password"
                      className="pl-11 bg-zinc-900/60 border-zinc-800 text-white rounded-xl focus:border-amber-500 placeholder-zinc-600"
                    />
                  </div>
                </div>

                {/* Submit */}
                <Button
                  type="submit"
                  disabled={loading}
                  size="lg"
                  className="w-full bg-amber-500 hover:bg-amber-600 text-black font-bold h-12 rounded-full shadow-lg text-base disabled:bg-zinc-800 disabled:text-zinc-600 group mt-2"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin text-black" />
                      Registrando...
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-1">
                      Crear Cuenta
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  )}
                </Button>
              </form>

              {/* Divider */}
              <div className="my-6 flex items-center gap-4">
                <div className="flex-1 h-px bg-zinc-900" />
                <span className="text-xs text-zinc-600 uppercase tracking-wider">
                  o
                </span>
                <div className="flex-1 h-px bg-zinc-900" />
              </div>

              {/* Login link */}
              <p className="text-center text-sm text-zinc-400">
                ¿Ya tienes una cuenta?{' '}
                <Link
                  href="/login"
                  className="text-amber-500 font-bold hover:underline inline-flex items-center gap-1"
                >
                  Inicia sesión aquí
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </p>
            </>
          )}
        </motion.div>
      </div>
    </div>
  );
}