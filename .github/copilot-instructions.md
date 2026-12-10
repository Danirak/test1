# Instrucciones para GitHub Copilot — mouillette

## Qué es

**mouillette** (siempre en minúscula) es una PWA para celular que recomienda qué perfume de tu colección usar ahora, según la hora, el clima real y la situación (oficina, cita, fiesta…). Abre en una pantalla de inicio de celular simulada con un widget "Perfume de hoy".

Antes de escribir código, lee lo que corresponda:

- `docs/producto.md`: pantallas, widget, modo demo y secciones.
- `docs/puntaje.md`: la regla de puntaje, que es la fuente de verdad del motor.
- `docs/datos.md`: tablas de Supabase, columnas y carga de datos.
- `supabase/migrations/*.sql`: el esquema real. **No inventes columnas.**

## Stack

- Vite + React 18 + TypeScript (modo `strict`).
- `@supabase/supabase-js` para leer el catálogo (solo lectura).
- `vite-plugin-pwa` para manifest y service worker (`registerType: 'autoUpdate'`).
- Vitest para pruebas.
- CSS propio (CSS Modules o un `styles.css` con variables). Sin Tailwind ni librerías de UI.
- Open-Meteo para el clima (sin clave).
- Publicación en Vercel: cada push a `main` despliega.

## Reglas

- **Sin router.** La navegación entre secciones es estado de React. Así no hay 404 al recargar en Vercel.
- **Claves:** el front solo usa `import.meta.env.VITE_SUPABASE_URL` y `import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY`. La clave secreta (`SUPABASE_SECRET_KEY`) solo existe en `.env` local para los scripts de `scripts/`; nunca se importa desde `src/` ni se sube al repo.
- **Textos de la interfaz en español de Chile**, tuteo, sin modismos. Grados como `24 °C`.
- **Datos del usuario** (colección, deseos, ajustes) en `localStorage`, con claves que empiecen por `mouillette:`. Envuelve lecturas y escrituras en `try/catch`.
- **El motor de puntaje es una función pura** en `src/motor/`. Sin React, sin fetch, sin fechas del sistema adentro: recibe todo por parámetros. Los pesos viven en `src/motor/parametros.ts`.
- Las listas de situaciones, franjas y familias viven en `src/constantes.ts` y se escriben **exactamente** igual que en `data/perfumes.csv` (por ejemplo `Oficina/reunión`, `Fiesta/salida nocturna`).
- Tipos en `src/types.ts`, alineados con la migración SQL.
- Componentes pequeños, un archivo por componente en `src/componentes/`.
- Nada de `any`. Maneja estados de carga y error en todo lo que haga fetch.

## Estructura esperada

```
src/
  main.tsx, App.tsx, styles.css
  types.ts, constantes.ts
  lib/supabase.ts          cliente y consultas
  lib/clima.ts             Open-Meteo y ubicación
  lib/almacen.ts           localStorage
  motor/parametros.ts, motor/puntaje.ts, motor/recomendar.ts
  motor/puntaje.test.ts    los 4 escenarios demo
  componentes/...          Inicio, Widget, Carrusel, ModoDemo, MisPerfumes, Catalogo, Detalle, Ajustes
public/iconos/*.svg        18 íconos de grupos de notas (color por CSS con currentColor)
scripts/                   carga de datos (Node, sin dependencias)
data/                      CSV del catálogo y de notas
```

## Diseño

**La referencia visual es `docs/mockup/index.html`** (captura en `docs/mockup/mockup.png`). Las pantallas deben verse como ese archivo: copia sus variables de color, tipografías, radios, espaciados y estructura. Si una tarea no dice cómo se ve algo, sigue el mockup.

Elegante y sobrio. Fondo oscuro cálido (`#14110F`), texto crema (`#F3EDE4`), acento dorado (`#D9B26F`, el mismo de los íconos). Nombres de perfume en serif; el resto en sans-serif del sistema. Bordes redondeados y mucho aire. En escritorio, la app se ve dentro de un marco de celular centrado; en celular ocupa toda la pantalla.

## Cómo trabajar

- Trabaja una issue a la vez. Al terminar: `npm run build` y `npm test` deben pasar.
- Commits cortos en español, en imperativo: `Agrega motor de puntaje`.
- Si algo de la issue contradice los documentos de `docs/`, manda `docs/` y avísalo en el PR.
