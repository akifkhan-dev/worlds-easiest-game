const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const {course,reaction,outcome,surfaceAt,shape,collision,ROOMS,SPAN,SPEED,SECTIONS}=require('./course')
const hours=ROOMS*SECTIONS*Math.ceil(SPAN/SPEED)/216000
assert(hours>=18)
console.log('Minimum hours',hours)
const ctx={fillRect(){},save(){},restore(){},translate(){},createLinearGradient(){return {addColorStop(){}}}}
const elements={},get=id=>elements[id]??={style:{},getContext:()=>ctx,showModal(){this.open=true},close(){this.open=false}}
const sandbox={document:{getElementById:get,querySelectorAll:()=>[]},location:{hash:''},requestAnimationFrame(){},localStorage:{},setTimeout(){},setInterval(){},clearInterval(){},clearTimeout(){},onkeydown:null,onkeyup:null,onblur:null,onpagehide:null,assert,Audio:class{pause(){} play(){return Promise.resolve()}},console}
const source=fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0]
vm.runInNewContext(fs.readFileSync('course.js','utf8')+'\n'+source+`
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
 assert(lines[voiceIndex]&&!history.slice(-40).includes(voiceIndex))
 history.push(voiceIndex)
}
assert.deepEqual(JSON.parse(localStorage.easyV2).recent.join(),history.slice(-40).join())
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
