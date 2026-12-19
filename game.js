const diamond=[[50,6],[94,50],[50,94],[6,50]]
const puzzles=[
['Paper Hat',[[18,6],[82,6],[82,94],[18,94]],[[50,94,50,6],[18,6,50,38],[82,6,50,38],[50,50,50,28]],'#ea9077','#687ab9'],
['Dog Face',diamond,[[50,6,50,94],[6,50,23,76],[94,50,77,76],[50,94,50,76]],'#b96755','#f3b18a'],
['Paper Boat',[[10,10],[90,10],[90,90],[10,90]],
 [[10,10,50,50],[90,10,50,50],[10,90,50,50],[90,90,50,50],[50,90,50,50]],'#526ba7','#f3a185']]
const ctx=paper.getContext('2d'), key='foldly-v1'
ctx.scale(12,12)
let data=JSON.parse(localStorage.getItem(key)||'{"level":0,"step":0,"wins":[],"mute":false}')
let busy=false,drag=null,audio
// The old three-step boat used a different crease pattern.
if(!data.pattern11){
 if(data.level===2)data.step=data.step===3?5:0
 data.pattern11=true
}
assist.checked=!!data.assist
assist.onchange=()=>{data.assist=assist.checked;render()}
const grain=document.createElement('canvas')
grain.width=grain.height=128
const ink=grain.getContext('2d')
for(let i=0;i<4200;i++){
 ink.fillStyle=Math.random()<.5?'#ffffff26':'#31264416'
 ink.fillRect(Math.random()*128,Math.random()*128,Math.random()*3+1,1)
}
const texture=ctx.createPattern(grain,'repeat')
texture.setTransform(new DOMMatrix().scale(.105))
function save(){localStorage.setItem(key,JSON.stringify(data))}
// XTYL33, paper4.wav (CC0), https://freesound.org/people/XTYL33/sounds/68223/
// Mono conversion of the high-quality preview, gain +16 dB.
let recording,playing
function prepareAudio(){
 if(data.mute||!window.AudioContext)return
 try{
  audio??=new AudioContext()
  audio.resume().catch(()=>{})
  recording??=fetch('./fold.wav').then(response=>{
   if(!response.ok)throw Error('Missing fold.wav')
   return response.arrayBuffer()
  }).then(bytes=>audio.decodeAudioData(bytes)).catch(()=>{recording=null})
  return recording
 }catch{/* Audio is optional. */}
}
async function rustle(){
 const clip=await prepareAudio()
 if(!clip||data.mute)return
 playing?.stop()
 playing=audio.createBufferSource()
 playing.buffer=clip
 playing.playbackRate.value=0.97+Math.random()*.06
 playing.connect(audio.destination)
 playing.start()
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
   const area=out.reduce((a,[x,y],i)=>{const [u,v]=out[(i+1)%out.length];return a+x*v-y*u},0)
   if(Math.abs(area)<1e-7)continue
   if(sign>0)base.push([out,side])
   else flaps.push([out.map(a=>[a[0]-2*t*dx*dist(a),a[1]-2*t*dy*dist(a)]),t>.5?1-side:side,true])
  }
 }
 return base.concat(t>.5?flaps.reverse():flaps)
}
function dot(x,y,r,color){
 ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle=color;ctx.fill()
}
function offset(step){return [19,-18,10][data.level]*Math.min(1,Math.max(0,step-(data.level===2?4:0)))}
function draw(t=0,pan=0){
 const [name,shape,moves,...colors]=puzzles[data.level],s=data.step,m=moves[s]
 ctx.clearRect(0,0,100,100)
 let layers=[[shape,0]]
 for(let i=0;i<s;i++)layers=cut(layers,moves[i],1)
 if(m)layers=cut(layers,m,t)
 const shift=offset(s+pan)
 const lift=2*Math.sqrt(t*(1-t))
 ctx.save();ctx.translate(0,shift)
 for(let [poly,side,moving] of layers){
  const height=moving&&m?lift:0
  ctx.save();ctx.beginPath();poly.forEach(p=>ctx.lineTo(...p));ctx.closePath()
  ctx.shadowColor='rgba(26,31,58,'+(.17+.22*height)+')'
  ctx.shadowBlur=9+42*height
  ctx.shadowOffsetX=height*18;ctx.shadowOffsetY=5+height*38
  ctx.fillStyle=colors[side];ctx.fill();ctx.shadowColor='transparent'
  const g=ctx.createLinearGradient(18,10,72,86)
  g.addColorStop(0,'#ffffff38')
  g.addColorStop(1,'#21255220')
  ctx.fillStyle=g;ctx.fill()
  ctx.fillStyle=texture;ctx.fill()
  if(height){ctx.fillStyle='rgba(30,31,66,'+(.24*height)+')';ctx.fill()}
  // Preserve narrow highlights and valleys along the folded layer edges.
  ctx.clip()
  ctx.strokeStyle='#3a345433';ctx.lineWidth=.85;ctx.stroke()
  ctx.strokeStyle='#ffffff99';ctx.lineWidth=.4;ctx.stroke()
  ctx.restore()
 }
 if(m&&!busy){
  const [x,y,u,v]=m,dx=u-x,dy=v-y,l=Math.hypot(dx,dy)
  ctx.save();ctx.beginPath()
  layers.forEach(([poly])=>{ctx.moveTo(...poly[0]);poly.slice(1).forEach(p=>ctx.lineTo(...p));ctx.closePath()})
  ctx.clip();ctx.beginPath();ctx.moveTo((x+u)/2-100*dy/l,(y+v)/2+100*dx/l);ctx.lineTo((x+u)/2+100*dy/l,(y+v)/2-100*dx/l)
  ctx.strokeStyle='#29365b';ctx.lineWidth=.5;ctx.setLineDash([2,1.4]);ctx.stroke();ctx.restore()
  ctx.strokeStyle='#fff';ctx.lineWidth=.6;ctx.beginPath();ctx.moveTo(x+t*dx,y+t*dy);ctx.lineTo(u,v);ctx.stroke()
  if(drag?.ready){dot(u,v,6,'#5365a44d');dot(u,v,4.6,'white')}
  dot(u,v,3.5,'#303958');dot(u,v,2.7,'white');dot(u,v,1.9,'#5365a4')
  dot(x+t*dx,y+t*dy,3.4,'white');dot(x+t*dx,y+t*dy,2.6,'#ed795f')
 }
 if(!m&&data.level===1){for(let x of [41,59]){dot(x,63,1.65,'#333043');dot(x-.4,62.5,.45,'white')}dot(50,76,2.4,'#333043')}
 ctx.restore()
}
function showGuide(move){
 route.hidden=!move||!!drag||busy
 if(route.hidden)return
 const [x,y,u,v]=move
 Object.assign(route.style,{left:x+'%',top:(y+offset(data.step))+'%',
  width:Math.hypot(u-x,v-y)+'%',transform:'rotate('+Math.atan2(v-y,u-x)+'rad)'})
}
function celebrate(){
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return
 board.classList.add('complete')
 for(let i=0;i<18;i++){
  const piece=document.createElement('i'),angle=i*Math.PI/9
  piece.style.background=['#5365a4','#e88b78','#dfad5b'][i%3]
  burst.append(piece)
  const radius=board.clientWidth*(.37+.085*(i%2))
  const x=Math.cos(angle)*radius,y=Math.sin(angle)*radius
  const flight=piece.animate([
   {transform:'scale(.1)',opacity:0},
   {transform:'translate('+x*.74+'px,'+(y*.74-12)+'px) rotate(135deg)',opacity:1,offset:.34},
   {transform:'translate('+x+'px,'+(y+15)+'px) rotate(340deg)',opacity:0}
  ],{duration:780+i%4*60,easing:'ease-out'})
  flight.onfinish=()=>piece.remove()
 }
}
function render(){
 const [name,,moves]=puzzles[data.level],done=data.step===moves.length
 showGuide(moves[data.step])
 if(!done){board.classList.remove('complete');burst.replaceChildren()}
 if(done&&!data.wins.includes(data.level))data.wins.push(data.level)
 save();titleText.textContent=name
 count.textContent='LEVEL 0'+(data.level+1)+'  ·  '+(done?'COMPLETE':'FOLD '+(data.step+1)+' OF '+moves.length)
 hint.textContent=done?'You folded a '+name.toLowerCase()+'!':data.assist?'Drag the dot to the ring, or tap Fold.':'Drag the coral dot to the ring.'
 undo.disabled=!data.step;fold.hidden=done||!data.assist;next.hidden=!done
 next.textContent=data.level===2?'Finish':'Next level'
 sound.textContent=data.mute?'♪ ×':'♫'
 levels.replaceChildren(...puzzles.map(([n],i)=>{let b=document.createElement('button');b.textContent='0'+(i+1)+'   '+n+(data.wins.includes(i)?'   ✓':'');b.onclick=()=>{menu.close();start(i)};return b}))
 draw()
}
function start(i){if(busy||drag)return;data.level=i;data.step=0;render()
 board.classList.remove('arrive')
 void board.offsetWidth
 board.classList.add('arrive')}
