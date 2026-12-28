create table scoreboard.rooms (
 code text primary key, public_match boolean not null, course int not null,
 created timestamptz default now(), begins timestamptz
);
create table scoreboard.racers (
 room text references scoreboard.rooms on delete cascade, secret uuid not null,
 seat bigint generated always as identity, nick text not null check(nick ~ '^[a-zA-Z0-9_]{1,16}$'),
 avatar int not null check(avatar between 0 and 5), seen timestamptz default now(),
 distance int default 0, deaths int default 0, done timestamptz, fired timestamptz, slowed timestamptz,
 primary key(room,secret)
);
alter table scoreboard.rooms enable row level security;
alter table scoreboard.racers enable row level security;
revoke all on scoreboard.rooms, scoreboard.racers from public,anon,authenticated;

create function public.arena(action text, ticket uuid, pin text default '', nickname text default 'Runner',
 skin int default 0, pos int default 0, losses int default 0)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 r scoreboard.rooms;
 me scoreboard.racers;
 host_id bigint;
 n int;
 stamp timestamptz:=clock_timestamp();
begin
 if ticket is null or action is null or action not in ('create','quick','join','watch','sync','launch','jam','leave') then
  raise exception 'Invalid request';
 end if;
 if action in ('create','quick') then
  perform pg_advisory_xact_lock(520101);
  delete from scoreboard.rooms where created<stamp-interval '2 hours' or
    (created<stamp-interval '2 minutes' and not exists(select 1 from scoreboard.racers where room=code and seen>stamp-interval '2 minutes'));
  if action='quick' then
   select * into r from scoreboard.rooms where public_match and begins is null
    and exists(select 1 from scoreboard.racers where room=code and seen>stamp-interval '20 seconds')
    and (select count(*) from scoreboard.racers where room=code and seen>stamp-interval '20 seconds')<6
    order by created limit 1 for update;
  end if;
  if r.code is null then
   insert into scoreboard.rooms(code,public_match,course) values(upper(left(gen_random_uuid()::text,8)),action='quick',floor(random()*720)::int)
    returning * into r;
  end if;
 else
  select * into r from scoreboard.rooms where code=pin and created>stamp-interval '2 hours' for update;
 end if;
 if r.code is null then return jsonb_build_object('error','Room missing or expired.'); end if;
 if action='leave' then
  delete from scoreboard.racers where room=r.code and secret=ticket and done is null;
  return '{}'::jsonb;
 end if;
 if r.begins is null then
  delete from scoreboard.racers where room=r.code and seen<stamp-interval '20 seconds';
 end if;
 if action in ('create','quick','join') then
  if r.begins is not null then return jsonb_build_object('error','Already running. Try Watch.'); end if;
  if (select count(*) from scoreboard.racers where room=r.code)>=6 then return jsonb_build_object('error','Full room. Try Watch.'); end if;
  insert into scoreboard.racers(room,secret,nick,avatar) values(r.code,ticket,nickname,skin);
 end if;
 select min(seat),count(*) into host_id,n from scoreboard.racers where room=r.code;
 if action<>'watch' then
  select * into me from scoreboard.racers where room=r.code and secret=ticket;
  if me.seat is null then return jsonb_build_object('error','Seat expired. Rejoin the room.'); end if;
  if r.begins is null and n>=2 and ((action='launch' and host_id=me.seat) or r.public_match) then
   update scoreboard.rooms set begins=stamp+interval '5 seconds' where code=r.code returning * into r;
  end if;
  update scoreboard.racers set seen=stamp where room=r.code and secret=ticket;
  if stamp>=r.begins and me.done is null then
   if action='jam' and (me.fired is null or stamp-me.fired>=interval '18 seconds') then
    update scoreboard.racers set slowed=stamp where room=r.code and seat=(
     select seat from scoreboard.racers where room=r.code and seat<>me.seat and done is null
      and seen>stamp-interval '10 seconds' and (slowed is null or stamp-slowed>interval '6 seconds')
      order by distance desc,seat limit 1);
    if found then update scoreboard.racers set fired=stamp where room=r.code and secret=ticket; end if;
   end if;
   update scoreboard.racers set distance=least(greatest(0,pos),13080,floor(extract(epoch from stamp-r.begins)*145)::int),
     deaths=greatest(0,least(99999,losses)),
     done=case when pos>=13080 and stamp-r.begins>=interval '92 seconds' then stamp end
     where room=r.code and secret=ticket returning * into me;
  end if;
 end if;
 return jsonb_build_object('code',r.code,'course',r.course,'self',me.seat,'host',host_id,
 'ms',round(1000*extract(epoch from stamp-r.begins)),
 'cool',greatest(0,ceil(18-extract(epoch from stamp-me.fired))),
 'slow',greatest(0,round(3000-1000*extract(epoch from stamp-me.slowed))),
 'players',coalesce((select jsonb_agg(jsonb_build_object('seat',seat,'name',nick,'skin',avatar,'x',distance,'loss',deaths,
 'offline',seen<stamp-interval '12 seconds','time',round(1000*extract(epoch from done-r.begins)))
 order by done nulls last,distance desc,seat) from scoreboard.racers where room=r.code),'[]'::jsonb));
end $$;
revoke all on function public.arena(text,uuid,text,text,int,int,int) from public,authenticated;
grant execute on function public.arena(text,uuid,text,text,int,int,int) to anon;
