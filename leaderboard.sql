create schema scoreboard;
revoke all on schema scoreboard from public, anon, authenticated;
create table scoreboard.daily (
  race_day integer not null,
  runner uuid not null,
  alias text not null check (alias ~ '^[A-Za-z0-9_]{1,16}$'),
  ticks integer not null check (ticks between 16704 and 5184000),
  primary key (race_day,runner)
);
alter table scoreboard.daily enable row level security;
create index daily_fastest on scoreboard.daily(race_day,ticks,alias);
create function public.daily_scores(d integer, token uuid default null, nickname text default null, score integer default null)
returns table (player text, best integer)
language plpgsql security definer set search_path = '' as $$
begin
  if d is distinct from floor(extract(epoch from now())/86400)::integer then
    raise exception 'Daily reset';
  end if;
  if token is not null then
    insert into scoreboard.daily as s values (d,token,nickname,score)
      on conflict(race_day,runner) do update set ticks=excluded.ticks, alias=excluded.alias
      where s.ticks>excluded.ticks;
  end if;
  return query select alias,ticks from scoreboard.daily where race_day=d order by ticks,alias limit 25;
end $$;
revoke all on function public.daily_scores(integer,uuid,text,integer) from public, authenticated;
grant execute on function public.daily_scores(integer,uuid,text,integer) to anon;
