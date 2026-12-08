-- 저장 기능용 Supabase 설정 (이미 프로젝트에 적용됨, 기록용)
create table public.game_saves (
  code text primary key check (code ~ '^[A-Z0-9]{4}-[A-Z0-9]{4}$'),
  data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.game_saves enable row level security;
-- no policies: the table is reachable only through the two functions below

create or replace function public.load_save(p_code text)
returns jsonb language sql security definer set search_path = '' stable as $$
  select jsonb_build_object('data', s.data, 'updated_at', s.updated_at)
  from public.game_saves s where s.code = upper(p_code);
$$;

create or replace function public.save_game(p_code text, p_data jsonb)
returns timestamptz language plpgsql security definer set search_path = '' as $$
declare t timestamptz := now();
begin
  if upper(p_code) !~ '^[A-Z0-9]{4}-[A-Z0-9]{4}$' then raise exception 'bad code'; end if;
  if jsonb_typeof(p_data) <> 'object' or pg_column_size(p_data) > 100000 then raise exception 'bad data'; end if;
  insert into public.game_saves (code, data, updated_at) values (upper(p_code), p_data, t)
  on conflict (code) do update set data = excluded.data, updated_at = t;
  return t;
end;
$$;

revoke all on function public.load_save(text) from public;
revoke all on function public.save_game(text, jsonb) from public;
grant execute on function public.load_save(text) to anon, authenticated;
grant execute on function public.save_game(text, jsonb) to anon, authenticated;
