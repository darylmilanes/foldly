const diamond=[[50,6],[94,50],[50,94],[6,50]]
const puzzles=[
['Paper Hat',[[18,6],[82,6],[82,94],[18,94]],[[50,94,50,6],[18,6,50,38],[82,6,50,38],[50,50,50,28]],'#ea9077','#687ab9'],
['Dog Face',diamond,[[50,6,50,94],[6,50,23,76],[94,50,77,76],[50,94,50,76]],'#b96755','#f3b18a'],
['Paper Boat',[[10,10],[90,10],[90,90],[10,90]],
 [[10,10,50,50],[90,10,50,50],[10,90,50,50],[90,90,50,50],[50,90,50,50]],'#526ba7','#f3a185']]
const square=[[10,10],[90,10],[90,90],[10,90]]
const roof=[[10,10,50,50],[90,10,50,50]]
const ears=[[50,6,50,94],[50,94,50,56],[6,50,32,32],[94,50,68,32]]
const narrow=[[30,8],[70,8],[70,92],[30,92]]
const point=[[30,8,50,28],[70,8,50,28]]
const gem=[[50,6,50,42],[6,50,28,50],[94,50,72,50]]
puzzles.push(
 ['Envelope',diamond,[[6,50,50,50],[94,50,50,50],[50,94,50,50],[50,6,50,50]],'#8195c2','#f4c29e'],
 ['Little House',square,[...roof,[10,70,30,70],[90,70,70,70],[50,90,50,72]],'#e48b73','#f5c891'],
 ['Tulip',diamond,[[50,94,50,6],[6,50,26,13],[94,50,74,13],[50,6,50,15]],'#df6481','#ffb1a4'],
 ['Cat Face',diamond,[...ears,[50,75,50,65]],'#ca8051','#ffd396'],
 ['Pencil',narrow,[...point,[30,60,50,60],[70,60,50,60],[50,92,50,76]],'#465886','#f1be56'],
 ['Crown',square,[[50,90,50,10],[10,10,50,50],[90,10,50,50],[10,50,22,27],[90,50,78,27],[50,50,50,35]],'#ecac41','#ffe18c'],
 ['Penguin',diamond,[[50,6,50,36],[6,50,45,50],[94,50,55,50],[50,94,50,60],[50,21,50,42]],'#eee4d2','#455575'],
 ['Heart',diamond,[[50,6,50,50],[50,94,50,28],[6,50,39,17],[94,50,61,17],[39,17,39,29],[28,28,36,36],[72,28,64,36]],'#ee8090','#bd415f'],
 ['Owl',square,[[10,50,46,50],[90,50,54,50],[28,90,48,70],[72,90,52,70],[50,90,50,70],[50,10,50,50],[50,30,50,44]],'#bd815c','#f2bc85'],
 ['Sapphire',diamond,[...gem,[28,28,40,40],[72,28,60,40],[50,24,50,49],[50,94,50,80]],'#4569ae','#86c9df'],
 ['Rocket',narrow,[...point,[30,92,50,72],[70,92,50,72],[30,50,50,50],[70,50,50,50],[50,92,50,62],[50,8,50,16]],'#7185b6','#e5866f'],
 ['Bear Cub',diamond,[...ears,[32,32,32,49],[50,75,50,66],[50,70.5,50,65]],'#a76b51','#eec399']
)
expandFigures(puzzles,diamond,square)
// Keep the original IDs stable for saved puzzles and daily progress.
puzzles.push(
 ['Fortune Tile',diamond,[[6,50,50,50],[94,50,50,50],[50,6,50,50],[50,94,50,50],
  [28,28,50,50],[72,28,50,50],[28,72,50,50],[72,72,50,50]],'#5878ad','#f2bb6c'],
 ['Royal Crest',square,[[10,90,50,50],[90,90,50,50],[10,10,36,36],[90,10,64,36],
  [10,42,36,42],[90,42,64,42],[50,10,50,50],[50,90,50,68],[50,30,50,50]],'#785694','#efad87']
)
addSeries(puzzles,square,diamond)
const order=[...Array.from({length:15},(_,i)=>i),30,...Array.from({length:15},(_,i)=>i+15),31,...Array.from({length:32},(_,i)=>32+i)]
const ctx=paper.getContext('2d'), key='foldly-v1'
ctx.scale(12,12)
let data=JSON.parse(localStorage.getItem(key)||'{"level":0,"step":0,"wins":[],"mute":false}')
let busy=false,drag=null
// The old three-step boat used a different crease pattern.
if(!data.pattern11){
 if(data.level===2)data.step=data.step===3?5:0
 data.pattern11=true
}
const grain=document.createElement('canvas')
grain.width=grain.height=128
const ink=grain.getContext('2d')
for(let i=0;i<4200;i++){
 ink.fillStyle=Math.random()<.5?'#ffffff26':'#31264416'
 ink.fillRect(Math.random()*128,Math.random()*128,Math.random()*3+1,1)
}
const texture=ctx.createPattern(grain,'repeat')
texture.setTransform(new DOMMatrix().scale(.105))
const tiers=['Beginner','Moderate','Difficult']
const palettes=[null,['#465793','#93b7ea'],['#b94660','#ffaea0'],['#28786e','#99d5ad'],['#ab6928','#ffda82'],['#785598','#d9afe5']]
const themes=['#f8f5f0','#e5effb','#e3f1e7','#fae6e5']
const prefs=data.style??={color:0,pattern:0,texture:0,theme:0}
// The daily index uses calendar dates on the device, including across DST.
function dayNumber(date=new Date()){
 return Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000)
}
const dailyIndex=day=>((day*7)%30+30)%30
const legendary=(i=data.level)=>order.indexOf(i)%16===15
const tier=i=>legendary(i)?'Legendary':tiers[Math.floor(order.indexOf(i)%16/5)]
const guided=()=>data.mode==='library'
const visibleGuide=()=>tier(data.level)==='Beginner'
const difficult=()=>legendary()||tier(data.level)==='Difficult'
// Preserve earlier wins but never allow a gap in campaign progression.
function frontier(){
 const missing=order.findIndex(id=>!data.wins.includes(id))
 return missing<0?order.length:missing
}
const unlocked=i=>order.includes(i)&&order.indexOf(i)<=frontier()
const number=i=>String(order.indexOf(i)+1).padStart(2,'0')
data.sessions??={};data.days??=[];data.album??={}
if(!data.mode){data.mode='library';data.legacy=data.level}
if(!['library','daily'].includes(data.mode))Object.assign(data,{mode:'library',level:0,step:0},data.sessions.library||{})
data.history??=[]
function storeRun(){
 const {level,mode,step,day,history,solved,submitted}=data
 data.sessions[mode]={level,mode,step,day,history,solved,submitted}
 save()
}
function begin(i,mode,reset=false){
 if(busy||drag||(mode==='library'&&!unlocked(i)))return
 storeRun()
 const old=data.sessions[mode]
 const resume=!reset&&old?.level===i&&(old.step<puzzles[i][2].length||legendary(i)&&!old.solved)&&(mode!=='daily'||old.day===dayNumber())
 Object.assign(data,{mode,level:i,step:0,day:dayNumber(),history:[],solved:false,submitted:false},resume?old:{})
 if(data.history.length!==data.step)data.history=puzzles[i][2].slice(0,data.step)
 prepareAudio();gallery.hidden=home.hidden=desk.hidden=true;game.hidden=false
 board.classList.remove('complete','arrive')
 void board.offsetWidth
 board.classList.add('arrive')
 goal.hidden=visibleGuide()
 if(!goal.hidden)preview(goal,i)
 render()
}
function streak(today=dayNumber()){
 let best=0,run=0,last
 for(const day of data.days){
  run=day===last+1?run+1:1
  best=Math.max(best,run);last=day
 }
 return {best,now:last===today||last===today-1?run:0}
}
function finish(){
 const i=data.level
 data.album[i]={...prefs}
 if(guided()&&!data.wins.includes(i))data.wins.push(i)
 if(!guided()&&data.day===dayNumber()&&!data.days.includes(data.day)){
  data.days.push(data.day);data.days.sort((a,b)=>a-b)
 }
}
function tile(kind){
 const c=document.createElement('canvas'),g=c.getContext('2d')
 c.width=c.height=48
 g.strokeStyle=g.fillStyle='#ffffff69';g.lineWidth=3
 if(kind===1){g.beginPath();g.arc(24,24,5,0,7);g.fill()}
 if(kind===2){g.moveTo(0,48);g.lineTo(48,0);g.stroke()}
 if(kind===3){for(let x of [0,48]){g.beginPath();g.arc(x,24,24,Math.PI,2*Math.PI);g.stroke()}}
 if(kind===4){g.fillStyle='#462b4215';for(let j=0;j<48;j+=6){g.fillRect(j,0,2,48);g.fillRect(0,j,48,2)}}
 const result=ctx.createPattern(c,'repeat')
 result.setTransform(new DOMMatrix().scale(.105))
 return result
}
const prints=[null,tile(1),tile(2),tile(3)],surfaces=[texture,null,tile(4)]
function preview(canvas,i,style=prefs){
 const brush=canvas.getContext('2d')
 brush.setTransform(canvas.width/100,0,0,canvas.height/100,0,0)
 draw(0,0,brush,i,puzzles[i][2].length,style)
}
function refreshDaily(){
 const day=dayNumber(),i=dailyIndex(day)
 dailyCard.dataset.day=day
 preview(dailyPic,i)
 dailyName.textContent=puzzles[i][0]
 const n=streak().now
 streakLine.textContent=(data.days.includes(day)?'Play again ✓':tier(i))+' · '+n+' day streak'
}
dailyCard.onclick=()=>{
 if(+dailyCard.dataset.day!==dayNumber()){refreshDaily();return}
 begin(dailyIndex(dayNumber()),'daily')
}
setInterval(()=>{if(!home.hidden&&+dailyCard.dataset.day!==dayNumber())refreshDaily()},30000)
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!home.hidden)refreshDaily()})
function selectTab(free){
 tabs.classList.toggle('free',free)
 freeMode.setAttribute('aria-pressed',free)
 leave.setAttribute('aria-pressed',!free)
}
function showGallery(){
 if(busy||drag)return
 selectTab(false);storeRun();menu.close();home.hidden=game.hidden=desk.hidden=true;gallery.hidden=false
 levels.replaceChildren()
 progress.textContent=frontier()===order.length?'All 64 complete · Pick a figure to fold again.':frontier()+' of '+order.length+' complete · Finish each figure to unlock the next.'
 order.forEach((i,index)=>{
  const [name]=puzzles[i]
  if(index%16%5===0){
   const heading=document.createElement('h3')
   heading.textContent=('Series '+(1+Math.floor(index/16)))+' · '+tier(i)
   levels.append(heading)
  }
  const button=document.createElement('button'),pic=document.createElement('canvas'),state=document.createElement('em')
  const run=data.sessions.library
  const current=run?.level===i&&(run.step<puzzles[i][2].length||legendary(i)&&!run.solved)
  button.disabled=!unlocked(i)
  if(current)button.className='current'
  if(legendary(i))button.classList.add('legendary')
  state.textContent=number(i)+' · '+(button.disabled?'Locked':current&&run.step?'Resume':data.wins.includes(i)?'Done ✓':'Play')
  pic.width=pic.height=216;preview(pic,i)
  const label=document.createElement('span');label.textContent=name;button.append(state,pic,label)
  button.onclick=()=>begin(i,'library')
  levels.append(button)
 })
}
play.onclick=showGallery
document.querySelectorAll('.burger').forEach(b=>b.onclick=()=>{
 if(busy||drag)return
 menu.showModal()
})
goHome.onclick=()=>{
 storeRun();menu.close();desk.hidden=gallery.hidden=game.hidden=true;home.hidden=false;refreshDaily()
}
goFree.onclick=()=>{menu.close();if(desk.hidden)freeMode.click()}
goStudio.onclick=()=>{goFree.click();archive.click()}
function setTheme(){
 const color=themes[prefs.theme]
 document.body.style.backgroundColor=color
 document.body.style.setProperty('--theme',color)
 document.querySelector('meta[name=theme-color]').content=color
}
setTheme()
for(const [key,label,options] of [
 ['color','Paper color',['Original','Sky','Rose','Jade','Honey','Lilac']],
 ['pattern','Pattern',['Plain','Dots','Stripes','Waves']],
 ['texture','Texture',['Grain','Smooth','Linen']],
 ['theme','Background',['Ivory','Mist','Sage','Blush']]
]){
 const h=document.createElement('h3');h.textContent=label;choices.append(h)
 options.forEach((name,index)=>{
  const button=document.createElement('button')
  button.textContent=name
  const pair=key==='color'?palettes[index]:null
  if(pair||key==='theme'){
   const chip=document.createElement('i')
   chip.style.background=pair?'linear-gradient(135deg,'+pair[0]+' 50%,'+pair[1]+' 50%)':themes[index]
   button.prepend(chip)
  }
  button.setAttribute('aria-pressed',prefs[key]===index)
  button.dataset.key=key
  button.onclick=()=>{
   prefs[key]=index
   choices.querySelectorAll('[data-key='+key+']').forEach(b=>b.setAttribute('aria-pressed',b===button))
   setTheme();save();preview(sample,data.level)
   if(!game.hidden){render();if(!goal.hidden)preview(goal,data.level)}
   else if(!desk.hidden)document.dispatchEvent(new Event('paperstyle'))
   else {refreshDaily();levels.querySelectorAll('canvas').forEach((canvas,i)=>preview(canvas,order[i]))}
  }
  choices.append(button)
 })
}
document.querySelectorAll('.styleBtn').forEach(b=>b.onclick=()=>{
 if(busy||drag)return
 menu.close();preview(sample,data.level);stylePanel.showModal()
})
function save(){localStorage.setItem(key,JSON.stringify(data))}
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
function dot(x,y,r,color,ctx=paper.getContext("2d")){
 ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle=color;ctx.fill()
}
function offset(step,level=data.level){return ([19,-18,10,0,0,18,-8,0,18][level]||0)*Math.min(1,Math.max(0,step-(level===2?4:0)))}
function draw(t=0,pan=0,ctx=paper.getContext("2d"),level=data.level,s=data.step,style=prefs,trial=null,tint=null){
 const [name,shape,moves,...colors]=puzzles[level],m=trial||moves[s]
 const live=ctx.canvas===paper
 ctx.clearRect(0,0,100,100)
 let layers=[[shape,0]]
 for(let i=0;i<s;i++)layers=cut(layers,live?data.history[i]||moves[i]:moves[i],1)
 if(m&&(!live||!legendary()||t>0))layers=cut(layers,m,t)
 const shift=offset(s+pan,level)
 if(ctx.canvas!==paper){
  const points=layers.flatMap(l=>l[0])
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1])
  const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys)
  const zoom=Math.min(1.65,81/Math.max(right-left,bottom-top))
  ctx.translate(50,50);ctx.scale(zoom,zoom);ctx.translate(-(left+right)/2,-(top+bottom)/2-shift)
 }
 const lift=2*Math.sqrt(t*(1-t))
 ctx.save();ctx.translate(0,shift)
 for(let [poly,side,moving] of layers){
  const height=moving&&m?lift:0
  ctx.save();ctx.beginPath();poly.forEach(p=>ctx.lineTo(...p));ctx.closePath()
  ctx.shadowColor='rgba(26,31,58,'+(.17+.22*height)+')'
  ctx.shadowBlur=9+42*height
  ctx.shadowOffsetX=height*18;ctx.shadowOffsetY=5+height*38
  ctx.fillStyle=(palettes[style.color]||colors)[side];ctx.fill();ctx.shadowColor='transparent'
  const g=ctx.createLinearGradient(18,10,72,86)
  g.addColorStop(0,'#ffffff38')
  g.addColorStop(1,'#21255220')
  ctx.fillStyle=g;ctx.fill()
  for(const finish of [surfaces[style.texture],prints[style.pattern]]){
   if(finish){ctx.fillStyle=finish;ctx.fill()}
  }
  if(height){ctx.fillStyle='rgba(30,31,66,'+(.24*height)+')';ctx.fill()}
  if(tint&&(!m||moving)){ctx.fillStyle=tint;ctx.fill()}
  // Preserve narrow highlights and valleys along the folded layer edges.
  ctx.clip()
  ctx.strokeStyle=live?'#152849d9':'#3a345466';ctx.lineWidth=live?1.55:.85;ctx.stroke()
  ctx.strokeStyle='#fff';ctx.lineWidth=live?.62:.4;ctx.stroke()
  ctx.restore()
 }
 // Paint the actual crease above the print, clipped to each panel.
 // Separate paths avoid winding cancellation between overlapping layers.
 if(live&&m&&!busy&&t===0&&legendary()){
  // All creases have equal emphasis, with no upcoming-fold highlight.
  ctx.save();ctx.beginPath()
  for(const [poly] of layers){
   const points=poly.slice()
   if(points.reduce((sum,[x,y],i)=>{const [u,v]=poly[(i+1)%poly.length];return sum+x*v-y*u},0)<0)points.reverse()
   ctx.moveTo(...points[0]);points.slice(1).forEach(p=>ctx.lineTo(...p));ctx.closePath()
  }
  ctx.clip();ctx.beginPath()
  for(const [x,y,u,v] of moves){
   const len=Math.hypot(u-x,v-y),dx=(u-x)*150/len,dy=(v-y)*150/len
   ctx.moveTo((x+u)/2-dy,(y+v)/2+dx);ctx.lineTo((x+u)/2+dy,(y+v)/2-dx)
  }
  ctx.strokeStyle='#fff';ctx.lineWidth=1.12;ctx.stroke()
  ctx.strokeStyle='#223455';ctx.lineWidth=.54;ctx.stroke();ctx.restore()
 }
 if(live&&m&&!busy&&t===0&&!visibleGuide()&&!legendary()){
  const [x,y,u,v]=m,dx=u-x,dy=v-y,l=Math.hypot(dx,dy)
  const midX=(x+u)/2,midY=(y+v)/2
  for(const [poly,,moving] of layers){
   if(!moving)continue
   ctx.save();ctx.beginPath();poly.forEach(p=>ctx.lineTo(...p));ctx.closePath();ctx.clip()
   ctx.beginPath();ctx.moveTo(midX-150*dy/l,midY+150*dx/l)
   ctx.lineTo(midX+150*dy/l,midY-150*dx/l)
   ctx.strokeStyle='#fff';ctx.lineWidth=2.15;ctx.stroke()
   ctx.strokeStyle='#172943';ctx.lineWidth=1.14;ctx.stroke()
   ctx.restore()
  }
 }
 if(m&&!busy&&visibleGuide()){
  const [x,y,u,v]=m,dx=u-x,dy=v-y,l=Math.hypot(dx,dy)
  ctx.save();ctx.beginPath()
  if(visibleGuide())layers.forEach(([poly])=>{ctx.moveTo(...poly[0]);poly.slice(1).forEach(p=>ctx.lineTo(...p));ctx.closePath()})
  ctx.clip();ctx.beginPath();ctx.moveTo((x+u)/2-100*dy/l,(y+v)/2+100*dx/l);ctx.lineTo((x+u)/2+100*dy/l,(y+v)/2-100*dx/l)
  ctx.setLineDash([2.6,1.5]);ctx.strokeStyle='#fff';ctx.lineWidth=1.25;ctx.stroke()
  ctx.strokeStyle='#162544';ctx.lineWidth=.62;ctx.stroke();ctx.restore()
  if(visibleGuide()){ctx.strokeStyle='#fff';ctx.lineWidth=.6;ctx.beginPath();ctx.moveTo(x+t*dx,y+t*dy);ctx.lineTo(u,v);ctx.stroke()}
  if(drag?.ready){dot(u,v,6,'#5365a44d');dot(u,v,4.6,'white')}
  dot(u,v,3.5,'#303958');dot(u,v,2.7,'white');dot(u,v,1.9,'#5365a4')
  dot(x+t*dx,y+t*dy,3.4,'white');dot(x+t*dx,y+t*dy,2.6,'#ed795f')
 }
 if(!m&&(!live||!failed())){
  markings(level,ctx,dot)
  extraDetails(level,ctx,dot)
  if(level===13){dot(50,36,7,'#f7eee1',ctx);dot(50,36,5,'#3a4c80',ctx)}
  const face={1:[41,63,50,76],6:[42,57,50,64],9:[43,37,50,44],11:[39,41,50,52],14:[42,56,50,62]}[level]
  if(face){
   const [left,y,nx,ny]=face
   for(const x of [left,100-left]){
    if(level===11||level===9)dot(x,y,level===11?8:4,'#fff5de',ctx)
    dot(x,y,level===11?4:1.9,'#333043',ctx);dot(x-.5,y-.5,.6,'white',ctx)
   }
   dot(nx,ny,2.4,level===9||level===11?'#ed9844':'#333043',ctx)
  }
 }
 ctx.restore()
}
function showGuide(move){
 route.hidden=!visibleGuide()||!move||!!drag||busy
 if(route.hidden)return
 const [x,y,u,v]=move
 Object.assign(route.style,{left:x+'%',top:(y+offset(data.step))+'%',
  width:Math.hypot(u-x,v-y)+'%',transform:'rotate('+Math.atan2(v-y,u-x)+'rad)'})
}
function celebrate(stage=board,particles=burst){
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return
 stage.classList.add('complete')
 for(let i=0;i<18;i++){
  const piece=document.createElement('i'),angle=i*Math.PI/9
  piece.style.background=['#5365a4','#e88b78','#dfad5b'][i%3]
  particles.append(piece)
  const radius=stage.clientWidth*(.37+.085*(i%2))
  const x=Math.cos(angle)*radius,y=Math.sin(angle)*radius
  const flight=piece.animate([
   {transform:'scale(.1)',opacity:0},
   {transform:'translate('+x*.74+'px,'+(y*.74-12)+'px) rotate(135deg)',opacity:1,offset:.34},
   {transform:'translate('+x+'px,'+(y+15)+'px) rotate(340deg)',opacity:0}
  ],{duration:780+i%4*60,easing:'ease-out'})
  flight.onfinish=()=>piece.remove()
 }
}
const red='rgba(238,43,62,.78)',green='rgba(25,174,99,.78)'
const movesFor=()=>puzzles[data.level][2]
const currentLayers=()=>data.history.reduce((ls,m)=>cut(ls,m,1),[[puzzles[data.level][1],0]])
const failed=()=>difficult()&&(!legendary()||data.submitted)&&data.step===movesFor().length&&!data.solved
function render(){
 const moves=movesFor(),full=data.step===moves.length,done=full&&(!legendary()||data.submitted),wrong=failed()
 submitFold.hidden=!legendary()||done
 submitFold.disabled=!full
 showGuide(moves[data.step])
 if(!done||wrong){board.classList.remove('complete');burst.replaceChildren()}
 save();titleText.textContent=puzzles[data.level][0]
 count.textContent=(guided()?number(data.level):'DAILY')+' · '+tier(data.level).toUpperCase()+' · '+(done?(wrong?'TRY AGAIN':'COMPLETE'):full?'READY':'FOLD '+(data.step+1)+' OF '+moves.length)
 hint.className=wrong?'bad':done?'good':''
 hint.textContent=wrong?'Not quite. Undo a fold or try again.':done?(guided()?'Beautiful fold!':data.day===dayNumber()?'Daily complete · '+streak().now+' day streak':'A new daily puzzle is ready.'):
  legendary()?(full?'Ready? Tap Submit to check your folds.':'Choose the fold order. Submit when finished.'):visibleGuide()?'Drag the coral dot to the ring.':difficult()?'Make all the folds, then check your result.':'Try a fold. Red means try another side.'
 undo.disabled=!data.step
 printFigure.hidden=!done||wrong;next.hidden=!done||wrong
 next.textContent=!guided()?'Home':data.level===puzzles.length-1?'Finish':'Next'
 paper.setAttribute('aria-label',hint.textContent)
 draw(0,0,ctx,data.level,data.step,prefs,null,done&&difficult()?(wrong?red:green):null)
}
next.onclick=()=>{if(!guided())goHome.click();else if(data.level===puzzles.length-1)showGallery();else begin(order[order.indexOf(data.level)+1],'library')}
undo.onclick=()=>{
 if(busy||drag||!data.step)return
 data.step--;data.history.pop();data.submitted=false;data.solved=false;render()
}
reset.onclick=()=>begin(guided()?data.level:dailyIndex(dayNumber()),data.mode,true)
function sideDistance([x,y,u,v],[a,b]){
 return ((a-(x+u)/2)*(u-x)+(b-(y+v)/2)*(v-y))/Math.hypot(u-x,v-y)
}
function nearPaper(poly,[x,y],radius){
 let positive=false,negative=false
 for(let i=0;i<poly.length;i++){
  const [a,b]=poly[i],[c,d]=poly[(i+1)%poly.length],dx=c-a,dy=d-b
  const q=dx*(y-b)-dy*(x-a)
  positive ||= q>1e-6;negative ||= q< -1e-6
  const t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1)))
  if(Math.hypot(x-a-dx*t,y-b-dy*t)<=radius)return true
 }
 return !(positive&&negative)
}
// Compare every convex panel and its exposed side, regardless of fold order.
// A small flap must count even when it covers very little of the sheet.
function samePanel([left,side],[right,other]){
 if(side!==other)return false
 const inside=(poly,point)=>nearPaper(poly,point,.12)
 return left.every(p=>inside(right,p))&&right.every(p=>inside(left,p))
}
function checkFinal(){
 const moves=movesFor()
 if(data.history.length!==moves.length)return false
 const target=moves.reduce((ls,m)=>cut(ls,m,1),[[puzzles[data.level][1],0]])
 const actual=currentLayers()
 if(actual.length!==target.length)return false
 return actual.every(panel=>{
  const index=target.findIndex(candidate=>samePanel(panel,candidate))
  if(index<0)return false
  target.splice(index,1)
  return true
 })
}
submitFold.onclick=()=>{
 if(!legendary()||data.submitted||busy||drag||data.step!==movesFor().length)return
 data.submitted=true;data.solved=checkFinal()
 if(data.solved)finish()
 melody(data.solved);render()
 if(data.solved)celebrate()
}
function commitMove(move){
 data.history.push(move);data.step++
 const done=data.step===movesFor().length
 if(done&&!legendary()){
  data.solved=!difficult()||checkFinal()
  if(data.solved)finish()
  melody(data.solved)
 }
 render()
 if(done&&data.solved)celebrate()
}
function settle(from,move,accept,bad=false){
 busy=true;route.hidden=true
 if(accept)rustle()
 else if(bad)melody(false)
 const duration=matchMedia('(prefers-reduced-motion:reduce)').matches?1:accept?160+180*(1-from):260
 const begin=performance.now()
 function frame(now){
  const t=Math.max(0,Math.min(1,(now-begin)/duration)),ease=.5-.5*Math.cos(Math.PI*t)
  draw(accept?from+(1-from)*ease:from*(1-ease),accept?ease:0,ctx,data.level,data.step,prefs,move,bad&&!visibleGuide()?red:null)
  if(t<1)requestAnimationFrame(frame)
  else{
   busy=false
   if(accept)commitMove(move)
   else{render();if(bad){hint.className='bad';hint.textContent=visibleGuide()?'Try moving closer to the ring.':'Try a different fold.'}}
  }
 }
 requestAnimationFrame(frame)
}
function pos(e){
 const rect=paper.getBoundingClientRect()
 return [(e.clientX-rect.left)*100/rect.width,(e.clientY-rect.top)*100/rect.height-offset(data.step)]
}
paper.onpointerdown=e=>{
 const expected=movesFor()[data.step]
 if(!expected||busy||drag||e.button>0)return
 const start=pos(e),[x,y]=expected,k=100/paper.getBoundingClientRect().width
 const stack=currentLayers()
 if(visibleGuide()?Math.hypot(start[0]-x,start[1]-y)>Math.max(9,30*k):!stack.some(([p])=>nearPaper(p,start,5)))return
 paper.setPointerCapture(e.pointerId);route.hidden=true
 drag={id:e.pointerId,start,k,stack,expected,t:0,ready:false,move:expected}
}
paper.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId)return
 const [a,b]=pos(e),{expected,start:[sx,sy],k,stack}=drag
 const [x,y,u,v]=expected,dx=u-x,dy=v-y,len=Math.hypot(dx,dy)
 const px=a-sx,py=b-sy,distance=Math.hypot(px,py)
 drag.distance=distance
 if(distance<1.1){drag.ready=false;drag.t=0;draw();return}
 const along=(px*dx+py*dy)/len
 const cross=Math.abs(px*dy-py*dx)/len
 const tip=Math.hypot(a-u,b-v),relative=Math.hypot(px-dx,py-dy)
 const reach=Math.max(7,28*k)
 if(visibleGuide()){
  // Both a fingertip landing on the target and a centered handle count.
  const close=Math.min(tip,relative)<=reach
  const lane=along>=len*.74&&along<=len+reach*1.4&&cross<=reach*1.25
  drag.ready=distance>=Math.min(2.5,len*.22)&&(close||lane)
  drag.t=drag.ready?1:Math.min(.8,Math.max(0,along/len)*(1-Math.min(.6,cross/(reach*4))))
  if(!drag.ready&&drag.t*len>len-7)drag.t=Math.max(0,1-7/len)
  draw(drag.t);return
 }
 const trial=[sx,sy,a,b]
 if(legendary()){
  // Snap equally to any printed line, in either direction.
  let nearest=trial,best=1
  for(const line of movesFor()){
   const [x,y,u,v]=line,len=Math.hypot(u-x,v-y)
   const tilt=Math.abs(px*(v-y)-py*(u-x))/(distance*len)
   const error=Math.abs(sideDistance(line,[(sx+a)/2,(sy+b)/2]))
   const score=tilt/.25+error/4
   if(score>=best)continue
   best=score
   nearest=sideDistance(line,[sx,sy])<0?line:[u,v,x,y]
  }
  const halves=cut(stack,nearest,0)
  drag.ready=halves.some(l=>l[2])&&halves.some(l=>!l[2])
  drag.move=nearest;drag.t=1
  if(drag.ready)draw(1,0,ctx,data.level,data.step,prefs,nearest)
  else draw()
  return
 }
 const startNear=Math.hypot(sx-x,sy-y)<=reach
 const aligned=along>0&&cross/distance<.20
 const sameCrease=aligned&&Math.abs(sideDistance(trial,[x,y])+len/2)<Math.min(3.5,len*.14)&&Math.abs(sideDistance(trial,[u,v])-len/2)<Math.min(3.5,len*.14)
 const match=aligned&&(sameCrease||startNear&&Math.min(tip,relative)<Math.min(reach,len*.24)&&Math.abs(along-len)<len*.27)
 const split=cut(stack,trial,0)
 const valid=split.some(l=>l[2])&&split.some(l=>!l[2])
 const wrongSide=sideDistance(expected,[sx,sy])>2||along< -1
 drag.ready=match||difficult()&&valid
 drag.move=match?expected:trial
 drag.t=1
 const warn=!difficult()&&!match&&(wrongSide||!aligned||along>len+reach)
 if(warn){hint.className='bad';hint.textContent='Try another side.'}
 else{hint.className='';hint.textContent=difficult()?'Keep folding.':'Release to try this fold.'}
 draw(1,0,ctx,data.level,data.step,prefs,drag.move,warn?red:null)
}
paper.onpointerup=paper.onpointercancel=paper.onlostpointercapture=e=>{
 if(drag?.id!==e.pointerId)return
 const released=e.type==='pointerup'
 if(released)paper.onpointermove(e)
 const {move,ready,t,distance}=drag;drag=null
 if(!released||!distance||distance<1.1){render();return}
 if(difficult()&&!ready){render();hint.textContent='Make a crease across the sheet.';return}
 settle(t,move,ready,!ready)
}
menu.onclick=e=>{if(e.clientX>menu.offsetWidth)menu.close()}
updateSound();refreshDaily()
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js')
