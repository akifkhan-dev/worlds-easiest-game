'use strict'
// One tick is 1/60 second. Coordinates refer to the centre of the runner's feet.
const SPEED=2.35, SPAN=2180, SECTIONS=6, ROOMS=720
const themes=['Sunset','Glacier','Orchid','Ember','Lagoon','Eclipse','Honey','Static','Jade','Mirage','Frost','Velvet']
const titles=['Courtesy call','Loose ends','Free trial','Short cut','Fine print','Blind trust','Last chance','Mind the gap','Quiet please','Early exit','No refunds','Good intentions','False alarm','Thin ice','You first','Easy money','Lost signal','Floor plan','Double dare','Night shift']
const trapNames=['Retreating spike','Ambush spike','Trapdoor','Low ceiling','Buried teeth','Laser gate','Pendulum','Twin peaks','False flag','Drop press','Trip wire','Boomerang','Broken bridge','Hurdle','Orbit','Flicker teeth']
const nameOf=n=>themes[Math.floor(n/10)%themes.length]+' · '+titles[(n*7+Math.floor(n/20))%titles.length]
function randomSeed(n){
 return m=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return Math.floor(n*m/4294967296)}
}
function shuffle(list,r){
 for(let i=list.length-1;i>0;i--){let j=r(i+1);[list[i],list[j]]=[list[j],list[i]]}return list
}
// Only the location and difficulty seed the scenery, never deaths or retries.
function course(room,section,difficulty){
 const r=randomSeed(13973+room*10903+section*217+difficulty*47)
 const deck=shuffle(Array.from({length:16},(_,i)=>i),r)
 const first=section===0?4:deck[0]
 const change=randomSeed(7171+room*503+section*199+difficulty*17)
 const pool=shuffle(deck.filter(k=>k!==first),change)
 const tempo=Math.min(1,room/240)*.18+difficulty*.16
 return Array.from({length:10},(_,slot)=>({
  slot,kind:slot?pool[slot-1]:first,x:155+slot*216+(slot?change(29)-14:0),
  phase:change(100),speed:1+tempo+change(10)/100,width:30+change(10)+difficulty*6,
  trigger:null
 }))
}
// A single plate downstream of the last collision changes its response.
// The original prop still animates even when safe. The first retry drops the floor.
function outcome(room,section,attempt){
 if(!attempt)return 0
 const order=shuffle([2,3,4,5,6,7,8,9,10],randomSeed(18239+room*3151+section*97))
 return [1,...order][(attempt-1)%10]
}
function reaction(a,code,frame){
 const elapsed=a.trip==null||a.trip>frame?-1:frame-a.trip
 const x=a.x+72,u=Math.max(0,elapsed),speed=a.speed
 let b={style:'plate',x,y:167,h:3,w:40,active:false,warn:elapsed>=0}
 if(!code||elapsed<0)return b
 const tick=u*speed
 if(tick<8)return b
 b.active=true
 switch(code){
  case 1: Object.assign(b,{style:'pit',w:44});break
  case 2: Object.assign(b,{style:'beam',w:7,y:140,h:27});break
  case 3: Object.assign(b,{style:'teeth',w:16,x:x+21-Math.min(42,(tick-8)*1.7),y:151,h:16});break
  case 4: Object.assign(b,{style:'press',y:0,h:Math.min(167,94+(tick-8)*6),w:25});if(tick>49)b.h=94;break
  case 5: Object.assign(b,{style:'saw',x:x+12*Math.sin(tick*.09),y:141+10*Math.cos(tick*.23),w:16,h:16});break
  case 6: Object.assign(b,{style:'pit',x:x+Math.sin(tick*.1)*13,w:31});break
  case 7: Object.assign(b,{style:'wall',w:24,h:33,y:134});break
  case 8: Object.assign(b,{style:'beam',w:9,y:69,h:98,active:tick%91<54,warn:tick%91>78});break
  case 9: Object.assign(b,{style:'teeth',w:40,h:16,y:151,active:tick%69<48,warn:tick%69>59});break
  case 10: Object.assign(b,{style:'press',y:0,w:37,h:Math.min(167,108+Math.sin((tick-13)*.088)*70)});break
 }
 return b
}
function surfaceAt(x,b){return b.active&&b.style==='pit'&&Math.abs(x-b.x)<b.w/2-3}
// Each shape has its own collision box. All hazards leave a safe waiting area.
function shape(a,frame){
 const {kind:k,x,speed:s,width:w,phase}=a
 const t=a.trigger==null?0:Math.max(0,frame-a.trigger)
 const f=t*s,cycle=(frame*s+phase)%115
 let b={x,y:151,w:16,h:16,style:'teeth',active:true}
 switch(k){
 case 0:b.x+=Math.min(33,f*.65);break
 case 1:b.x-=Math.min(55,f*3.6);break
 case 2:case 12:b.style='pit';b.w=w+(k===12?12:0);b.y=167;b.active=k===12||f>20;break
 case 3:b.y=0;b.h=124;b.style='roof';b.w=51;break
 case 4:b.h=Math.min(26,Math.max(0,(t-29)*4));b.y=167-b.h;b.w=25;b.active=b.h>0;break
 case 5:b.style='beam';b.h=112;b.y=55;b.active=cycle<48;b.warn=cycle>90;break
 case 6:b.style='saw';b.y=114+36*Math.sin((frame+phase)*s*.047);b.x+=Math.cos((frame+phase)*s*.047)*18;break
 case 7:b.w=w;break
 case 8:b.style='bait';b.x-=Math.min(32,Math.max(0,t-24)*2);b.h=22;b.y=145;break
 case 9:b.style='press';b.h=85+Math.min(82,Math.max(0,Math.min(cycle,80-cycle)*4));b.y=0;b.w=34;break
 case 10:b.style='beam';b.y=138;b.h=29;b.w=6;break
 case 11:b.x+=25*Math.sin(f*.102);break
 case 13:b.style='wall';b.y=131;b.h=36;b.w=22;break
 case 14:b.style='saw';b.x+=22*Math.cos(cycle*.0546);b.y=131+20*Math.sin(cycle*.0546);break
 case 15:b.w=32;b.active=cycle<72;b.warn=cycle>96;break
 }
 return b
}
function collision(x,y,b){
 return b.active&&b.style!=='pit'&&x+5>b.x-b.w/2&&x-5<b.x+b.w/2&&y+14>b.y+1&&y<b.y+b.h-1
}
if(typeof module!=='undefined')module.exports={course,outcome,reaction,surfaceAt,shape,collision,ROOMS,SPAN,SPEED,SECTIONS}
