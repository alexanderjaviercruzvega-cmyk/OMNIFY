-- =====================================================================
-- OMNIFY — FASE 6: MY WORKSPACE
-- Ejecuta este script en Supabase -> SQL Editor -> New query -> Run
-- Crea las tablas privadas por usuario con Row Level Security (RLS)
-- y el bucket privado "workspace-files" en Supabase Storage.
-- =====================================================================

-- 1. Carpetas
create table if not exists public.workspace_folders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  description text not null default '',
  color text not null default '#8b5cf6',
  created_at timestamptz not null default now()
);

-- 2. Proyectos
create table if not exists public.workspace_projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  description text not null default '',
  status text not null default 'activo' check (status in ('activo', 'en_pausa', 'completado')),
  progress integer not null default 0 check (progress >= 0 and progress <= 100),
  color text not null default '#8b5cf6',
  due_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Tareas
create table if not exists public.workspace_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid references public.workspace_projects(id) on delete set null,
  title text not null,
  notes text not null default '',
  status text not null default 'pendiente' check (status in ('pendiente', 'en_progreso', 'completada')),
  priority text not null default 'media' check (priority in ('baja', 'media', 'alta')),
  due_date date,
  created_at timestamptz not null default now()
);

-- 4. Notas
create table if not exists public.workspace_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  folder_id uuid references public.workspace_folders(id) on delete set null,
  title text not null,
  content text not null default '',
  tag text not null default '',
  pinned boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Eventos de calendario
create table if not exists public.workspace_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  description text not null default '',
  event_date date not null,
  event_time text,
  category text not null default 'trabajo' check (category in ('trabajo', 'personal', 'entrega', 'recordatorio')),
  created_at timestamptz not null default now()
);

-- 6. Archivos (metadatos + ruta en Storage)
create table if not exists public.workspace_files (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  folder_id uuid references public.workspace_folders(id) on delete set null,
  name text not null,
  mime_type text not null default 'application/octet-stream',
  size_bytes bigint not null default 0,
  storage_path text not null,
  note text not null default '',
  created_at timestamptz not null default now()
);

-- 7. Herramientas favoritas
create table if not exists public.workspace_favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  tool_id text not null,
  created_at timestamptz not null default now(),
  unique (user_id, tool_id)
);

-- Índices por usuario
create index if not exists idx_workspace_folders_user on public.workspace_folders(user_id);
create index if not exists idx_workspace_projects_user on public.workspace_projects(user_id);
create index if not exists idx_workspace_tasks_user on public.workspace_tasks(user_id);
create index if not exists idx_workspace_notes_user on public.workspace_notes(user_id);
create index if not exists idx_workspace_events_user_date on public.workspace_events(user_id, event_date);
create index if not exists idx_workspace_files_user on public.workspace_files(user_id);
create index if not exists idx_workspace_favorites_user on public.workspace_favorites(user_id);

-- Activar Row Level Security (RLS) en todas las tablas
alter table public.workspace_folders enable row level security;
alter table public.workspace_projects enable row level security;
alter table public.workspace_tasks enable row level security;
alter table public.workspace_notes enable row level security;
alter table public.workspace_events enable row level security;
alter table public.workspace_files enable row level security;
alter table public.workspace_favorites enable row level security;

-- Políticas por tabla (cada usuario solo accede a sus propios registros)
do $$
declare
  tbl text;
begin
  foreach tbl in array array[
    'workspace_folders',
    'workspace_projects',
    'workspace_tasks',
    'workspace_notes',
    'workspace_events',
    'workspace_files',
    'workspace_favorites'
  ]
  loop
    execute format('drop policy if exists "own_rows_all" on public.%I', tbl);
    execute format(
      'create policy "own_rows_all" on public.%I for all using (auth.uid() = user_id) with check (auth.uid() = user_id)',
      tbl
    );
  end loop;
end $$;

-- Permisos de tabla para usuarios autenticados (RLS restringe cada fila a auth.uid() = user_id)
grant usage on schema public to authenticated;
grant select, insert, update, delete on
  public.workspace_folders,
  public.workspace_projects,
  public.workspace_tasks,
  public.workspace_notes,
  public.workspace_events,
  public.workspace_files,
  public.workspace_favorites
to authenticated;

notify pgrst, 'reload schema';

-- Bucket privado de Storage para archivos del usuario
insert into storage.buckets (id, name, public)
values ('workspace-files', 'workspace-files', false)
on conflict (id) do nothing;

drop policy if exists "workspace_files_select_own" on storage.objects;
create policy "workspace_files_select_own"
  on storage.objects for select
  using (
    bucket_id = 'workspace-files'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "workspace_files_insert_own" on storage.objects;
create policy "workspace_files_insert_own"
  on storage.objects for insert
  with check (
    bucket_id = 'workspace-files'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "workspace_files_delete_own" on storage.objects;
create policy "workspace_files_delete_own"
  on storage.objects for delete
  using (
    bucket_id = 'workspace-files'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
