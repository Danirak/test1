# Guía: construir mouillette con GitHub Copilot

Guía para la persona (no para Copilot). Cada tarea tiene su prompt listo para copiar y pegar.

## Antes de empezar (una sola vez)

1. Clona el repo: `git clone https://github.com/Danirak/test1` y abre la carpeta en VS Code.
2. En VS Code, abre el chat de Copilot (`Ctrl+Alt+I`) y elige el modo **Agent** y el modelo más capaz que tengas (por ejemplo, Claude Sonnet).
3. Abre `docs/mockup/index.html` (la app) y `docs/mockup/landing.html` (la landing) en el navegador: es cómo debe verse todo. Las capturas `docs/mockup/mockup.png` y `landing.png` son lo mismo, como imagen.
4. **Conecta el MCP de Supabase:** abre `.vscode/mcp.json` en VS Code, aprieta **Start** sobre el servidor `supabase` y autoriza con tu cuenta de Supabase en el navegador. En el chat, el ícono de herramientas debe mostrar las de Supabase.
5. Crea `.env` copiando `.env.example` y completa las claves (Supabase → *Project Settings → API Keys*).
6. Ten a mano la tabla de tiempos del documento del proyecto para anotar inicio y fin de cada tarea.

## Rutina para cada tarea

1. **Conversación nueva** en el chat (botón `+`), para que Copilot no arrastre contexto viejo.
2. Pega el prompt de la tarea. Si el prompt dice *adjuntar la imagen*, arrastra `docs/mockup/mockup.png` al chat.
3. Copilot propone cambios y comandos de terminal: revisa y acepta (**Allow** / **Keep**).
4. Prueba: `npm run dev` y mira `http://localhost:5173`; corre `npm test` cuando haya pruebas.
5. Si algo no queda bien, usa los prompts de corrección del final.
6. **Commit y push seguido:** cada vez que algo funcione, aunque la tarea no esté terminada (`git add -A && git commit -m "Agrega widget" && git push`). Así Vercel despliega a cada rato y siempre tienes una versión que mostrar si se acaba el tiempo. El último commit de cada tarea lleva `Cierra #N`, por ejemplo `git commit -m "Agrega motor de puntaje. Cierra #4"`.
7. Revisa que Vercel despliegue sin errores. Si un deploy falla, arréglalo antes de seguir.

Atajo: puedes pedirle a Copilot al final de cada paso: `Haz commit y push de lo que llevamos con un mensaje corto en español.`

---

## Tarea 1 — Proyecto base y Vercel

```
Lee #file:.github/copilot-instructions.md y #file:docs/tareas/01.md y haz la tarea 1 completa.
El repo ya tiene archivos (docs, data, scripts, supabase, public/iconos, .github): no los borres ni los muevas.
Son dos páginas (index.html = landing, app.html = app). Usa como referencia visual #file:docs/mockup/index.html: copia sus variables de color, tipografías y radios a src/styles/tokens.css, y su marco de celular para la app.
Al final corre npm run build y muéstrame el resultado.
```

Después, en Vercel: *Settings → Environment Variables* → agrega `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY`, y haz *Redeploy*.

## Tarea 2 — Supabase con el MCP

Requiere el MCP conectado (paso 4 de "Antes de empezar") y el `.env` completo.

```
Lee #file:docs/tareas/02.md, #file:docs/datos.md y la sección "Supabase: usar el MCP" de #file:.github/copilot-instructions.md.
Haz la tarea 2 usando las herramientas del MCP de Supabase:
1) list_tables, 2) apply_migration con #file:supabase/migrations/20261210000000_esquema.sql, 3) get_advisors de seguridad,
4) corre en la terminal node --env-file=.env scripts/seed.mjs y luego scripts/subir-imagenes.mjs con la carpeta que te indique,
5) verifica los conteos con execute_sql, 6) genera los tipos con generate_typescript_types en src/database.types.ts.
No leas, muestres ni copies el contenido de .env.
```

Cada vez que Copilot use una herramienta del MCP te pedirá permiso: revisa qué va a ejecutar y acepta.

## Tarea 3 — Capa de datos

```
Lee #file:.github/copilot-instructions.md, #file:docs/tareas/03.md, #file:docs/datos.md y #file:supabase/migrations/20261210000000_esquema.sql.
Haz la tarea 3. Deriva Perfume y Nota de src/database.types.ts. Los nombres de situaciones, familias y franjas deben ser idénticos a los de #file:data/perfumes.csv.
Deja en App.tsx un texto temporal "N perfumes cargados" para comprobar la conexión.
```

## Tarea 4 — Motor de puntaje

```
Lee #file:docs/puntaje.md completo y #file:docs/tareas/04.md. Haz la tarea 4.
El motor va en src/motor/ como funciones puras. Las pruebas leen los 3 perfumes desde data/perfumes.csv y comparan los 12 puntajes de la tabla de escenarios con tolerancia 0,01.
Corre npm test y no termines hasta que todas pasen. Si una falla, revisa la regla en docs/puntaje.md antes de cambiar la prueba: la tabla de puntajes esperados es correcta.
```

## Tarea 5 — Clima y ubicación

```
Lee #file:docs/tareas/05.md y haz la tarea 5: src/lib/clima.ts y el hook useMomento().
Respaldo Santiago si se rechaza la ubicación y clima por defecto si Open-Meteo falla. Sin claves de API.
```

## Tarea 6 — Pantalla de inicio con widget (la más visual)

Adjunta la imagen `docs/mockup/mockup.png`.

