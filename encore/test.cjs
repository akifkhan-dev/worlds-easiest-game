const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const {course,reaction,outcome,surfaceAt,shape,collision,ROOMS,SPAN,SPEED,SECTIONS}=require('../course')
const hours=ROOMS*SECTIONS*Math.ceil(SPAN/SPEED)/216000
assert(hours>=18)
console.log('Minimum hours',hours)
const ctx={fillRect(){},save(){},restore(){},scale(){},translate(){},createLinearGradient(){return {addColorStop(){}}}}
const elements={},get=id=>elements[id]??={style:{},getContext:()=>ctx,showModal(){this.open=true},close(){this.open=false}}
const sandbox={performance,document:{body:{classList:{add(){},remove(){}}},getElementById:get,querySelectorAll:()=>[]},location:{hash:''},requestAnimationFrame(){},localStorage:{},setTimeout(){},setInterval(){},clearInterval(){},clearTimeout(){},onkeydown:null,onkeyup:null,onblur:null,onpagehide:null,assert,Audio:class{pause(){} play(){return Promise.resolve()}},console}
const source=fs.readFileSync('encore/index.html','utf8').split('<script>')[1].split('</script>')[0]
const game=fs.readFileSync('course.js','utf8')+'\n'+source
vm.runInNewContext(game+`
assert(box.innerHTML.includes('Play Last Laugh'))
const originalSave=()=>JSON.stringify([db.stage,db.section,db.elapsed,db.attempt,db.target,db.diff,db.seals,db.times])
const saved=originalSave()
enterRound();assert(!choosing&&shortGame())
for(let i=0;i<2;i++){
 held.right=started=true
 for(let j=0;j<150&&!dead;j++)step()
 assert(dead)
 if(!i)assert.equal(db.spikes,1)
 else assert.equal(db.falls,1)
 while(dead)step()
 if(!i)assert.equal(traps[0].code,1)
}
assert.equal(round.stolen,1);assert(traps[0].stolen)
const activeActs=new Set()
for(let j=0;j<70000&&!finish;j++){
 activeActs.add(round.act)
 if(!dead)held.right=started=true
 step()
 if(j%200===0)draw(100)
}
assert.equal(activeActs.size,3);assert(finish&&db.laughWins===1)
assert(box.innerHTML.includes('Play again'));assert.equal(originalSave(),saved)
console.log('No-jump full round',loss,'deaths',fmt(elapsed),round.stolen,'stolen')
const previous=db.laughBest.time
playRound();assert(!finish&&!loss&&!round.stolen&&!round.gold&&!elapsed)
for(let tick=0;tick<70000&&!finish;tick++){
 if(!dead){
  held.right=started=true
  if(!gotSeal&&p.x>seal-46&&p.x<seal-43){held.jump=true;buffer=7}
 }
 step()
}
assert(finish);assert.equal(round.gold,3);assert(box.innerHTML.includes('You own the booth'))
assert.equal(db.laughBest.time,Math.min(elapsed,previous))
assert.equal(originalSave(),saved)
assert(db.heat.reduce((n,v)=>n+v,0)>0)
assert(heatMap().includes('death map'))
assert.equal(rankTitle().length>0,true)
const saveBefore=originalSave()
function roundTest(pattern){
 revenge();fireTrap()
 for(let i=0;i<pattern.length;i++){
  const b=booth
  assert.equal(b.phase,'run');assert.equal(b.turn,i)
  if(pattern[i]){
   for(let k=0;k<500&&Math.abs(b.x-b.at)>10;k++)updateBooth(b,1/60)
   assert(Math.abs(b.x-b.at)<=10)
   fireTrap();assert.equal(b.phase,'caught')
  }else {fireTrap();assert.equal(b.phase,'miss')}
  paintBooth(b)
  const score=b.hits
  fireTrap();assert.equal(b.hits,score)
  updateBooth(b,1.1)
  if(b.phase==='fake'){paintBooth(b);updateBooth(b,2)}
 }
 assert.equal(booth.phase,'results')
 home()
}
roundTest([0,0,0,0,0]);assert.equal(db.revengeWins,0)
roundTest([1,1,0,1,0,0]);assert.equal(db.revengeWins,0)
roundTest([1,1,1,0,0,1]);assert(db.badges.includes(17))
roundTest([1,1,1,1,1]);assert(db.badges.includes(16));assert.equal(db.revengeWins,2)
assert.equal(originalSave(),saveBefore)
console.log('Revenge win, loss, double taps, fake victory, overtime and perfect run passed')

`,{...sandbox,localStorage:{}})
vm.runInNewContext(game+`
assert(choosing);enterGame();draw(0);assert(!box.open)
held.right=started=true;for(let j=0;j<140&&!dead;j++)step()
assert(dead);assert.equal(attempt,1)
while(dead)step()
assert.equal(target,0);assert.equal(traps[0].kind,4);assert.equal(traps[0].code,1)
const original=last.traps.map(a=>[a.x,a.kind,a.width,a.speed,a.phase])
assert.deepEqual(original,traps.map(a=>[a.x,a.kind,a.width,a.speed,a.phase]))
held.right=started=true
while(!dead&&t<140)step()
assert(dead&&p.x>traps[0].x+50&&db.falls===1)
assert.equal(db.target,0);assert.equal(db.attempt,2)
while(dead)step()
assert.notEqual(traps[0].code,1)
const history=[...db.recent]
for(let n=0;n<800;n++){
 say(n%4?[1,4,5]:[3,63],n%4!==0)
 assert(voiceIndex>=16&&voiceIndex<64);assert(lines[voiceIndex]&&!history.slice(-40).includes(voiceIndex))
 history.push(voiceIndex)
}
assert.deepEqual(JSON.parse(localStorage.easyEncore).recent.join(),history.slice(-40).join())
assert.equal(new Set(lines).size,lines.length)
console.log('Fixed spike, follow-up fall and voice rotation passed')
for(let i=0;i<SECTIONS;i++)checkpoint()
assert.equal(db.stage,1);advance();assert.equal(idx,1)
challenge('R400L2-456');for(let i=0;i<SECTIONS;i++)checkpoint()
assert.equal(db.stage,1)
start(db.stage);checkpoint();assert.equal(db.section,1);start(db.stage);assert.equal(section,1)
start(daily[0],'daily');for(let j=0;j<3;j++){for(let i=0;i<SECTIONS;i++)checkpoint();advance()}
assert.equal(db.stage,1);assert.equal(db.section,1)
for(let n=0;n<3;n++){db.stage=ROOMS-1;db.section=0;start(db.stage);for(let i=0;i<SECTIONS;i++)checkpoint();assert(decision);ending(n)}
assert.equal(db.endings.length,3)
assert(lines.length>=200)
assert.equal(voices.length,1);assert(voices.every(v=>v.playbackRate===1.08))
assert.equal(new Set(lines).size,lines.length)
db.speech=false
db.stage=3;db.section=0;db.misses[5]=8;db.diff=3;start(3)
assert.equal(traps[2].kind,5);db.misses[1]=13;reset();assert.equal(traps[2].kind,5)
checkpoint();assert.equal(traps[2].kind,1)
for(let k=0;k<7;k++){deathLength=35;lossStyle=k;dead=10;draw(100)}
start(2);for(let i=0;i<6;i++)checkpoint()
assert(showtime);for(let i=0;i<239;i++){step();if(i%60===0)draw(0)}
assert.equal(idx,3);assert(!showtime)
const seen=new Set()
for(let i=0;i<11;i++){
 start(i)
 for(section=0;section<6;section++){
  reset()
  for(let a of traps){if(a.trick!=null)seen.add(a.trick);p.x=a.x;draw(800)}
 }
}
assert.equal(seen.size,10)
console.log('All ten tricks, worlds, personal focus, deaths and credit drop checked')
// Evaluate real game ticks while trying short sequences of normal inputs.
function clearSection(){
 started=true
 for(let slot=0;slot<traps.length;slot++){
  const mark=traps[slot].x
  held={right:true}
  while(!dead&&p.x<mark-106)step()
  assert(!dead,'approach '+idx+' '+slot)
  const snapshot=JSON.stringify({t,p,traps,buffer,gotSeal})
  let pass=false
  for(let delay=0;delay<=170&&!pass;delay+=6){
   for(let j of [-1,24,15,30,10,5,36,42,50,55,60]){
    const snap=JSON.parse(snapshot)
    t=snap.t;p=snap.p;traps=snap.traps;buffer=snap.buffer;gotSeal=snap.gotSeal;dead=0;held={}
    for(let k=0;k<delay;k++)step()
    held.right=true
    for(let k=0;k<84&&!dead;k++){
     if(k===j){buffer=7;held.jump=true}
     step()
    }
    if(!dead&&p.y<=153){pass=true;break}
   }
  }
  assert(pass,'no crossing '+idx+' '+section+' '+slot)
 }
 const old=section
 for(let k=0;k<180&&old===section&&!finish&&!dead;k++)step()
 assert(!dead&& (old!==section||finish))
}
db.diff=0
for(let i=0;i<5;i++){
 start(i*5+1,'practice');assert.equal(boss,i)
 clearSection();assert(finish)
}
console.log('All five boss battles cleared')

for(let i=0;i<11;i++){
 db.diff=i%3;start(i)
 for(let k=0;k<6;k++){clearSection();if(finish)break}
 assert(finish);console.log('world',i)
}
challenge('daily');assert.equal(mode,'daily')
db.stage=410;db.section=3;db.attempt=2;db.target=0
for(const [room] of signals){
 start(room);held.left=started=true
 for(let i=0;i<11;i++)step()
 assert.equal(mode,'vault');draw(100);clearSection()
 assert(db.tapes.includes(room));advance();assert.equal(mode,'story')
 assert.equal(db.stage,410);assert.equal(db.section,3)
}
assert.equal(db.tapes.length,4)
for(let i of [3,4]){finale();assert(box.innerHTML.includes('Mix both tracks'));ending(i)}
assert.equal(db.endings.length,5)
assert(aliasOK('Akif_01')&&!aliasOK('<b>'))
assert(matrix.length===33&&matrix.every(row=>row.length===33))
assert(lastFailure.path.length);assert(db.longest>0)
console.log('Secret routes, five endings, clip history and daily link passed')
const snapshot5=JSON.stringify([db.stage,db.section,db.elapsed,db.attempt])
const runner={seat:1,name:'Runner',skin:0,x:0,loss:0,time:null}
const opponent={...runner,seat:2,name:'Opponent',skin:4}
match={playing:true,info:{players:[runner,opponent],code:'0123ABCD',self:1,host:1,ms:1500,cool:0},slowUntil:performance.now()+3000}
start(1,'online')
assert.equal(difficulty(),1)
raceMenu();assert(!box.innerHTML.includes('>Back<'));box.close()
held.right=started=true;step();assert(p.x<32&&p.x>30)
buffer=7;held.jump=true;const px=p.x;step();assert(p.x-px>2)
match.busy=true;jam();assert.equal(match.next,'jam')
for(let n=0;n<6;n++)checkpoint()
assert(match.done);assert.equal(mode,'online')
match.watch=true;exitRace();assert.equal(mode,'story')
assert.equal(snapshot5,JSON.stringify([db.stage,db.section,db.elapsed,db.attempt]))
console.log('Online race, sabotage, standings, save isolation and single voice passed')
`,sandbox)
// Sweep all courses, retry decks and activation patterns.
let counts=new Set()
for(let room=0;room<ROOMS;room++)for(let d=0;d<3;d++)for(let part=0;part<SECTIONS;part++){
 const list=course(room,part,d)
 assert.equal(new Set(list.map(a=>a.kind)).size,10)
 for(const a of list)counts.add(a.kind)
 const codes=Array.from({length:10},(_,i)=>outcome(room,part,i+1))
 assert.equal(new Set(codes).size,10)
 assert.equal(codes[0],1)
 assert.equal(outcome(room,part,11),1)
}
assert.equal(counts.size,16)
console.log('All course decks, progress and ending tests passed')
// Find safe crossing windows at every difficulty using ordinary walk, wait and jump.
function pass(a,wait,jump){
 let y=153,v=0
 for(let tick=0;tick<90;tick++){
  let x=a.x-112+tick*SPEED
  if(tick===jump)v=-6.2
  v+=.32;y+=v
  const b=shape(a,wait+tick)
  if(y>=153){
   if(b.active&&b.style==='pit'&&Math.abs(x-b.x)<b.w/2-3)return false
   y=153;v=0
  }
  if(collision(x,y,b))return false
 }
 return true
}
for(let d=0;d<3;d++)for(let n=0;n<60;n++)for(let a of course(n,1,d)){
 let ok=false
 for(let w=0;w<130&&!ok;w+=5){
  a.trigger=w
  for(let jump of [29,15,36,24,21,33,10,7,3,-1])if(pass(a,w,jump)){ok=true;break}
 }
 assert(ok,'No crossing for '+JSON.stringify(a))
}
console.log('All sampled crossings passed')

