'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Minus, Trash2, ShoppingBag, Tag } from 'lucide-react';
import { useState } from 'react';
import Link from 'next/link';

// Importaciones con rutas relativas seguras
import { Button } from './ui/button';
import { Input } from './ui/input';
import { useCart } from '../lib/cart-context';
import { formatCLP } from '../lib/utils';

export function CartDrawer() {
  const {
    items,
    isOpen,
    closeCart,
    updateQuantity,
    removeItem,
    subtotal,
    tax,
    deliveryFee,
    tip,
    setTip,
    total,
    itemCount,
    couponCode,
    couponDiscount,
    applyCoupon,
    removeCoupon,
  } = useCart();

  const [couponInput, setCouponInput] = useState('');

  const tipOptions = [0, 5, 10, 15];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay de fondo */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
          />
          {/* Panel deslizante */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed right-0 top-0 bottom-0 w-full sm:w-105 bg-zinc-950 border-l border-zinc-900 z-50 flex flex-col text-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-zinc-900">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-amber-500" />
                <h2 className="font-display text-lg font-semibold text-white">
                  Tu Carrito
                </h2>
                {itemCount > 0 && (
                  <span className="text-sm text-zinc-500 font-medium">
                    ({itemCount})
                  </span>
                )}
              </div>
              <button
                onClick={closeCart}
                className="p-2 rounded-full text-zinc-400 hover:text-white hover:bg-zinc-900 transition-colors"
                aria-label="Cerrar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-4 p-8 text-center">
                <div className="w-20 h-20 rounded-full bg-zinc-900 flex items-center justify-center border border-zinc-800">
                  <ShoppingBag className="w-10 h-10 text-zinc-600" />
                </div>
                <p className="text-zinc-400">
                  Tu carrito está vacío
                </p>
                <Button 
                  onClick={closeCart} 
                  asChild
                  className="bg-amber-500 hover:bg-amber-600 text-black font-semibold rounded-full"
                >
                  <Link href="/menu">Ver Menú</Link>
                </Button>
              </div>
            ) : (
              <>
                {/* Items */}
                <div className="flex-1 overflow-y-auto p-5 space-y-4 no-scrollbar">
                  {items.map((item) => (
                    <motion.div
                      key={item.product.id}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="flex gap-3 bg-zinc-900/40 rounded-2xl p-3 border border-zinc-900"
                    >
                      <div className="w-16 h-16 rounded-xl overflow-hidden bg-zinc-950 shrink-0 border border-zinc-800/50">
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
                        <h3 className="font-medium text-sm truncate text-white">
                          {item.product.name}
                        </h3>
                        <p className="text-amber-500 font-semibold text-sm mt-0.5">
                          {formatCLP(
                            (item.product.discount_price || item.product.price) * item.quantity
                          )}
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <button
                            onClick={() =>
                              updateQuantity(
                                item.product.id,
                                item.quantity - 1
                              )
                            }
                            className="w-6 h-6 rounded-full bg-zinc-900 text-zinc-400 flex items-center justify-center hover:bg-zinc-800 hover:text-white transition-colors border border-zinc-800"
                            aria-label="Disminuir"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-sm font-medium w-6 text-center text-white">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() =>
                              updateQuantity(
                                item.product.id,
                                item.quantity + 1
                              )
                            }
                            className="w-6 h-6 rounded-full bg-zinc-900 text-zinc-400 flex items-center justify-center hover:bg-zinc-800 hover:text-white transition-colors border border-zinc-800"
                            aria-label="Aumentar"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => removeItem(item.product.id)}
                            className="ml-auto p-1 text-zinc-500 hover:text-red-500 transition-colors"
                            aria-label="Eliminar"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Summary / Desglose de Pago */}
                <div className="border-t border-zinc-900 p-5 space-y-3 bg-zinc-950">
                  {/* Coupon */}
                  {couponCode ? (
                    <div className="flex items-center justify-between bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-3">
                      <div className="flex items-center gap-2">
                        <Tag className="w-4 h-4 text-emerald-500" />
                        <span className="text-sm font-medium text-emerald-400">
                          {couponCode}
                        </span>
                      </div>
                      <button
                        onClick={removeCoupon}
                        className="text-xs text-zinc-500 hover:text-red-500 font-medium transition-colors"
                      >
                        Quitar
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <Input
                        placeholder="Código de cupón"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        className="text-sm bg-zinc-900 border-zinc-800 text-white placeholder-zinc-500 rounded-lg"
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          applyCoupon(couponInput);
                          setCouponInput('');
                        }}
                        className="border-zinc-800 text-zinc-300 hover:bg-zinc-900 hover:text-white"
                      >
                        Aplicar
                      </Button>
                    </div>
                  )}

                  {/* Tip / Propina */}
                  <div>
                    <p className="text-xs text-zinc-500 mb-2 font-medium">
                      Agregar Propina para el repartidor
                    </p>
                    <div className="flex gap-2">
                      {tipOptions.map((t) => (
                        <button
                          key={t}
                          onClick={() => setTip(t)}
                          className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
                            tip === t
                              ? 'bg-amber-500 text-black border-amber-500'
                              : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:bg-zinc-850 hover:text-white'
                          }`}
                        >
                          {t === 0 ? 'Sin propina' : `${t}%`}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Totals */}
                  <div className="space-y-1.5 text-sm pt-2">
                    <div className="flex justify-between text-zinc-400">
                      <span>Subtotal</span>
                      <span>{formatCLP(subtotal)}</span>
                    </div>
                    {couponDiscount > 0 && (
                      <div className="flex justify-between text-emerald-500">
                        <span>Descuento</span>
                        <span>-{formatCLP(couponDiscount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-zinc-400">
                      {/* Adaptado a IVA del 19% de Chile */}
                      <span>IVA (19% incl.)</span>
                      <span>{formatCLP(tax)}</span>
                    </div>
                    <div className="flex justify-between text-zinc-400">
                      <span>Despacho</span>
                      <span>
                        {deliveryFee === 0
                          ? 'Gratis'
                          : formatCLP(deliveryFee)}
                      </span>
                    </div>
                    {tip > 0 && (
                      <div className="flex justify-between text-zinc-400">
                        <span>Propina ({tip}%)</span>
                        <span>{formatCLP((subtotal * tip) / 100)}</span>
                      </div>
                    )}
                    <div className="flex justify-between font-bold text-base pt-2.5 border-t border-zinc-900">
                      <span className="text-white">Total</span>
                      <span className="text-amber-500">{formatCLP(total)}</span>
                    </div>
                  </div>

                  <Button 
                    className="w-full bg-amber-500 hover:bg-amber-600 text-black font-bold text-sm h-11 rounded-full shadow-lg transition-all" 
                    size="lg" 
                    asChild
                  >
                    <Link href="/checkout">Ir a Pagar (Checkout)</Link>
                  </Button>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}