```
Lee #file:docs/tareas/06.md, #file:docs/producto.md y la sección "Widget" de #file:docs/puntaje.md.
Haz la tarea 6. La pantalla de inicio debe verse igual a la pieza "1 · Pantalla de inicio simulada" de #file:docs/mockup/index.html y de la imagen adjunta:
mismo fondo con degradados, reloj grande de peso fino, widget de vidrio con "PERFUME DE HOY" en dorado, nombre en serif, frasco a la derecha, etiqueta de nivel y puntos del carrusel, grilla de íconos de línea y el dock.
Reutiliza las clases y medidas del mockup. Usa datos reales: useMomento(), la colección y topWidget().
```

## Tarea 7 — Modo demo por URL

```
Lee #file:docs/tareas/07.md, la §2 de #file:docs/producto.md y la tabla de escenarios de #file:docs/puntaje.md. Haz la tarea 7.
El demo se controla solo con los parámetros demo, vista, id y embed; no agregues un botón de demo dentro de la app. La etiqueta DEMO va en la barra superior como en la pieza 2 de #file:docs/mockup/index.html.
Comprueba que /app.html?demo=1&vista=parahoy muestre Acqua di Giò y Hawas Black y oculte Khamrah.
```

## Tarea 14 — Landing (hazla aquí, después de la 7)

Adjunta la imagen `docs/mockup/landing.png`.

```
Lee #file:docs/tareas/14.md y la §7 de #file:docs/producto.md. Haz la tarea 14.
La landing debe verse igual a #file:docs/mockup/landing.html y a la imagen adjunta: mismas secciones, textos, tipografías, colores y espaciados.
Los celulares son iframes de /app.html con demo, vista y embed=1, y el desglose del puntaje usa src/motor/.
Si falta tiempo, termina primero la portada y la demo en vivo.
```

## Tarea 8 — Mis perfumes y Para hoy

Adjunta la imagen `docs/mockup/mockup.png`.

```
Lee #file:docs/tareas/08.md y #file:docs/datos.md. Haz la tarea 8.
La pestaña "Para hoy" debe verse como la pieza "2 · Para hoy" de #file:docs/mockup/index.html: tarjetas de contexto, chips de situación, filas con frasco, nombre en serif, línea del por qué, etiqueta de nivel y anillo de puntaje con un decimal y coma.
La barra inferior de 4 pestañas igual a la del mockup. Mis perfumes usa el mismo estilo de tarjetas.
```

## Tarea 9 — Catálogo

```
Lee #file:docs/tareas/09.md. Haz la tarea 9 con el diseño de la pieza "3 · Catálogo" de #file:docs/mockup/index.html:
buscador, chips de filtro, grilla de 2 columnas, punto de color por familia (colores en docs/producto.md §6) y botón "+ Agregar" / "En tu colección".
```

## Tarea 10 — Detalle

Adjunta la imagen `docs/mockup/mockup.png`.

```
Lee #file:docs/tareas/10.md y #file:docs/datos.md. Haz la tarea 10 con el diseño de la pieza "4 · Detalle del perfume" de #file:docs/mockup/index.html:
frasco grande con halo, nombre grande en serif, chips de acordes, pirámide con los íconos de public/iconos/ en cajitas, tarjetas de "Cuándo usarlo" con barra de intensidad, y debajo los dupes en tarjetas pequeñas.
```

## Tarea 11 — Ajustes

```
Lee #file:docs/tareas/11.md y haz la tarea 11, con el mismo estilo de chips y tarjetas del mockup.
```

## Tarea 12 — PWA y verificación

```
Lee #file:docs/tareas/12.md y haz la parte de código de la tarea 12 (manifest, íconos, meta tags).
Crea el ícono como SVG (tira de papel marfil en diagonal con punta champán #A47E58 sobre fondo ciruela #4F2B3C, igual al ícono "mouillette" del mockup) y genera los PNG necesarios. start_url es /app.html.
Al final corre npm run build y npm test.
```

Después haz tú la verificación en el celular de la issue 12.

## Tarea 13 — Lista de deseos (solo si sobra tiempo)

```
Lee #file:docs/tareas/13.md y haz la tarea 13 con el estilo de Mis perfumes.
```

---

## Prompts de corrección

**No se parece al mockup** (adjunta una captura de tu pantalla y `mockup.png`):

```
La primera imagen es cómo se ve ahora y la segunda es el mockup. Ajusta src/ para que se vea igual al mockup:
compara fondo, tamaños de letra, tipografía serif en nombres, espaciados, radios y colores. No cambies la lógica.
```

**Una prueba del motor falla:**

```
npm test falla en <pega el error>. Revisa src/motor/ contra #file:docs/puntaje.md paso a paso (T, F, S, I, P, H) para ese perfume y escenario. No cambies los puntajes esperados.
```

**Sale una lista vacía de Supabase:**

```
La consulta a perfumes devuelve [] sin error. Revisa que el cliente use VITE_SUPABASE_URL y VITE_SUPABASE_PUBLISHABLE_KEY y dime qué revisar en las políticas RLS según #file:supabase/migrations/20261210000000_esquema.sql.
```

**Falla el build en Vercel** (copia el log de Vercel):

```
El build de Vercel falla con este log: <pega>. Corrígelo sin tocar las variables de entorno y confirma con npm run build.
```

**Copilot se desvía o inventa:**

```
Detente. Vuelve a leer #file:.github/copilot-instructions.md y #file:docs/tareas/0N.md. Haz solo lo que pide la tarea y deshaz lo que no corresponda.
```
