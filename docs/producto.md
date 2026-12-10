# mouillette — producto

*Prueba tu día antes de perfumarte.* Una mouillette es la tira de papel donde se rocía un perfume para probarlo sin ponérselo; la app hace lo mismo en digital.

**Para quién:** personas con varios perfumes que no saben cuál usar según el clima o la ocasión.

**Pitch:** "Abres el celular y ya sabes qué perfume usar para la oficina, el gym o tu cita de esta noche, según el clima real."

## Plataforma

- Dos páginas en el mismo proyecto de Vercel: **`/app.html`**, la app (PWA instalable: Android "Instalar app" en Chrome; iPhone Compartir → "Agregar a inicio"), y **`/`**, la landing para computador y proyector (§7).
- El QR de la presentación apunta a `/app.html`.
- Sin login. El catálogo global se lee de Supabase; la colección, los deseos y los ajustes viven en `localStorage` del teléfono.
- Clima de Open-Meteo. Ubicación del dispositivo; si se rechaza el permiso, **Santiago** (−33.45, −70.66).

## 1. Pantalla de inicio simulada (lo primero que se ve)

Una pantalla de inicio de celular falsa, con datos reales:

- Barra superior: hora real e íconos decorativos de wifi y batería.
- Reloj grande, fecha y clima con la comuna ("24 °C · La Florida").
- **Widget "Perfume de hoy"** en el centro (ver abajo).
- Íconos de apps decorativos que no hacen nada (Cámara, Calendario, Mapas, Música, Correo, Fotos, Ajustes) y el ícono **mouillette**, que abre la app.
- Tocar el widget o el ícono abre la app.
- Si se abre `/app.html` en un computador, todo se ve dentro de un marco de celular centrado. En celular, o con `embed=1`, ocupa toda la pantalla.

### Widget

- Arriba, en chico: "Perfume de hoy" y la situación con su ícono (ej. "Oficina/reunión").
- En grande: nombre del perfume; debajo, la marca; a un costado, la foto del frasco.
- La etiqueta del nivel: **Ideal**, **Buena opción** o **Puede servir**.
- Carrusel de hasta **3 tarjetas** que rota solo cada 5 s, con puntos indicadores.
- Cálculo en `docs/puntaje.md` → "Widget".
- Si ningún perfume llega al mínimo: *"Hoy ninguno de tus perfumes calza; prueba cambiando la situación"*.
- Si la colección está vacía: *"Agrega tu primer perfume"*.

## 2. Modo demo

El modo demo se controla **por la URL**; no hay botón de demo dentro de la app. La landing lo usa para mostrar escenarios en vivo.

| Parámetro | Valores | Efecto |
|---|---|---|
| `demo` | `1` a `4` | Usa el escenario N de `docs/puntaje.md` (hora, temperatura, humedad y situación) y **siempre la colección precargada**, sin tocar la colección guardada |
| `vista` | `inicio` (por defecto), `parahoy`, `catalogo`, `detalle` | Pantalla con que abre. `detalle` usa además `&id=<id>` |
| `embed` | `1` | Sin marco de celular: la app ocupa todo el iframe |

- En demo, la barra superior muestra la etiqueta **DEMO**. Tocarla pasa al siguiente escenario (útil si se presenta desde el celular). Un enlace "Salir" quita los parámetros y vuelve a los datos reales.
- La estructura de las pantallas no cambia en demo.
- Ejemplos: `/app.html?demo=2&vista=parahoy&embed=1`, `/app.html?demo=1`.

## 3. Secciones de la app

Barra inferior con 4 pestañas, más el detalle:

| Sección | Qué hace |
|---|---|
| **Para hoy** | Filtros de situación, franja y clima (por defecto, los reales) y el ranking completo de la colección de mejor a peor, hasta el mínimo de 40, con puntaje, nivel y una línea de por qué ("Dentro de su rango de temperatura · Ideal para la noche"). |
| **Mis perfumes** | La colección: foto, nombre, marca. Quitar perfumes. |
| **Catálogo** | Los 70 perfumes de Supabase con búsqueda por nombre o marca y filtros por familia, tipo de marca (Diseñador, Nicho, Árabe) y estación. Botones "Agregar a mi colección" y "Deseos". |
| **Ajustes** | Situaciones por defecto de cada franja; restaurar colección de ejemplo. |
| **Detalle** | Foto, nombre, marca, familia, acordes, pirámide de notas con íconos (salida, corazón, fondo), intensidad, rango de temperatura, franjas, situaciones, rating, link a Fragrantica, top 3 de dupes y, si es dupe, de qué original. |

