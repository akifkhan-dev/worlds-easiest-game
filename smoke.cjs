const vm=require('node:vm'),assert=require('node:assert')
const source=require('fs').readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0]
const ctx={fillRect(){},createLinearGradient(){return {addColorStop(){}}}}
const el={style:{},getContext:()=>ctx,showModal(){this.open=true},close(){this.open=false}}
vm.runInNewContext(source+`
const routes=[
[70],[48,110],[31,75,119],[27,91,191,255],[39,79,120],[49,103],[142,284],[30,84,128],[25,68,113,172,220,265,304,348,395],[34,205],[27,77,122],[32,92,175,237]]
for(let i=0;i<12;i++){
start(i);started=true
for(let h=0;h<700&&!dead&&!finish;h++){
let back=i===5&&p.x>=140||i===3&&turn||i===11&&turn||i===8&&key===true;
let wait=i===9&&h>=85&&h<180||i===6&&(h<110||h>=176&&h<284)
held={left:back&&!wait,right:!back&&!wait,jump:i!==4}
if(routes[i].includes(h))buffer=7
step();if(h%30===0)draw(h)
}
console.log(i,finish,t,p.x,p.y,last?.reason)
assert(finish,"Room "+(i+1)+" failed")
}
`,{console,document:{getElementById:()=>el,querySelectorAll:()=>[]},location:{hash:''},requestAnimationFrame(){},localStorage:{},setTimeout(){},clearTimeout(){},onkeydown:null,onkeyup:null,onblur:null,onpagehide:null,assert})
