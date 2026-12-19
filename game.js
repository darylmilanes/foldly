const diamond=[[50,6],[94,50],[50,94],[6,50]]
const puzzles=[
['Paper Hat',[[18,6],[82,6],[82,94],[18,94]],[[50,94,50,6],[18,6,50,38],[82,6,50,38],[50,50,50,28]],'#ea9077','#687ab9'],
['Dog Face',diamond,[[50,6,50,94],[6,50,23,76],[94,50,77,76],[50,94,50,76]],'#b96755','#f3b18a'],
['Paper Boat',diamond,[[6,50,28,50],[94,50,72,50],[50,94,50,22]],'#728ac3','#f7b39b']]
const ctx=paper.getContext('2d'), key='foldly-v1'
ctx.scale(12,12)
let data=JSON.parse(localStorage.getItem(key)||'{"level":0,"step":0,"wins":[],"mute":false}')
let busy=false,drag=null,audio
function save(){localStorage.setItem(key,JSON.stringify(data))}
function tone(){
 if(data.mute)return
 audio??=new AudioContext()
 audio.resume()
 let o=audio.createOscillator(),g=audio.createGain()
 o.frequency.value=440*2**(data.step/12)
 g.gain.value=.07;g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.32)
 o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+.33)
}
function cut(layers,[x,y,u,v],t){
 const dx=u-x,dy=v-y,d=dx*dx+dy*dy
 const dist=([a,b])=>((a-x)*dx+(b-y)*dy)/d-.5
 let base=[],flaps=[]
 for(let [poly,side] of layers){
  for(let sign of [1,-1]){
   let out=[]
   poly.forEach((a,i)=>{
    let b=poly[(i+1)%poly.length],p=sign*dist(a),q=sign*dist(b)
    if(p>=0)out.push(a)
    if(p*q<0)out.push(a.map((z,j)=>z+(b[j]-z)*p/(p-q)))
   })
   if(out.length<3)continue
   if(sign>0)base.push([out,side])
   else flaps.push([out.map(a=>[a[0]-2*t*dx*dist(a),a[1]-2*t*dy*dist(a)]),t>.5?1-side:side,true])
  }
 }
 return base.concat(t>.5?flaps.reverse():flaps)
}
function dot(x,y,r,color){
 ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle=color;ctx.fill()
}
function draw(t=0){
 const [name,shape,moves,...colors]=puzzles[data.level],s=data.step,m=moves[s]
 ctx.clearRect(0,0,100,100)
 let layers=[[shape,0]]
 for(let i=0;i<s;i++)layers=cut(layers,moves[i],1)
 if(m)layers=cut(layers,m,t)
 let shift=data.level===0?19*Math.min(1,s+t):data.level===1?-18*Math.min(1,s+t):14*Math.max(0,s+t-2)
 ctx.save();ctx.translate(0,shift)
 for(let [poly,side,moving] of layers){
  ctx.save();ctx.beginPath();poly.forEach(p=>ctx.lineTo(...p));ctx.closePath()
  let g=ctx.createLinearGradient(15,10,70,90)
  g.addColorStop(0,colors[side]);g.addColorStop(1,colors[side])
  ctx.shadowColor='#22274438';ctx.shadowBlur=13+(moving?50*Math.sin(t*Math.PI):0);ctx.shadowOffsetY=7
  ctx.fillStyle=g;ctx.fill();ctx.shadowColor='transparent'
  ctx.strokeStyle='#ffffff70';ctx.lineWidth=.24;ctx.stroke()
  if(moving){ctx.fillStyle='rgba(30,31,66,'+(.19*Math.sin(Math.PI*t))+')';ctx.fill()}
  ctx.restore()
 }
 if(m&&!busy){
  const [x,y,u,v]=m,dx=u-x,dy=v-y,l=Math.hypot(dx,dy)
  ctx.save();ctx.beginPath()
  layers.forEach(([poly])=>{ctx.moveTo(...poly[0]);poly.slice(1).forEach(p=>ctx.lineTo(...p));ctx.closePath()})
  ctx.clip();ctx.beginPath();ctx.moveTo((x+u)/2-100*dy/l,(y+v)/2+100*dx/l);ctx.lineTo((x+u)/2+100*dy/l,(y+v)/2-100*dx/l)
  ctx.strokeStyle='#29365b';ctx.lineWidth=.5;ctx.setLineDash([2,1.4]);ctx.stroke();ctx.restore()
  ctx.strokeStyle='#fff';ctx.lineWidth=.6;ctx.beginPath();ctx.moveTo(x+t*dx,y+t*dy);ctx.lineTo(u,v);ctx.stroke()
  dot(u,v,3.5,'#303958');dot(u,v,2.7,'white');dot(u,v,1.9,'#5365a4')
  dot(x+t*dx,y+t*dy,3.4,'white');dot(x+t*dx,y+t*dy,2.6,'#ed795f')
 }
 if(!m&&data.level===2){ctx.beginPath();ctx.moveTo(8,43);ctx.lineTo(92,43);ctx.lineTo(77,58);ctx.lineTo(23,58);ctx.closePath();ctx.fillStyle="#425587";ctx.fill();ctx.beginPath();ctx.moveTo(50,6);ctx.lineTo(50,43);ctx.lineTo(13,43);ctx.fillStyle="#e88b78";ctx.fill()}
 if(!m&&data.level===1){for(let x of [41,59]){dot(x,63,1.65,'#333043');dot(x-.4,62.5,.45,'white')}dot(50,76,2.4,'#333043')}
 ctx.restore()
}
function render(){
 const [name,,moves]=puzzles[data.level],done=data.step===moves.length
 if(done&&!data.wins.includes(data.level))data.wins.push(data.level)
 save();titleText.textContent=name
 count.textContent='LEVEL 0'+(data.level+1)+'  ·  '+(done?'COMPLETE':'FOLD '+(data.step+1)+' OF '+moves.length)
 hint.textContent=done?'You folded a '+name.toLowerCase()+'!':'Drag the coral dot to the ring, or tap Fold.'
 undo.disabled=!data.step;fold.hidden=done;next.hidden=!done
 next.textContent=data.level===2?'Finish':'Next level'
 sound.textContent=data.mute?'♪ ×':'♫'
 levels.replaceChildren(...puzzles.map(([n],i)=>{let b=document.createElement('button');b.textContent='0'+(i+1)+'   '+n+(data.wins.includes(i)?'   ✓':'');b.onclick=()=>{menu.close();start(i)};return b}))
 draw()
}
function start(i){if(busy)return;data.level=i;data.step=0;render()}
play.onclick=()=>{home.hidden=true;game.hidden=false;render()}
sound.onclick=()=>{data.mute=!data.mute;render();tone()}
next.onclick=()=>{if(data.level===2){game.hidden=true;home.hidden=false;start(0)}else start(data.level+1)}
undo.onclick=()=>{if(!busy&&data.step){data.step--;render()}}
reset.onclick=()=>start(data.level)
function settle(from,end){
 busy=true;if(end)tone()
 let begin=performance.now()
 function frame(now){
  let t=Math.min(1,(now-begin)/(matchMedia('(prefers-reduced-motion:reduce)').matches?1:360))
  draw(from+(end-from)*(.5-.5*Math.cos(Math.PI*t)))
  if(t<1)requestAnimationFrame(frame)
  else{busy=false;data.step+=end;render()}
 }
 requestAnimationFrame(frame)
}
fold.onclick=()=>{if(!busy&&!drag)settle(0,1)}
paper.onpointerdown=e=>{
 let m=puzzles[data.level][2][data.step]
 if(!m||busy||drag)return
 let [x,y,u,v]=m,k=100/paper.offsetWidth,shift=data.step?[19,-18,0][data.level]:0
 if(Math.hypot(e.offsetX*k-x,e.offsetY*k-y-shift)>10)return
 paper.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,dx:u-x,dy:v-y,k,t:0}
}
paper.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return
 let {x,y,dx,dy,k}=drag
 drag.t=Math.max(0,Math.min(1,k*((e.clientX-x)*dx+(e.clientY-y)*dy)/(dx*dx+dy*dy)))
 draw(drag.t)
}
paper.onpointerup=paper.onpointercancel=e=>{
 if(drag?.id!==e.pointerId)return
 let t=drag.t;drag=null;settle(t,+(e.type==='pointerup'&&t>.68))
}
menu.onclick=e=>{if(e.clientX>menu.offsetWidth)menu.close()}
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js')
