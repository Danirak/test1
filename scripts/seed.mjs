// Carga data/perfumes.csv y data/notas.csv en Supabase.
// Uso: node --env-file=.env scripts/seed.mjs
// Requiere Node 20.6+ y, en .env: SUPABASE_URL y SUPABASE_SECRET_KEY (o la service_role).
// Se puede correr varias veces: hace upsert.

import { readFileSync } from 'node:fs';

const URL_BASE = process.env.SUPABASE_URL?.replace(/\/$/, '');
const CLAVE = process.env.SUPABASE_SECRET_KEY;
if (!URL_BASE || !CLAVE) {
  console.error('Faltan SUPABASE_URL o SUPABASE_SECRET_KEY en .env');
  process.exit(1);
}

// Las claves nuevas (sb_secret_...) van solo en "apikey"; las antiguas (JWT) también en Authorization.
const auth = { apikey: CLAVE, ...(CLAVE.startsWith('eyJ') ? { Authorization: `Bearer ${CLAVE}` } : {}) };

function leerCsv(ruta) {
  const texto = readFileSync(ruta, 'utf8').replace(/^﻿/, '');
  const filas = [];
  let fila = [], campo = '', comillas = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (comillas) {
      if (c === '"' && texto[i + 1] === '"') { campo += '"'; i++; }
      else if (c === '"') comillas = false;
      else campo += c;
    } else if (c === '"') comillas = true;
    else if (c === ',') { fila.push(campo); campo = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && texto[i + 1] === '\n') i++;
      fila.push(campo); campo = '';
      if (fila.some((x) => x !== '')) filas.push(fila);
      fila = [];
    } else campo += c;
  }
  if (campo !== '' || fila.length) { fila.push(campo); filas.push(fila); }
  const [cab, ...resto] = filas;
  return resto.map((f) => Object.fromEntries(cab.map((k, i) => [k, f[i] ?? ''])));
}

const lista = (s) => (s ? s.split('|').map((x) => x.trim()).filter(Boolean) : []);
const numero = (s) => (s === '' ? null : Number(s));
const entero = (s) => (s === '' ? null : Math.round(Number(s)));

async function upsert(tabla, filas, conflicto) {
  for (let i = 0; i < filas.length; i += 500) {
    const res = await fetch(`${URL_BASE}/rest/v1/${tabla}?on_conflict=${conflicto}`, {
      method: 'POST',
      headers: { ...auth, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify(filas.slice(i, i + 500)),
    });
    if (!res.ok) throw new Error(`${tabla}: ${res.status} ${await res.text()}`);
  }
  console.log(`✔ ${tabla}: ${filas.length} filas`);
}

async function contar(tabla) {
  const res = await fetch(`${URL_BASE}/rest/v1/${tabla}?select=*`, {
    method: 'HEAD', headers: { ...auth, Prefer: 'count=exact' },
  });
  return res.headers.get('content-range')?.split('/')[1];
}

const crudos = leerCsv('data/perfumes.csv');
const ids = new Set(crudos.map((p) => p.id));

const perfumes = crudos.map((p) => ({
  id: p.id, nombre: p.nombre, marca: p.marca, anio: entero(p.anio),
  genero: p.genero || null, concentracion: p.concentracion || null,
  tipo_marca: p.tipo_marca || null, familia: p.familia || null,
  acordes: lista(p.acordes), intensidad: numero(p.intensidad),
  temp_min: entero(p.temp_min), temp_max: entero(p.temp_max),
  franjas: lista(p.franjas), situaciones: lista(p.situaciones),
  pesado: p.pesado === 'true', versatil: p.versatil === 'true',
  precio_clp: entero(p.precio_clp), rating: numero(p.rating), votos_comunidad: entero(p.votos_comunidad),
  notas_salida: lista(p.notas_salida), notas_corazon: lista(p.notas_corazon), notas_fondo: lista(p.notas_fondo),
  descripcion: p.descripcion || null, link_fragrantica: p.link_fragrantica || null,
  imagen_url: `${URL_BASE}/storage/v1/object/public/perfumes/${p.id}.png`,
}));

const dupes = [];
for (const p of crudos) {
  for (const original of lista(p.dupe_de)) {
    if (ids.has(original)) dupes.push({ dupe_id: p.id, original_id: original });
    else console.warn(`⚠ ${p.id}: el original "${original}" no está en el catálogo, se salta`);
  }
}

const notas = leerCsv('data/notas.csv').map((n) => ({ nota: n.nota, grupo: n.grupo, icono: n.icono }));

await upsert('perfumes', perfumes, 'id');
await upsert('perfume_dupes', dupes, 'dupe_id,original_id');
await upsert('notas', notas, 'nota');

console.log('\nEn la base ahora hay:');
for (const t of ['perfumes', 'perfume_dupes', 'notas']) console.log(`  ${t}: ${await contar(t)}`);
console.log(`(esperado: perfumes ${perfumes.length}, perfume_dupes ${dupes.length}, notas ${notas.length})`);
