# Datos

Dos fuentes:

1. **Catálogo global** en Supabase (proyecto `vjvxzubbjuxdjuztvgkw`), igual para todos y de solo lectura.
2. **Datos del usuario** en `localStorage`: colección, lista de deseos y ajustes.

## Tablas (esquema en `supabase/migrations/`)

### `perfumes` — 70 filas

| Columna | Tipo | Notas |
|---|---|---|
| `id` | text | Slug, ej. `dior-sauvage-edp` |
| `nombre`, `marca` | text | |
| `anio` | int | |
| `genero` | text | Hombre, Mujer, Unisex |
| `concentracion` | text | EDC, EDT, EDP, Parfum, Extrait (puede venir vacía) |
| `tipo_marca` | text | Diseñador, Nicho, Árabe |
| `familia` | text | Cítrica, Frutal, Aromática/verde, Floral, Especiada, Amaderada, Oriental/ámbar, Gourmand, Fresca/limpia |
| `acordes` | text[] | Acordes principales, en minúscula |
| `intensidad` | numeric | 1,0 a 5,0, relativa al catálogo |
| `temp_min`, `temp_max` | int | Rango ideal en °C |
| `franjas` | text[] | `mañana`, `tarde`, `noche` |
| `situaciones` | text[] | Escritas igual que en `src/constantes.ts` |
| `pesado` | bool | Se penaliza con humedad > 70 % |
| `versatil` | bool | Suma 15 en situaciones no listadas |
| `precio_clp` | int | Opcional; no se usa en v1 |
| `rating` | numeric | 0 a 5 (Fragrantica) |
| `votos_comunidad` | int | Ordena los dupes |
| `notas_salida`, `notas_corazon`, `notas_fondo` | text[] | Primera letra en mayúscula solo en la primera nota |
| `descripcion`, `link_fragrantica` | text | |
| `imagen_url` | text | URL pública de Storage: `…/object/public/perfumes/<id>.png` |

### `perfume_dupes` — 20 filas

`(dupe_id, original_id)`. Un original puede tener muchos dupes y un dupe varios originales. Top 3 de dupes de un original:

```ts
const { data } = await supabase
  .from('perfume_dupes')
  .select('dupe:perfumes!perfume_dupes_dupe_id_fkey(*)')
  .eq('original_id', id);
// ordenar por dupe.votos_comunidad desc y tomar 3
```

De qué original es dupe un perfume: `.eq('dupe_id', id)` con `original:perfumes!perfume_dupes_original_id_fkey(*)`.

### `notas` — 174 filas

`(nota, grupo, icono)`. Para pintar el ícono de una nota: buscarla sin distinguir mayúsculas (`nota.toLowerCase()`); el ícono es `public/iconos/<icono>`. Si no está, usar el ícono del grupo `Madera`, que es neutro.

Grupos (18): Acuático, Ahumado, Almizcle, Cítrico, Especia cálida, Especia fresca, Flor blanca, Floral, Fruta, Gourmand, Lavanda, Licor, Madera, Tierra, Tropical, Vainilla, Verde, Ámbar.

## Lectura desde la app

El catálogo es chico (70 filas): se lee **una vez** al abrir la app (`perfumes` y `notas`) y se guarda en memoria. Los dupes se piden al abrir un detalle.

## Archivos de datos

- `data/perfumes.csv`: export limpio de la planilla del proyecto. Punto decimal, sin separador de miles, listas separadas por `|`, booleanos `true/false`, columna `dupe_de` con IDs separados por `|`.
- `data/notas.csv`: nota, grupo e ícono.

La fuente original es la planilla *Catálogo de perfumes — mouillette* (Claude). Si cambia, se vuelve a exportar a estos CSV y se corre el seed.

## Carga (una sola vez, o cuando cambien los datos)

```bash
cp .env.example .env          # y completar SUPABASE_URL y SUPABASE_SECRET_KEY
node --env-file=.env scripts/seed.mjs
node --env-file=.env scripts/subir-imagenes.mjs ruta/a/imagenes
```

Los dos scripts son idempotentes (upsert). No necesitan dependencias.

## `localStorage`

| Clave | Contenido |
|---|---|
| `mouillette:coleccion` | `string[]` de IDs. Si no existe, se inicia con los 3 precargados |
| `mouillette:deseos` | `string[]` de IDs |
| `mouillette:situaciones` | `{ mañana: Situacion[], tarde: Situacion[], noche: Situacion[] }` |
| `mouillette:ciudad` | `{ nombre, lat, lon }` elegida a mano, si se rechazó la ubicación |
