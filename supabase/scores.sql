-- 게임별 순위용 Supabase 설정 (이미 프로젝트에 적용됨, 기록용)
-- 마이그레이션: create_scores_table → scores_per_game_with_ip → ranking_with_rank_and_me
create table public.scores (
  id         bigint generated always as identity primary key,
  name       text check (char_length(name) between 1 and 20),
  score      integer     not null check (score between 0 and 100000),
  game       text        not null check (game in ('snake','eat','sky','bubble','whack','word')),
  ip         text        not null check (char_length(ip) between 1 and 40), -- 가린 IP만 저장 (예: 211.234.*.*)
  created_at timestamptz not null default now()
);
create index scores_game_score_idx on public.scores (game, score desc);
create index scores_ip_game_time_idx on public.scores (ip, game, created_at desc);
alter table public.scores enable row level security;
-- no policies: 아래 두 함수로만 읽고 써요 (IP를 속일 수 없게)

create or replace function public.caller_ip_masked()
returns text language plpgsql stable set search_path = '' as $$
declare raw text; parts text[];
begin
  raw := trim(split_part(coalesce(
    nullif(current_setting('request.headers', true), '')::json ->> 'x-forwarded-for',
    nullif(current_setting('request.headers', true), '')::json ->> 'x-real-ip',
    ''), ',', 1));
  if raw = '' then return '알 수 없음'; end if;
  if raw ~ '^\d{1,3}(\.\d{1,3}){3}$' then
    parts := string_to_array(raw, '.');
    return parts[1] || '.' || parts[2] || '.*.*';
  end if;
  if position(':' in raw) > 0 then
    parts := string_to_array(raw, ':');
    return left(parts[1] || ':' || coalesce(parts[2], '') || ':*', 40);
  end if;
  return '알 수 없음';
end;
$$;

create or replace function public.submit_score(p_game text, p_score integer)
returns void language plpgsql security definer set search_path = '' as $$
declare v_ip text := public.caller_ip_masked();
begin
  if p_game not in ('snake','eat','sky','bubble','whack','word') then raise exception 'bad game'; end if;
  if p_score is null or p_score < 1 or p_score > 100000 then raise exception 'bad score'; end if;
  if exists (select 1 from public.scores s where s.ip = v_ip and s.game = p_game
             and s.created_at > now() - interval '5 seconds') then return; end if;
  insert into public.scores (game, score, ip) values (p_game, p_score, v_ip);
end;
$$;

-- 상위 p_limit명 + (10위 밖이면) 내 줄 하나 더. rank = 실제 순위, me = 요청한 사람의 가린 IP와 같은 줄
create or replace function public.get_ranking(p_game text, p_limit integer default 10)
returns table (rank bigint, ip text, score integer, created_at timestamptz, me boolean)
language sql stable security definer set search_path = '' as $$
  with me as (select public.caller_ip_masked() as ip),
  best as (
    select distinct on (s.ip) s.ip, s.score, s.created_at
    from public.scores s where s.game = p_game
    order by s.ip, s.score desc, s.created_at
  ),
  ranked as (
    select row_number() over (order by b.score desc, b.created_at) as rank,
           b.ip, b.score, b.created_at, b.ip = (select ip from me) as me
    from best b
  )
  select r.rank, r.ip, r.score, r.created_at, r.me from ranked r
  where r.rank <= least(greatest(coalesce(p_limit, 10), 1), 50) or r.me
  order by r.rank;
$$;

revoke all on function public.caller_ip_masked() from public, anon, authenticated;
revoke all on function public.submit_score(text, integer) from public;
revoke all on function public.get_ranking(text, integer) from public;
grant execute on function public.submit_score(text, integer) to anon, authenticated;
grant execute on function public.get_ranking(text, integer) to anon, authenticated;