// Try each downstream hazard at every attainable speed. Wait just past
// the harmless obstacle, then walk or jump through the plate.
for(let code=1;code<=10;code++)for(let j=0;j<=590;j++){
 const a={x:0,speed:1+j/1000,trip:0}
 let possible=false,lethal=false
 for(let wait=0;wait<=120&&(!possible||!lethal);wait+=3){
  for(const jump of [-1,3,7,10,16,19,23]){
   let y=153,v=0,hit=false
   for(let tick=0;tick<=52;tick++){
    const b=reaction(a,code,tick+wait),x=2+tick*SPEED
    if(jump===tick)v=-6.2
    v+=.32;y+=v
    if(y>=153){
     if(surfaceAt(x,b)){hit=true;break}
     y=153;v=0
    }
    if(collision(x,y,b)){hit=true;break}
   }
   if(hit)lethal=true
   else possible=true
   if(possible&&lethal)break
  }
 }
 assert(possible&&lethal,'reaction '+code+' speed '+a.speed)
}
console.log('All follow-ups can hit and can be avoided')

const old=JSON.stringify({stage:12,section:2,attempt:4,elapsed:542,diff:1})
const data={easyV2:old}
vm.runInNewContext(game+`
assert.equal(db.stage,12)
db.stage++;save();assert.equal(db.section,2)
`,{...sandbox,localStorage:data})
assert.equal(data.easyV2,old)
assert.equal(JSON.parse(data.easyEncore).stage,13)
console.log('Competition save is read only')
const played=[]
const speechSynthesis={getVoices:()=>[{voiceURI:'local',lang:'en-GB',localService:true}],speak:u=>played.push(u),cancel(){}}
const SpeechSynthesisUtterance=class{constructor(text){this.text=text}}
vm.runInNewContext(game+`
db.reader='local';db.speech=true
for(let i=0;i<lines.length;i++)say([i])
`,{...sandbox,speechSynthesis,SpeechSynthesisUtterance,localStorage:{}})
assert.equal(new Set(played.map(u=>u.text)).size,224)
assert(played.every(u=>u.voice.voiceURI==='local'))
console.log('All lines routed through one simulated installed voice')
