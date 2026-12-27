'use strict'
// One tick is 1/60 second. Coordinates refer to the centre of the runner's feet.
const SPEED=2.35, SPAN=2180, SECTIONS=6, ROOMS=720
const themes=['Sunset','Glacier','Orchid','Ember','Lagoon','Eclipse','Honey','Static','Jade','Mirage','Frost','Velvet']
const titles=['Courtesy call','Loose ends','Free trial','Short cut','Fine print','Blind trust','Last chance','Mind the gap','Quiet please','Early exit','No refunds','Good intentions','False alarm','Thin ice','You first','Easy money','Lost signal','Floor plan','Double dare','Night shift']
const trapNames=['Retreating spike','Ambush spike','Trapdoor','Low ceiling','Buried teeth','Laser gate','Pendulum','Twin peaks','False flag','Drop press','Trip wire','Boomerang','Broken bridge','Hurdle','Orbit','Ghost teeth']
const nameOf=n=>themes[Math.floor(n/10)%themes.length]+' · '+titles[(n*7+Math.floor(n/20))%titles.length]
function randomSeed(n){
 return m=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return Math.floor(n*m/4294967296)}
}
function shuffle(list,r){
 for(let i=list.length-1;i>0;i--){let j=r(i+1);[list[i],list[j]]=[list[j],list[i]]}return list
}
function course(room,section,attempt,difficulty){
 const r=randomSeed(13973+room*10903+section*217+difficulty*47)
 const deck=shuffle(Array.from({length:16},(_,i)=>i),r)
 const order=shuffle(deck.filter(k=>k>1),r)
 const change=randomSeed(7171+room*503+section*199+attempt*311+difficulty*17)
 const offset=attempt%10
 const first=section===0?(offset<2?offset:order[offset-2]):deck[offset]
 const pool=shuffle(deck.filter(k=>k!==first),change)
 const tempo=Math.min(1,room/240)*.18+difficulty*.16
 const list=[]
 for(let j=0;j<10;j++){
  const kind=j?pool[j-1]:first
  const x=155+j*216+(j?change(43)-21:0)
  list.push({x,kind,phase:change(100),speed:1+tempo+change(10)/100,
    width:30+change(10)+difficulty*6,trigger:null})
 }
 return list
}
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
if(typeof module!=='undefined')module.exports={course,shape,collision,ROOMS,SPAN,SPEED,SECTIONS}
