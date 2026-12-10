# mouillette — producto

*Prueba tu día antes de perfumarte.* Una mouillette es la tira de papel donde se rocía un perfume para probarlo sin ponérselo; la app hace lo mismo en digital.

**Para quién:** personas con varios perfumes que no saben cuál usar según el clima o la ocasión.

**Pitch:** "Abres el celular y ya sabes qué perfume usar para la oficina, el gym o tu cita de esta noche, según el clima real."

## Plataforma

- PWA publicada en Vercel, instalable en la pantalla de inicio (Android: "Instalar app" en Chrome; iPhone: Compartir → "Agregar a inicio").
- Sin login. El catálogo global se lee de Supabase; la colección, los deseos y los ajustes viven en `localStorage` del teléfono.
- Clima de Open-Meteo. Ubicación del dispositivo; si se rechaza el permiso, **Santiago** (−33.45, −70.66).

## 1. Pantalla de inicio simulada (lo primero que se ve)

Una pantalla de inicio de celular falsa, con datos reales:

- Barra superior: hora real e íconos decorativos de wifi y batería.
- Reloj grande, fecha y clima con la comuna ("24 °C · La Florida").
- **Widget "Perfume de hoy"** en el centro (ver abajo).
- Íconos de apps decorativos que no hacen nada (Cámara, Calendario, Mapas, Música, Correo, Fotos, Ajustes) y el ícono **mouillette**, que abre la app.
- Tocar el widget o el ícono abre la app.
- En escritorio todo se ve dentro de un marco de celular centrado.

### Widget

- Arriba, en chico: "Perfume de hoy" y la situación con su ícono (ej. "Oficina/reunión").
- En grande: nombre del perfume; debajo, la marca; a un costado, la foto del frasco.
- La etiqueta del nivel: **Ideal**, **Buena opción** o **Puede servir**.
- Carrusel de hasta **3 tarjetas** que rota solo cada 5 s, con puntos indicadores.
- Cálculo en `docs/puntaje.md` → "Widget".
- Si ningún perfume llega al mínimo: *"Hoy ninguno de tus perfumes calza; prueba cambiando la situación"*.
- Si la colección está vacía: *"Agrega tu primer perfume"*.

## 2. Modo demo

- Botón **"Modo demo"** debajo del celular simulado (en escritorio). En celular queda oculto: se activa tocando 5 veces el logo.
- Al activarlo la pantalla mantiene la misma estructura; solo se agregan una fila de botones de escenarios, la etiqueta **DEMO** en la barra superior y el botón **"Salir de demo"**.
- Cada escenario reemplaza hora, temperatura, humedad y situación (tabla en `docs/puntaje.md`).
- Opcional: botón "Rotar escenarios" que los cambia solo cada 6 s.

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
| Cítrica | `#E8C547` |
| Frutal | `#E07A5F` |
| Aromática/verde | `#7FA36B` |
| Floral | `#D98BA6` |
| Especiada | `#C8703A` |
| Amaderada | `#8B6B4A` |
| Oriental/ámbar | `#B5652B` |
| Gourmand | `#8E5A7A` |
| Fresca/limpia | `#6FB3B8` |

## Fuera del MVP

Widget nativo real (Capacitor), rotación de perfumes, login, comparación de precios original vs. dupe, notificación diaria.
