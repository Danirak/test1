# Instrucciones para GitHub Copilot — mouillette

## Qué es

**mouillette** (siempre en minúscula) recomienda qué perfume de tu colección usar ahora, según la hora, el clima real y la situación (oficina, cita, fiesta…). Tiene dos páginas en el mismo proyecto:

- **`/app.html` — la app (PWA para celular).** Abre en una pantalla de inicio de celular simulada con un widget "Perfume de hoy".
- **`/` — la landing (para computador y proyector).** Explica la app y la muestra funcionando dentro de un marco de celular, con un `<iframe>` de `/app.html`.

Antes de escribir código, lee lo que corresponda:

- `docs/producto.md`: pantallas, widget, modo demo, secciones y landing.
- `docs/puntaje.md`: la regla de puntaje, que es la fuente de verdad del motor.
- `docs/datos.md`: tablas de Supabase, columnas y carga de datos.
- `supabase/migrations/*.sql`: el esquema real. **No inventes columnas.**

## Stack

- Vite + React 18 + TypeScript (modo `strict`), **multipágina**: `index.html` (landing) y `app.html` (app) en `build.rollupOptions.input`.
- `@supabase/supabase-js` para leer el catálogo (solo lectura).
- `vite-plugin-pwa` para manifest y service worker (`registerType: 'autoUpdate'`, `start_url: '/app.html'`).
- Vitest para pruebas.
- CSS propio (CSS Modules o `styles.css` con variables). Sin Tailwind ni librerías de UI.
- Open-Meteo para el clima (sin clave).
- Publicación en Vercel: cada push a `main` despliega.

## Supabase: usar el MCP

El repo trae `.vscode/mcp.json` con el **MCP de Supabase** limitado al proyecto `vjvxzubbjuxdjuztvgkw`. Todo lo que toque la base se hace con sus herramientas, no a mano:

- Aplicar el esquema: `apply_migration` con el contenido de `supabase/migrations/20261210000000_esquema.sql`.
- Revisar datos y conteos: `execute_sql` (solo `select` salvo que la tarea diga otra cosa).
- Revisar seguridad: `get_advisors` (tipo `security`) después de cada cambio de esquema.
- Tipos: `generate_typescript_types` → guardar en `src/database.types.ts` y derivar de ahí los tipos de `src/types.ts`.
- Si cambia el esquema, primero se actualiza el archivo de `supabase/migrations/` y después se aplica con el MCP, para que repo y base digan lo mismo.

La carga de datos (`scripts/seed.mjs`) y de imágenes (`scripts/subir-imagenes.mjs`) se corre en la terminal con `node --env-file=.env …`. **Nunca leas, muestres ni copies el contenido de `.env`.**

## Reglas

- **Sin router.** La navegación entre secciones de la app es estado de React. Así no hay 404 al recargar en Vercel.
- **Claves:** el front solo usa `import.meta.env.VITE_SUPABASE_URL` y `import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY`. La clave secreta (`SUPABASE_SECRET_KEY`) solo existe en `.env` local para `scripts/`; nunca se importa desde `src/` ni se sube al repo.
- **Parámetros de URL de la app** (ver `docs/producto.md` §2): `?demo=1..4` (escenario), `&vista=inicio|parahoy|catalogo|detalle`, `&embed=1` (sin marco de celular, para el iframe de la landing).
- **Textos de la interfaz en español de Chile**, tuteo, sin modismos. Grados como `24 °C`.
- **Datos del usuario** (colección, deseos, ajustes) en `localStorage`, con claves que empiecen por `mouillette:`. Envuelve lecturas y escrituras en `try/catch`.
- **El motor de puntaje es una función pura** en `src/motor/`. Sin React, sin fetch, sin fechas del sistema adentro: recibe todo por parámetros. Los pesos viven en `src/motor/parametros.ts`. La landing reutiliza el mismo motor para el desglose.
- Las listas de situaciones, franjas y familias viven en `src/constantes.ts` y se escriben **exactamente** igual que en `data/perfumes.csv` (por ejemplo `Oficina/reunión`, `Fiesta/salida nocturna`).
- Componentes pequeños, un archivo por componente.
- Nada de `any`. Maneja estados de carga y error en todo lo que haga fetch.

## Estructura esperada

```
index.html                 landing
app.html                   app (PWA)
src/
  app/main.tsx, app/App.tsx
  landing/main.tsx, landing/Landing.tsx
  styles/tokens.css        variables de color, tipografía y radios (compartidas)
  database.types.ts        generado con el MCP de Supabase
  types.ts, constantes.ts
  lib/supabase.ts          cliente y consultas
  lib/clima.ts             Open-Meteo y ubicación
  lib/almacen.ts           localStorage
  lib/parametrosUrl.ts     demo, vista y embed
  motor/parametros.ts, motor/puntaje.ts, motor/recomendar.ts
  motor/puntaje.test.ts    los 4 escenarios demo
  componentes/...          Inicio, Widget, Carrusel, ParaHoy, MisPerfumes, Catalogo, Detalle, Ajustes
public/iconos/*.svg        18 íconos de grupos de notas
scripts/                   carga de datos (Node, sin dependencias)
data/                      CSV del catálogo y de notas
```

## Diseño

**Referencias visuales:** `docs/mockup/index.html` para la app y `docs/mockup/landing.html` para la landing (capturas en `docs/mockup/*.png`). Copia sus variables, tipografías, radios, espaciados y estructura. Si una tarea no dice cómo se ve algo, sigue el mockup.

Paleta **marfil, ciruela y champán**: elegante, luminosa y cuidada, como un frasco de perfume de nicho.

| Token | Color | Uso |
|---|---|---|
| `--fondo` | `#F5EFE8` | Fondo (marfil, la tira de papel) |
| `--fondo-2` | `#EDE4DA` | Fondos secundarios, cajas de frasco |
| `--tarjeta` | `#FFFBF7` | Tarjetas |
| `--borde` | `#E4D8CB` | Bordes |
| `--texto` | `#2B2126` | Texto principal (tinta ciruela) |
| `--texto-2` / `--texto-3` | `#6F6167` / `#A3959B` | Texto secundario / terciario |
| `--ciruela` | `#4F2B3C` | Acento principal: botones, selección, pestaña activa, ícono de la app |
| `--oro` | `#A47E58` | Champán: títulos chicos (kicker), números, íconos de notas |
| `--rosa` | `#E9D3CF` | Toque: fondo de inicio, halos de frascos |
| Niveles | `#4F7D62` / `#9A7348` / `#9C5F6B` | Ideal / Buena opción / Puede servir |

Nombres de perfume y títulos en serif (Cormorant Garamond o Georgia); el resto en sans-serif del sistema. Bordes redondeados y mucho aire. Si alguien abre `/app.html` en un computador, la app se ve dentro de un marco de celular centrado; en celular, o con `embed=1`, ocupa toda la pantalla.

## Cómo trabajar

- Trabaja una issue a la vez, en pasos chicos. **Haz commit y push cada vez que algo funcione** (no solo al cerrar la issue): así Vercel despliega seguido y siempre hay una versión que se puede mostrar.
- Antes de cada push: `npm run build` (y `npm test` cuando haya pruebas) deben pasar.
- Commits cortos en español, en imperativo: `Agrega motor de puntaje`.
- Si algo de la issue contradice los documentos de `docs/`, manda `docs/` y avísalo.
