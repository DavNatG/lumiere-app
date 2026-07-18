/*
# Añadir política de INSERT para order_items

## Propósito
La tabla `order_items` contaba anteriormente solo con una política SELECT (`select_own_order_items`)
que permite a los usuarios autenticados leer los artículos pertenecientes a sus propios pedidos.
Sin una política INSERT, el flujo de pago no puede insertar líneas de pedido para un nuevo
pedido; cada inserción falla la comprobación RLS y el pedido parece fallar silenciosamente,
aunque la fila principal en `orders` sí se haya creado.

## Cambios
1. Nueva política en `public.order_items`:
   - `insert_own_order_items` — INSERT, restringida al rol `authenticated`.
   - La cláusula `WITH CHECK` verifica que el usuario sea el propietario del pedido principal referenciado por
     `order_items.order_id` mediante una subconsulta `EXISTS` contra `orders`
     (`orders.id = order_items.order_id AND orders.user_id = auth.uid()`).
   - Esto replica el predicado de propiedad ya utilizado por la política SELECT existente
     `select_own_order_items`, manteniendo la coherencia entre lectura y escritura.

## Seguridad
- Solo el propietario del pedido principal puede insertar artículos en él.
- Sin cláusula `USING` (las políticas INSERT utilizan `WITH CHECK`, no `USING`).
- Idempotente: elimina la política primero si ya existe y luego la vuelve a crear.

## Notas
1. Esto desbloquea el flujo de pago de Lumière (app/checkout/page.tsx), que
   realiza inserciones en `order_items` inmediatamente después de crear el pedido principal.
2. La tabla principal `orders` ya cuenta con `insert_own_orders` con
   `WITH CHECK (auth.uid() = user_id)`, por lo que el `user_id` debe corresponder al
   usuario autenticado; la política de `order_items` deriva la propiedad de
   ese mismo `user_id` en lugar de duplicar una columna `user_id` en `order_items`.
*/

DROP POLICY IF EXISTS "insert_own_order_items" ON order_items;
CREATE POLICY "insert_own_order_items"
ON order_items FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM orders
    WHERE orders.id = order_items.order_id
      AND orders.user_id = auth.uid()
  )
);
