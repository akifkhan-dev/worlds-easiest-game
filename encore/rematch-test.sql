do $$
declare a uuid:=gen_random_uuid(); b uuid:=gen_random_uuid(); pin text; j jsonb; nxt text;
begin
 pin:=public.arena('create',a,'','Alpha',2)->>'code';
 perform public.arena('join',b,pin,'Bravo',3);
 assert public.encore_rematch(pin,a)->>'error' is not null;
 update scoreboard.rooms set begins=now()-interval '100 seconds' where code=pin;
 perform public.arena('sync',a,pin,'Alpha',2,13080);
 perform public.arena('sync',b,pin,'Bravo',3,13080);
 j:=public.encore_rematch(pin,b);
 nxt:=j->>'code';
 assert nxt<>pin and j->>'self'=j->>'host';
 assert public.encore_rematch(pin,b)->>'code'=nxt;
 j:=public.encore_rematch(pin,a);
 assert j->>'code'=nxt and jsonb_array_length(j->'players')=2;
 assert j->'players'->0->>'name'='Bravo' and j->'players'->1->>'name'='Alpha';
 assert public.encore_rematch(pin,gen_random_uuid())->>'error' is not null;
 assert (public.arena('launch',b,nxt)->>'ms')::int<0;
end $$;