## 4. Colección precargada

La primera vez (sin datos en `localStorage`) la colección trae:

- `armani-acqua-di-gio` — Diseñador, fresco, para el calor y el día.
- `lattafa-khamrah` — Árabe, gourmand, para el frío y la noche (pesado).
- `rasasi-hawas-black` — Árabe, amaderado, versátil.

## 5. Imágenes

- Frascos: `https://<proyecto>.supabase.co/storage/v1/object/public/perfumes/<id>.png` (600×600, fondo transparente), en la columna `imagen_url`. Si una imagen falla, se muestra un frasco genérico del color de su familia.
- Las fotos son © de sus marcas; en el pie del catálogo va: *"Imágenes de frascos: © sus respectivas marcas. Datos: Fragrantica."*
- Notas: 18 íconos propios en `public/iconos/` (línea fina dorada, `currentColor`). La tabla `notas` dice qué ícono le toca a cada nota.

## 6. Colores por familia (frasco genérico y chips)

| Familia | Color |
|---|---|
| Cítrica | `#D8BE6A` |
| Frutal | `#D49A86` |
| Aromática/verde | `#93A887` |
| Floral | `#D7A3B3` |
| Especiada | `#C08A63` |
| Amaderada | `#9A7C62` |
| Oriental/ámbar | `#B7845C` |
| Gourmand | `#9C7088` |
| Fresca/limpia | `#8DB5B6` |

## 7. Landing (`/`)

Página para computador y proyector que explica la app y la muestra funcionando. Referencia visual: `docs/mockup/landing.html`. Mismo diseño y paleta que la app.

| # | Sección | Contenido |
|---|---|---|
| 1 | Portada | Kicker "La tira para probar perfumes", título *Prueba tu día antes de perfumarte*, bajada y la **tarjeta de acceso**: QR grande (≥150 px), "Pruébala ahora en tu celular", botón grande "Abrir mouillette →" y la URL corta. Todo visible sin hacer scroll en 1440×900. A la derecha, un marco de celular con `<iframe src="/app.html?demo=1&vista=inicio&embed=1">` y la tira de papel decorativa |
| 2 | Cómo funciona | 3 tarjetas: Tu colección → Tu momento → Tu perfume de hoy (con los 3 niveles) |
| 3 | Demo en vivo | A la izquierda los 4 escenarios como botones; al centro el celular con `<iframe src="/app.html?demo=N&vista=parahoy&embed=1">`; a la derecha el desglose T, F, S, I, P, H y el total del ganador, calculado con el mismo motor (`src/motor/`) |
| 4 | El motor | Las 6 reglas en tarjetas y la fórmula `T + F + S + I + P − H`, con "De 0 a 100 · Ideal desde 75 · Bajo 40 no se muestra" |
| 5 | Catálogo | Cifras (70 perfumes, 174 notas, 20 relaciones original–dupe, 11 situaciones) leídas de Supabase, vitrina de 6 frascos y los íconos de notas |
| 6 | Cierre | "Llévala en tu bolsillo.", QR grande a `/app.html` y el stack (React + TypeScript, Supabase, Open-Meteo, PWA, Vercel) |

**Acceso siempre a la vista** (lo más importante de la landing: que la gente entre rápido sin perderse):

- La tarjeta de acceso de la portada es lo más visible de la primera pantalla: borde ciruela, sombra, QR grande y botón grande.
- Menú superior **fijo** (sticky) con el botón "Abrir la app" siempre visible.
- **Acceso flotante** abajo a la derecha (QR ~90 px + "Ábrela en tu celular"), que aparece al salir de la portada y se esconde en el cierre, donde ya hay un QR grande.
- En celular, el botón "Abrir mouillette" va primero, de ancho completo; el QR se oculta (no sirve escanearlo desde el mismo teléfono).

- El QR se genera en el navegador con la URL real (`location.origin + '/app.html'`), con una librería pequeña como `qrcode`.
- Menú superior con anclas a las secciones y botón "Abrir la app".
- En pantallas angostas (celular) la landing se apila en una columna y muestra arriba un botón grande "Abrir mouillette".
- Si falta tiempo, lo mínimo es la portada y la demo en vivo; las secciones 4 y 5 se pueden omitir.

## Fuera del MVP

Widget nativo real (Capacitor), rotación de perfumes, login, comparación de precios original vs. dupe, notificación diaria.
