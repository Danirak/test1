// Sube las fotos de los frascos (<id>.png) al bucket público "perfumes" de Supabase Storage.
// Uso: node --env-file=.env scripts/subir-imagenes.mjs [carpeta]
// Carpeta por defecto: ./imagenes (la que genera descargar_imagenes.py). No se sube al repo.

import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const URL_BASE = process.env.SUPABASE_URL?.replace(/\/$/, '');
const CLAVE = process.env.SUPABASE_SECRET_KEY;
const carpeta = process.argv[2] || process.env.IMAGENES_DIR || 'imagenes';
if (!URL_BASE || !CLAVE) {
  console.error('Faltan SUPABASE_URL o SUPABASE_SECRET_KEY en .env');
  process.exit(1);
}
const auth = { apikey: CLAVE, ...(CLAVE.startsWith('eyJ') ? { Authorization: `Bearer ${CLAVE}` } : {}) };

const archivos = readdirSync(carpeta).filter((f) => f.toLowerCase().endsWith('.png'));
let ok = 0;
const fallidos = [];
for (const archivo of archivos) {
  const res = await fetch(`${URL_BASE}/storage/v1/object/perfumes/${archivo}`, {
    method: 'POST',
    headers: { ...auth, 'Content-Type': 'image/png', 'x-upsert': 'true', 'Cache-Control': 'max-age=31536000' },
    body: readFileSync(join(carpeta, archivo)),
  });
  if (res.ok) ok++;
  else fallidos.push(`${archivo}: ${res.status} ${await res.text()}`);
}
console.log(`✔ ${ok} de ${archivos.length} imágenes subidas`);
if (fallidos.length) console.log('Fallaron:\n  ' + fallidos.join('\n  '));
