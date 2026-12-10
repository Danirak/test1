# Motor de recomendación — regla de puntaje

Esta es la **fuente de verdad** del motor. Si otro documento dice otra cosa, manda este.

## Entradas

```ts
type Franja = 'mañana' | 'tarde' | 'noche';

type Contexto = {
  temperatura: number;   // °C, temperatura real (no la sensación térmica)
  humedad: number;       // 0–100 (%)
  franja: Franja;
  situacion: Situacion;  // una de SITUACIONES en src/constantes.ts
};
```

Franja según la hora local: **mañana** 06:00–11:59 · **tarde** 12:00–18:59 · **noche** 19:00–05:59.

## Fórmula (0 a 100)

$$\text{Puntaje} = T + F + S + I + P - H$$

| Componente | Máx. | Regla |
|---|---|---|
| **T** Temperatura | 30 | 30 si la temperatura está dentro de `[temp_min, temp_max]`; resta 3 por cada °C fuera; mínimo 0 |
| **F** Franja | 20 | 20 si la franja está en `franjas` del perfume; si no, 5 |
| **S** Situación | 30 | 30 si la situación está en `situaciones`; 15 si no está pero `versatil = true`; si no, 0 |
| **I** Intensidad | 10 | Ver grupos abajo; si no cumple, 0 |
| **P** Popularidad | 10 | `min(10, max(0, 5 · (rating − 3)))` |
| **H** Humedad | 15 | Se resta 15 si `humedad > 70` **y** `pesado = true` |

$$T = \max\big(0,\ 30 - 3\,d\big),\qquad d = \max(0,\ T_{\min} - t,\ t - T_{\max})$$

### Grupos de intensidad (límite = 3)

| Grupo | Situaciones | Suma 10 si… |
|---|---|---|
| Suaves | Oficina/reunión, Trabajo/estudio, Universidad/colegio, Gym/deporte, Reunión importante/entrevista, Familia/visitas | `intensidad ≤ 3` |
| Intensas | Cita, Fiesta/salida nocturna, Cena o evento formal | `intensidad ≥ 3` |
| Neutras | Salida casual, Panorama/paseo | siempre |

### Parámetros (`src/motor/parametros.ts`)

```ts
export const PARAMETROS = {
  temperaturaMax: 30, restaPorGrado: 3,
  franjaSi: 20, franjaNo: 5,
  situacionSi: 30, situacionVersatil: 15,
  intensidad: 10, limiteIntensidad: 3,
  popularidadMax: 10, factorPopularidad: 5,
  penalizacionHumedad: 15, umbralHumedad: 70,
  minimoMostrar: 40, nivelIdeal: 75, nivelBuena: 60,
} as const;
```

## Niveles y umbral

- **Ideal**: 75 o más.
- **Buena opción**: 60 a 74,99.
- **Puede servir**: 40 a 59,99.
- **Bajo 40 no se muestra nunca**, aunque sea el único perfume.

Se muestra con un decimal y coma decimal, redondeando hacia arriba los ,x5: `Math.round(total * 10 + 1e-9) / 10` (95,65 → `95,7`; 86,05 → `86,1`). El cálculo interno no se redondea.

## Situaciones por defecto de cada franja

Editables en Ajustes (guardadas en `localStorage`):

| Franja | Situaciones |
|---|---|
| Mañana | Oficina/reunión, Trabajo/estudio |
| Tarde | Salida casual, Panorama/paseo |
| Noche | Cita, Fiesta/salida nocturna |

## Widget: top 3 con variedad

1. Para cada perfume de la colección, calcular el puntaje con **cada** situación por defecto de la franja actual y quedarse con el mejor (y la situación que lo dio).
2. Descartar los que queden bajo 40 y ordenar de mayor a menor.
3. Elegir hasta 3: el 1.º siempre; para el 2.º y el 3.º, saltar los de una **familia** ya elegida y tomar el siguiente de otra familia. Si no hay de otra familia, se acepta repetir familia.
4. Cada tarjeta muestra el perfume, su situación y su nivel.

## Sección "Para hoy": ranking completo

El usuario elige situación, franja y temperatura/humedad (por defecto, las reales). Se muestran **todos** los perfumes de la colección de mejor a peor, **sin** regla de variedad, hasta el umbral de 40.

## Escenarios del modo demo y prueba de aceptación

Con la colección precargada, el motor debe dar estos puntajes (sin redondear, tolerancia 0,01). Van como prueba en `src/motor/puntaje.test.ts`, leyendo los 3 perfumes desde `data/perfumes.csv`.

| Escenario | Hora | Temp. | Humedad | Situación |
|---|---|---|---|---|
| Mañana de verano en la oficina | 09:00 | 28 °C | 50 % | Oficina/reunión |
| Noche de invierno con cita | 21:30 | 8 °C | 60 % | Cita |
| Tarde de otoño, salida casual | 17:00 | 17 °C | 55 % | Salida casual |
| Noche de verano en la costa, fiesta | 23:00 | 24 °C | 78 % | Fiesta/salida nocturna |

| Escenario | armani-acqua-di-gio | lattafa-khamrah | rasasi-hawas-black |
|---|---|---|---|
| Mañana de verano en la oficina | **95,65** Ideal | 10,95 (oculto) | 86,05 Ideal |
| Noche de invierno con cita | 10,65 (oculto) | **95,95** Ideal | 81,05 Ideal |
| Tarde de otoño, salida casual | 86,65 Ideal | 71,95 Buena opción | **96,05** Ideal |
| Noche de verano en la costa, fiesta | 40,65 Puede servir | 50,95 Puede servir | **96,05** Ideal |

Qué muestra cada uno: el umbral mínimo (Khamrah desaparece en verano), la versatilidad (Hawas Black suma 15 en "Cita" aunque no esté en sus reseñas), los tres niveles a la vez, y la penalización por humedad (Khamrah pierde 15 por ser pesado).

Desglose de referencia del primer escenario, Acqua di Giò: T 30 + F 20 + S 30 + I 10 + P 5,65 − H 0 = 95,65.

## Texto del "por qué"

Generar una línea corta desde el desglose, por ejemplo:

- T = 30 → "Dentro de su rango de temperatura"; T < 30 → "Un poco fuera de su rango (17–22 °C)".
- F = 20 → "Ideal para la mañana/tarde/noche".
- S = 30 → "Recomendado para <situación>"; S = 15 → "Versátil, sirve para casi todo".
- H > 0 → "Pesado para esta humedad".
