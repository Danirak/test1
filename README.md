# mouillette

*Prueba tu día antes de perfumarte.*

PWA que recomienda qué perfume de tu colección usar ahora, según la hora, el clima real y la situación.

- `/` — landing para computador y proyector, con la app funcionando dentro de un celular.
- `/app.html` — la app (PWA instalable).

- Producto: [`docs/producto.md`](docs/producto.md)
- Regla de puntaje: [`docs/puntaje.md`](docs/puntaje.md)
- Datos y Supabase: [`docs/datos.md`](docs/datos.md)
- Mockups de referencia: [app](docs/mockup/index.html) y [landing](docs/mockup/landing.html)
- Tareas (copia de las issues): [`docs/tareas/`](docs/tareas)
- Guía paso a paso con Copilot: [`docs/guia-copilot.md`](docs/guia-copilot.md)
- MCP de Supabase para Copilot: [`.vscode/mcp.json`](.vscode/mcp.json)
- Instrucciones para Copilot: [`.github/copilot-instructions.md`](.github/copilot-instructions.md)

## Puesta en marcha

```bash
npm install
cp .env.example .env    # completar las claves
npm run dev
```

## Variables de entorno

| Variable | Dónde | Para qué |
|---|---|---|
| `VITE_SUPABASE_URL` | `.env` y Vercel | URL del proyecto |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | `.env` y Vercel | Clave publishable (o anon): solo lectura |
| `SUPABASE_URL` | solo `.env` | Scripts de carga |
| `SUPABASE_SECRET_KEY` | solo `.env` | Scripts de carga. **Nunca** en Vercel ni en el repo |

Imágenes de frascos: © sus respectivas marcas. Datos: Fragrantica.
