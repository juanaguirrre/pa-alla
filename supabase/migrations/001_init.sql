-- Pa'llá · esquema inicial
-- Toda la lógica de negocio vive aquí: tablas + RLS + vista + RPC + Realtime.

create table hogares (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  codigo text unique default upper(substr(md5(random()::text),1,6)),
  creado_por uuid default auth.uid() references auth.users on delete cascade
);
create table miembros (
  hogar_id uuid references hogares on delete cascade,
  user_id uuid default auth.uid() references auth.users on delete cascade,
  rol text check (rol in ('migrante','familia')),
  primary key (hogar_id, user_id)
);
create table movimientos (
  id bigint generated always as identity primary key,
  hogar_id uuid not null references hogares on delete cascade,
  tipo text not null check (tipo in ('ingreso','gasto')),
  concepto text,
  monto_usd numeric not null check (monto_usd > 0),
  fecha date not null default current_date
);
create table envios (
  id bigint generated always as identity primary key,
  hogar_id uuid not null references hogares on delete cascade,
  monto_usd numeric not null check (monto_usd > 0),
  tipo_cambio numeric not null check (tipo_cambio > 0),
  monto_mxn numeric generated always as (monto_usd * tipo_cambio) stored,
  destino text not null check (destino in ('Escuela','Renta','Ahorro','Salud')),
  estado text not null default 'enviado' check (estado in ('enviado','recibido')),
  es_demo_seed boolean not null default false,
  created_at timestamptz not null default now()
);

-- Índices en las llaves foráneas más consultadas
create index miembros_user_id_idx on miembros (user_id);
create index movimientos_hogar_fecha_idx on movimientos (hogar_id, fecha);
create index envios_hogar_created_idx on envios (hogar_id, created_at);
create index hogares_creado_por_idx on hogares (creado_por);
create index envios_publico_idx on envios (created_at desc) where not es_demo_seed;

-- ¿El usuario actual pertenece al hogar h?
create function es_miembro(h uuid) returns boolean
language sql security definer stable set search_path = public as $$
  select exists(select 1 from miembros where hogar_id = h and user_id = (select auth.uid()))
$$;

alter table hogares enable row level security;
alter table miembros enable row level security;
alter table movimientos enable row level security;
alter table envios enable row level security;

create policy h_sel on hogares for select to authenticated
  using (es_miembro(id) or creado_por = (select auth.uid()));
create policy h_ins on hogares for insert to authenticated
  with check (creado_por = (select auth.uid()));
create policy m_sel on miembros for select to authenticated
  using (es_miembro(hogar_id));
create policy m_ins on miembros for insert to authenticated with check (
  user_id = (select auth.uid())
  and exists(select 1 from hogares where id = hogar_id and creado_por = (select auth.uid()))
);
create policy mov_all on movimientos for all to authenticated
  using (es_miembro(hogar_id)) with check (es_miembro(hogar_id));
create policy env_all on envios for all to authenticated
  using (es_miembro(hogar_id)) with check (es_miembro(hogar_id));

-- La familia se une con el código del hogar
create function unirse_hogar(p_codigo text) returns uuid
language plpgsql security definer set search_path = public as $$
declare h uuid;
begin
  if auth.uid() is null then raise exception 'Inicia sesión primero'; end if;
  select id into h from hogares where codigo = upper(trim(p_codigo));
  if h is null then raise exception 'Código inválido'; end if;
  insert into miembros values (h, auth.uid(), 'familia') on conflict do nothing;
  return h;
end $$;

-- Cuánto puede enviar el hogar este mes (colchón del 10%)
create view capacidad_envio with (security_invoker = on) as
select id as hogar_id, ingresos, gastos, enviado,
  round((ingresos - gastos) * 0.1, 2) as colchon,
  greatest(round((ingresos - gastos) * 0.9 - enviado, 2), 0) as puedes_enviar
from (
  select h.id,
    (select coalesce(sum(monto_usd),0) from movimientos
      where hogar_id = h.id and tipo = 'ingreso'
      and date_trunc('month', fecha) = date_trunc('month', current_date)) as ingresos,
    (select coalesce(sum(monto_usd),0) from movimientos
      where hogar_id = h.id and tipo = 'gasto'
      and date_trunc('month', fecha) = date_trunc('month', current_date)) as gastos,
    (select coalesce(sum(monto_usd),0) from envios
      where hogar_id = h.id
      and date_trunc('month', created_at) = date_trunc('month', now())) as enviado
  from hogares h
) t;

-- Cada visitante del público obtiene su propio hogar demo con datos ficticios
create function crear_hogar_demo() returns uuid
language plpgsql security definer set search_path = public as $$
declare h uuid;
begin
  if auth.uid() is null then raise exception 'Inicia sesión primero'; end if;
  select hogar_id into h from miembros where user_id = auth.uid() limit 1;
  if h is not null then return h; end if;
  insert into hogares (nombre, creado_por) values ('Mi hogar (demo)', auth.uid()) returning id into h;
  insert into miembros values (h, auth.uid(), 'migrante');
  insert into movimientos (hogar_id, tipo, concepto, monto_usd) values
    (h,'ingreso','Sueldo semana 1',700),(h,'ingreso','Sueldo semana 2',700),
    (h,'ingreso','Sueldo semana 3',700),(h,'ingreso','Sueldo semana 4',700),
    (h,'gasto','Renta',900),(h,'gasto','Comida',380),(h,'gasto','Transporte',160),
    (h,'gasto','Teléfono',55),(h,'gasto','Otros',45);
  insert into envios (hogar_id, monto_usd, tipo_cambio, destino, estado, es_demo_seed) values
    (h,150,19.74,'Escuela','recibido',true),(h,100,19.74,'Salud','recibido',true);
  return h;
end $$;

-- Contador público para la pantalla /demo (solo totales, nada personal)
create function estadisticas_publicas()
returns table (envios_hoy bigint, mxn_hoy numeric, hogares_activos bigint)
language sql security definer stable set search_path = public as $$
  select count(*), coalesce(round(sum(monto_mxn)),0), count(distinct hogar_id)
  from envios where not es_demo_seed and created_at > now() - interval '4 hours'
$$;

create function actividad_publica()
returns table (monto_mxn numeric, destino text, created_at timestamptz)
language sql security definer stable set search_path = public as $$
  select round(monto_mxn), destino, created_at from envios
  where not es_demo_seed order by created_at desc limit 8
$$;

-- Permisos de ejecución: lo privado solo para usuarios con sesión; lo público para todos
revoke execute on function es_miembro(uuid), unirse_hogar(text), crear_hogar_demo() from public, anon;
grant execute on function es_miembro(uuid), unirse_hogar(text), crear_hogar_demo() to authenticated;
revoke execute on function estadisticas_publicas(), actividad_publica() from public;
grant execute on function estadisticas_publicas(), actividad_publica() to anon, authenticated;

alter publication supabase_realtime add table envios;
