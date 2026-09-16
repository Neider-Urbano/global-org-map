# Orbita

Plataforma para visualizar organizaciones, empresas e instituciones y sus sucursales en un mapa interactivo mundial, con panel de administración y mapas embebibles por iframe.

**Stack:** Next.js 16 (App Router) · React 19 · Prisma 7 + PostgreSQL · Leaflet/React-Leaflet · Tailwind CSS 4 · TanStack Query.

> Este proyecto usa una versión de Next.js con cambios importantes respecto a lo habitual (por ejemplo, `middleware.ts` ya no existe: ahora es `proxy.ts`). Antes de tocar código relacionado con routing, revisá `node_modules/next/dist/docs/` — el archivo `AGENTS.md` de este repo explica por qué.

## Requisitos

- Node.js 20.9+ (probado con Node 22)
- Una base PostgreSQL (local, Docker o gestionada — ver `DATABASE_URL` abajo)

## Configuración

1. Instalar dependencias:

   ```bash
   npm install
   ```

2. Copiar `.env.example` a `.env` y completar:

   | Variable | Para qué | Obligatoria |
   | --- | --- | --- |
   | `DATABASE_URL` | Conexión a PostgreSQL | Sí |
   | `JWT_SECRET` | Firma de las cookies de sesión. **El build de producción falla si falta** (`NODE_ENV=production`) | Sí |
   | `NEXT_PUBLIC_APP_NAME` | Nombre mostrado en la UI | No |
   | `NEXT_PUBLIC_CARTO_API_KEY` | Tiles del mapa (capas Oscuro/Estándar). CARTO exige key desde ago-2026, gratis en [carto.com/basemaps/apikey](https://carto.com/basemaps/apikey/) | Recomendada — sin ella los tiles se ven con la marca "API KEY REQUIRED" |

3. Aplicar las migraciones y (opcional) cargar datos de ejemplo:

   ```bash
   npx prisma migrate deploy
   npx prisma db seed
   ```

4. Levantar el servidor de desarrollo:

   ```bash
   npm run dev
   ```

   Abrir [http://localhost:3000](http://localhost:3000).

## Scripts

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción (requiere `DATABASE_URL` y `JWT_SECRET` en el entorno) |
| `npm start` | Sirve el build de producción |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |

`npm install` corre `prisma generate` automáticamente vía `postinstall`.

## Arquitectura, en breve

- **Rutas API** (`src/app/api/*`): manejan auth (JWT en cookie httpOnly), CRUD de organizaciones/sucursales, geocoding y notificaciones. Cada handler pasa por `route()` (`src/lib/api.ts`), que centraliza errores y logging estructurado.
- **`src/proxy.ts`**: protege `/dashboard` y `/embed` (redirige a `/login` si no hay sesión) y redirige `/login`/`/register` a `/` si ya estás logueado. La autorización real de cada request sigue viviendo en el API layer.
- **`src/lib/rate-limit.ts`**: limitador en memoria (login, registro, geocoding) — pensado para una sola instancia; si esto corre en varios procesos, hay que reemplazarlo por un store compartido.
- **`src/lib/nominatim.ts`**: cliente de geocoding (OpenStreetMap Nominatim) con throttle propio para respetar su política de ~1 req/seg.
- **Mapa**: Leaflet con capas CARTO (requieren `NEXT_PUBLIC_CARTO_API_KEY`) y Esri World Imagery (satélite, sin key).

## CI

`.github/workflows/ci.yml` corre lint + typecheck + build en cada push/PR a `main`. No incluye tests automatizados.

## Estado del proyecto

El checklist de lo que falta para producción (seguridad, deploy, etc.) se lleva aparte, fuera de este repo.
