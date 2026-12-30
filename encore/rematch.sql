-- Only the Encore client calls this endpoint. A waiting room is shared
-- by finishers from a single race, regardless of who requests it first.
create table scoreboard.rematches(
 previous text primary key references scoreboard.rooms(code) on delete cascade,
 following text unique references scoreboard.rooms(code) on delete cascade
);
alter table scoreboard.rematches enable row level security;
revoke all on scoreboard.rematches from public, anon, authenticated;

create function public.encore_rematch(pin text,ticket uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 oldseat scoreboard.racers;
 nextcode text;
begin
 select * into oldseat from scoreboard.racers where room=pin and secret=ticket and done is not null;
 if not found then return jsonb_build_object('error','Finish the race first.'); end if;
 perform 1 from scoreboard.rooms where code=pin and created>now()-interval '2 hours' for update;
 if not found then return jsonb_build_object('error','Room expired.'); end if;
 select following into nextcode from scoreboard.rematches where previous=pin;
 if nextcode is null then
  insert into scoreboard.rooms(code,public_match,course)
   select upper(left(gen_random_uuid()::text,8)),false,course from scoreboard.rooms where code=pin
   returning code into nextcode;
  insert into scoreboard.rematches values(pin,nextcode);
 end if;
 perform 1 from scoreboard.rooms where code=nextcode for update;
 if exists(select 1 from scoreboard.racers where room=nextcode and secret=ticket and seen>now()-interval '20 seconds') then
  return public.arena('sync',ticket,nextcode);
 end if;
 return public.arena('join',ticket,nextcode,oldseat.nick,oldseat.avatar);
end $$;
revoke all on function public.encore_rematch(text,uuid) from public,authenticated;
grant execute on function public.encore_rematch(text,uuid) to anon;
