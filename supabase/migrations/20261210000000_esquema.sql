-- mouillette: catálogo de solo lectura

create table if not exists public.perfumes (
  id               text primary key,
  nombre           text not null,
  marca            text not null,
  anio             int,
  genero           text,                -- Hombre | Mujer | Unisex
  concentracion    text,                -- EDC | EDT | EDP | Parfum | Extrait
  tipo_marca       text,                -- Diseñador | Nicho | Árabe
  familia          text,                -- ver docs/producto.md
  acordes          text[] not null default '{}',
  intensidad       numeric(2,1),        -- 1.0 a 5.0, relativa al catálogo
  temp_min         int,                 -- °C
  temp_max         int,                 -- °C
  franjas          text[] not null default '{}',   -- mañana | tarde | noche
  situaciones      text[] not null default '{}',
  pesado           boolean not null default false,
  versatil         boolean not null default false,
  precio_clp       int,                 -- opcional, no se usa en v1
  rating           numeric(3,2),        -- 0 a 5 (Fragrantica)
  votos_comunidad  int,
  notas_salida     text[] not null default '{}',
  notas_corazon    text[] not null default '{}',
  notas_fondo      text[] not null default '{}',
  descripcion      text,
  link_fragrantica text,
  imagen_url       text
);

-- Un dupe puede parecerse a varios originales y un original tener infinitos dupes
create table if not exists public.perfume_dupes (
  dupe_id     text not null references public.perfumes(id) on delete cascade,
  original_id text not null references public.perfumes(id) on delete cascade,
  primary key (dupe_id, original_id)
);
create index if not exists perfume_dupes_original_idx on public.perfume_dupes (original_id);

create table if not exists public.notas (
  nota  text primary key,
  grupo text not null,
  icono text not null                   -- archivo en public/iconos/
);

-- Solo lectura pública: sin políticas de escritura
alter table public.perfumes      enable row level security;
alter table public.perfume_dupes enable row level security;
alter table public.notas         enable row level security;

drop policy if exists "lectura publica" on public.perfumes;
drop policy if exists "lectura publica" on public.perfume_dupes;
drop policy if exists "lectura publica" on public.notas;
create policy "lectura publica" on public.perfumes      for select using (true);
create policy "lectura publica" on public.perfume_dupes for select using (true);
create policy "lectura publica" on public.notas         for select using (true);

-- Bucket público para las fotos de los frascos (<id>.png)
insert into storage.buckets (id, name, public)
values ('perfumes', 'perfumes', true)
on conflict (id) do nothing;
