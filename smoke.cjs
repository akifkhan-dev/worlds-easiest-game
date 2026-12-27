const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const {course,shape,collision,ROOMS,SPAN,SPEED,SECTIONS}=require('./course')
const hours=ROOMS*SECTIONS*Math.ceil(SPAN/SPEED)/216000
assert(hours>=18)
console.log('Minimum hours',hours)
const ctx={fillRect(){},save(){},restore(){},translate(){},createLinearGradient(){return {addColorStop(){}}}}
const elements={},get=id=>elements[id]??={style:{},getContext:()=>ctx,showModal(){this.open=true},close(){this.open=false}}
const sandbox={document:{getElementById:get,querySelectorAll:()=>[]},location:{hash:''},requestAnimationFrame(){},localStorage:{},setTimeout(){},clearTimeout(){},onkeydown:null,onkeyup:null,onblur:null,onpagehide:null,assert,Audio:class{pause(){} play(){return Promise.resolve()}},console}
const source=fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0]
vm.runInNewContext(fs.readFileSync('course.js','utf8')+'\n'+source+`
assert(choosing);enterGame();draw(0);assert(!box.open)
held.right=started=true;for(let j=0;j<140&&!dead;j++)step()
assert(dead);assert.equal(attempt,1)
while(dead)step()
assert.equal(traps[0].kind,1);held.right=started=true;step();step();assert(shape(traps[0],t).x<traps[0].x)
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
 let first=new Set()
 for(let retry=0;retry<10;retry++){
  let list=course(room,part,retry,d)
  assert.equal(new Set(list.map(a=>a.kind)).size,10)
  first.add(list[0].kind)
  for(let a of list)counts.add(a.kind)
 }
 assert.equal(first.size,10)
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
for(let d=0;d<3;d++)for(let n=0;n<60;n++)for(let a of course(n,1,n,d)){
 let ok=false
 for(let w=0;w<130&&!ok;w+=5){
  a.trigger=w
  for(let jump of [29,15,36,24,21,33,10,7,3,-1])if(pass(a,w,jump)){ok=true;break}
 }
 assert(ok,'No crossing for '+JSON.stringify(a))
}
console.log('All sampled crossings passed')
