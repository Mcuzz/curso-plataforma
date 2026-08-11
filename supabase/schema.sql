-- Ejecutar en el SQL Editor de Supabase (una sola vez)

create extension if not exists "pgcrypto";

create table if not exists cursos (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  titulo text not null,
  descripcion text,
  portada_url text,
  creado_en timestamptz default now()
);

create table if not exists modulos (
  id uuid primary key default gen_random_uuid(),
  curso_id uuid references cursos(id) on delete cascade,
  titulo text not null,
  orden int not null default 0
);

create table if not exists lecciones (
  id uuid primary key default gen_random_uuid(),
  modulo_id uuid references modulos(id) on delete cascade,
  titulo text not null,
  tipo text not null check (tipo in ('video', 'texto', 'evaluacion')),
  contenido jsonb not null default '{}',
  orden int not null default 0
);

create table if not exists inscripciones (
  id uuid primary key default gen_random_uuid(),
  curso_id uuid references cursos(id) on delete cascade,
  token text unique not null,
  nombre_alumno text not null,
  correo_alumno text,
  creado_en timestamptz default now()
);

create table if not exists progreso (
  id uuid primary key default gen_random_uuid(),
  inscripcion_id uuid references inscripciones(id) on delete cascade,
  leccion_id uuid references lecciones(id) on delete cascade,
  completada boolean default false,
  completada_en timestamptz,
  unique (inscripcion_id, leccion_id)
);

create table if not exists intentos_evaluacion (
  id uuid primary key default gen_random_uuid(),
  inscripcion_id uuid references inscripciones(id) on delete cascade,
  leccion_id uuid references lecciones(id) on delete cascade,
  respuestas jsonb not null default '{}',
  calificacion numeric not null,
  aprobado boolean not null,
  creado_en timestamptz default now()
);

create table if not exists certificados (
  id uuid primary key default gen_random_uuid(),
  inscripcion_id uuid references inscripciones(id) on delete cascade unique,
  folio text unique not null,
  emitido_en timestamptz default now()
);

-- Seguridad: todo el acceso pasa por el servidor de Next.js usando la
-- SERVICE ROLE KEY (nunca se expone al navegador), así que dejamos
-- Row Level Security activado y SIN políticas públicas: nadie puede
-- leer/escribir directo desde el navegador con la anon key.
alter table cursos enable row level security;
alter table modulos enable row level security;
alter table lecciones enable row level security;
alter table inscripciones enable row level security;
alter table progreso enable row level security;
alter table intentos_evaluacion enable row level security;
alter table certificados enable row level security;
