# 🍽️ Lumière - Premium Restaurant App & Real-Time Admin Dashboard

Lumière es una aplicación web Full-Stack diseñada para restaurantes de alta gama, que combina una experiencia de cliente elegante y fluida con un potente panel de administración en tiempo real. El sistema permite gestionar un catálogo dinámico de productos, monitorear ventas en tiempo real y visualizar métricas financieras críticas de forma instantánea.

---

## 🚀 Desafíos Técnicos y Soluciones Implementadas

### 1. Arquitectura Reactiva en Tiempo Real (WebSockets)
* **Desafío:** Evitar la recarga constante de la página (*polling*) en el panel de administración para ver nuevas órdenes o cambios en la facturación.
* **Solución:** Implementación de canales de suscripción nativos con **Supabase Realtime**. El dashboard escucha los eventos `INSERT` y `UPDATE` de la base de datos, actualizando los estados de React de forma síncrona y recalculando las gráficas al instante sin alterar el rendimiento de la interfaz.

### 2. Optimización de Renderizado y Tipado Estricto en TypeScript
* **Desafío:** Resolver cuellos de botella en la renderización asíncrona causados por el manejo de sesiones concurrentes y flujos de datos en cascada.
* **Solución:** Se estructuró la arquitectura de tipos heredando correctamente del tipo `Session` oficial de Supabase. Se implementaron estrategias de deferencia de renderizado utilizando macrotareas para garantizar una navegación fluida (60 FPS) tanto en la carta del cliente como en las gráficas complejas.

### 3. Experiencia de Usuario Localizada (UX)
* **Desafío:** Adaptar una interfaz global a las necesidades comerciales específicas del mercado local.
* **Solución:** Localización completa del sistema financiero formateando todas las métricas, precios y resúmenes de transacciones a Pesos Chilenos (**CLP**). Adicionalmente, se integró un mapa interactivo mediante inserción directa parametrizada para geolocalización precisa, estilizado visualmente mediante filtros CSS para acoplarse orgánicamente al modo oscuro de la aplicación.

---

## 🛠️ Stack Tecnológico

* **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS.
* **Backend & Base de Datos:** Supabase (PostgreSQL, Row Level Security, Realtime WebSockets).
* **Gráficas y Animaciones:** Recharts (Gráficos vectoriales reactivos), Framer Motion.
* **Despliegue:** Vercel (CI/CD integrado con GitHub).

---

## ⚙️ Instalación Local

Si deseas clonar el proyecto y correrlo en tu entorno local, sigue estos pasos:

1. **Clonar el repositorio:**
   ```bash
   git clone [https://github.com/DavNatG/lumiere-app.git](https://github.com/DavNatG/lumiere-app.git)
   cd lumiere-app

2. **Instalar dependencias:**

   pnpm install 

3. **Configurar variables de entorno:**
Crea un archivo .env.local en la raíz del proyecto basándote en el archivo .env.example:
NEXT_PUBLIC_SUPABASE_URL=tu_url_de_supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_clave_anonima

4. **Iniciar el servidor de desarrollo:**pnpm dev