play.onclick=()=>{prepareAudio();home.hidden=true;game.hidden=false;render()}
sound.onclick=()=>{data.mute=!data.mute;render();if(data.mute)playing?.stop();else rustle()}
next.onclick=()=>{if(data.level===2){game.hidden=true;home.hidden=false;start(0)}else start(data.level+1)}
undo.onclick=()=>{if(!busy&&!drag&&data.step){data.step--;render()}}
reset.onclick=()=>start(data.level)
function settle(from,end){
 busy=true;route.hidden=true;if(end)rustle()
 const begin=performance.now()
 const duration=matchMedia('(prefers-reduced-motion:reduce)').matches?1:end?155+290*(1-from):300
 function frame(now){
  const t=Math.max(0,Math.min(1,(now-begin)/duration))
  const ease=.5-.5*Math.cos(Math.PI*t)
  const progress=end?from+(1-from)*ease:from*(1-t)**3*(1+3*t)
  draw(progress,end*ease)
  if(t<1)requestAnimationFrame(frame)
  else{busy=false;data.step+=end;render();if(end&&data.step===puzzles[data.level][2].length)celebrate()}
 }
 requestAnimationFrame(frame)
}
fold.onclick=()=>{if(!busy&&!drag)settle(0,1)}
paper.onpointerdown=e=>{
 let m=puzzles[data.level][2][data.step]
 if(!m||busy||drag)return
 let [x,y,u,v]=m,k=100/paper.offsetWidth,shift=offset(data.step)
 if(Math.hypot(e.offsetX*k-x,e.offsetY*k-y-shift)>10)return
 route.hidden=true
 paper.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,dx:u-x,dy:v-y,k,t:0,ready:false}
}
paper.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return
 let {x,y,dx,dy,k}=drag
 const px=(e.clientX-x)*k,py=(e.clientY-y)*k
 const length=Math.hypot(dx,dy)
 const along=(px*dx+py*dy)/(length*length)
 const cross=Math.abs(px*dy-py*dx)/length
 // Allow a small overshoot. A wider exit threshold prevents flicker near the ring.
 const radius=Math.min(length*.38,Math.max(7,32*k))
 const band=drag.ready?1.18:1
 drag.ready=along>=1-Math.max(.25,radius/length)*band&&along<=1+radius*band/length&&cross<=radius*band
 const raw=Math.max(0,Math.min(1,along))
 const pull=Math.max(0,1-Math.hypot(px-dx,py-dy)/(radius*1.6))
 drag.t=raw+(1-raw)*pull*pull*(3-2*pull)
 if(!drag.queued){
  const current=drag
  current.queued=true
  requestAnimationFrame(()=>{current.queued=false;if(drag===current)draw(current.t)})
 }
}
paper.onpointerup=paper.onpointercancel=paper.onlostpointercapture=e=>{
 if(drag?.id!==e.pointerId)return
 if(e.type==='pointerup')paper.onpointermove(e)
 const {t,ready}=drag
 drag=null
 settle(t,+(e.type==='pointerup'&&ready))
}
menu.onclick=e=>{if(e.clientX>menu.offsetWidth)menu.close()}
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js')
