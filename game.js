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
const tiers=['Beginner','Intermediate','Advanced']
const palettes=[null,['#465793','#93b7ea'],['#b94660','#ffaea0'],['#28786e','#99d5ad'],['#ab6928','#ffda82'],['#785598','#d9afe5']]
const themes=['#f8f5f0','#e5effb','#e3f1e7','#fae6e5']
const prefs=data.style??={color:0,pattern:0,texture:0,theme:0}
// The daily index uses calendar dates on the device, including across DST.
function dayNumber(date=new Date()){
 return Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000)
}
const dailyIndex=day=>((day*7)%30+30)%30
const tier=i=>tiers[Math.floor(i%15/5)]
const hard=()=>data.mode==='challenge'
const guided=()=>data.mode==='library'
const visibleGuide=()=>memory()?watching:!hard()||data.reveal===data.step
const unlocked=i=>i===0||data.wins.includes(i)||data.wins.includes(i-1)||data.legacy===i
const number=i=>String(i+1).padStart(2,'0')
if(!data.mode){
 data.mode='library';data.legacy=data.level
 data.album=Object.fromEntries(data.wins.map(i=>[i,{...prefs}]))
 data.sessions={};data.best={};data.challenges=[];data.days=[]
}
let view=data.mode==='daily'?'library':data.mode
const fields=['mode','level','step','hints','misses','reveal','scored','day','finished']
function storeRun(){
 data.sessions[data.mode]=Object.fromEntries(fields.map(k=>[k,data[k]]))
}
function begin(i,mode,reset=false){
 if(busy||drag||(['library','challenge'].includes(mode)&&!unlocked(i)))return
 storeRun()
 const old=data.sessions[mode]
 const resume=mode!=='memory'&&!reset&&old?.level===i&&old.step<puzzles[i][2].length&&(mode!=='daily'||old.day===dayNumber())
 const fresh={mode,level:i,step:0,hints:2,misses:0,reveal:-1,scored:!!data.scoring,day:dayNumber(),finished:false}
 Object.assign(data,fresh,resume?old:{})
 exitMode();prepareAudio();gallery.hidden=home.hidden=true;game.hidden=false
 render()
 board.classList.remove('arrive')
 void board.offsetWidth
 board.classList.add('arrive')
 if(zen())calm()
 if(memory()){watch();watchAgain.textContent='Skip'}
}
function streak(today=dayNumber()){
 let best=0,run=0,last
 for(const day of data.days){
  run=day===last+1?run+1:1
  best=Math.max(best,run);last=day
 }
 return {best,now:last===today||last===today-1?run:0}
}
const points=()=>Math.max(0,100-10*(2-data.hints)-5*data.misses)
function finish(){
 if(data.finished)return
 data.finished=true
 const i=data.level
 data.album[i]={...prefs}
 if(guided()&&!data.wins.includes(i))data.wins.push(i)
 if(hard()){
  if(!data.challenges.includes(i))data.challenges.push(i)
  if(data.scored)data.best[i]=Math.max(data.best[i]??0,points())
 }
 if(data.mode==='daily'&&data.day===dayNumber()&&!data.days.includes(data.day)){
  data.days.push(data.day);data.days.sort((a,b)=>a-b)
 }
}
function awards(){
 const collected=Object.keys(data.album).length
 const top=Math.max(0,...Object.values(data.best))
 const records=[
 ['First fold','Collect your first figure',collected,1],
 ['Paper artist','Collect 10 figures',collected,10],
 ['Full shelf','Collect every figure',collected,30],
 ['Trailblazer','Complete 15 guided levels',data.wins.length,15],
 ['Master folder','Complete all guided levels',data.wins.length,30],
 ['Independent','Finish a challenge',data.challenges.length,1],
 ['Perfect crease','Score 100 in a challenge',top,100],
 ['Three in a row','Fold on 3 consecutive daily puzzles',streak().best,3],
 ['Seven in a row','Keep a 7-day streak',streak().best,7]]
 for(const [label,value] of [['Collected',collected+'/30'],['Guided levels',Math.round(data.wins.length/30*100)+'%'],['Challenges won',data.challenges.length],['Best score',Object.keys(data.best).length?top:'—'],['Daily puzzles',data.days.length],['Best streak',streak().best+' days']]){
  const card=document.createElement('article')
  card.innerHTML='<strong>'+value+'</strong>'+label;stats.append(card)
 }
 let earned=0
 for(const [name,desc,value,target] of records){
  const won=value>=target
  if(won)earned++
  const badge=document.createElement('article')
  badge.className='award'+(won?' earned':'')
  badge.innerHTML='<i>'+(won?'✓':'◇')+'</i><div><strong>'+name+'</strong>'+desc+' · '+Math.min(value,target)+'/'+target+'<progress max="'+target+'" value="'+value+'"></progress></div>'
  stats.append(badge)
 }
 progress.textContent=earned+' of '+records.length+' badges earned'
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
 streakLine.textContent=(data.days.includes(day)?'Done ✓':tier(i))+' · '+streak().now+' day streak'
}
dailyCard.onclick=()=>{
 if(+dailyCard.dataset.day!==dayNumber()){refreshDaily();return}
 begin(dailyIndex(dayNumber()),'daily')
}
setInterval(()=>{if(!gallery.hidden&&+dailyCard.dataset.day!==dayNumber())refreshDaily()},30000)
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!gallery.hidden)refreshDaily()})
scoring.checked=!!data.scoring
scoring.onchange=()=>{data.scoring=scoring.checked;save()}
tabs.querySelectorAll('button').forEach(b=>b.onclick=()=>{view=b.dataset.view;showGallery()})
function showGallery(){
 if(busy||drag)return
 exitMode();storeRun();save()
 extras.hidden=!['library','zen','memory'].includes(view)
 memoryMode.setAttribute('aria-pressed',view==='memory')
 zenMode.setAttribute('aria-pressed',view==='zen')
 menu.close();home.hidden=game.hidden=true;gallery.hidden=false
 levels.replaceChildren();stats.replaceChildren();shelf.scrollTop=0
 tabs.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===view))
 dailyCard.hidden=view!=='library';scoreOption.hidden=view!=='challenge';stats.hidden=view!=='badges'
 pageTitle.textContent={memory:'Memory Mode',zen:'Zen Mode',library:'Choose a figure',collection:'My Collection',challenge:'Challenge Mode',badges:'Achievements'}[view]
 refreshDaily()
 if(view==='badges'){awards();return}
 const album=view==='collection',challenge=view==='challenge'
 const total=Object.keys(data.album).length
 progress.textContent=view==='memory'?'Watch each fold, then repeat the sequence without guides. Watch again anytime.':
  view==='zen'?'Choose any figure. Fold at your own pace with quiet surf, or mute the sound.':
  album?(total?total+' of 30 collected · Latest paper style saved per figure.':'Complete a figure in any mode to save it here.'):
  challenge?'Two hints per figure. Follow the dot to the ring without crease lines. Scoring starts at 100. Each hint costs 10 and each missed fold costs 5.':
  data.wins.length===30?'All 30 complete · Pick a figure to fold again.':data.wins.length+' of 30 complete · Finish a guided figure to unlock the next.'
 let group=-1
 puzzles.forEach(([name],i)=>{
  if(album&&!data.album[i])return
  if(group!==Math.floor(i/5)){
   group=Math.floor(i/5)
   const heading=document.createElement('h3')
   heading.textContent=(i<15?'Series 1':'Series 2')+' · '+tier(i)
   levels.append(heading)
  }
  const button=document.createElement('button'),pic=document.createElement('canvas'),state=document.createElement('em')
  const run=data.sessions[view]
  const current=view!=='memory'&&run?.level===i&&run.step<puzzles[i][2].length
  button.disabled=['library','challenge'].includes(view)&&!unlocked(i)
  if(current)button.className='current'
  const status=['memory','zen'].includes(view)?'Play':challenge?(data.best[i]!=null?data.best[i]+' pts':data.challenges.includes(i)?'Done ✓':'Play'):data.wins.includes(i)?'Done ✓':'Play'
  state.textContent=number(i)+' · '+(album?'View':button.disabled?'Locked':current&&run.step?'Resume':status)
  pic.width=pic.height=216
  preview(pic,i,album?data.album[i]:prefs)
  button.append(state,pic,name)
  button.onclick=()=>{
   if(album){
    exportSaved.onclick=()=>exportFigure(i)
    exhibitTitle.textContent=name
    preview(exhibitPic,i,data.album[i])
    exhibit.style.background=themes[data.album[i].theme]
    exhibit.showModal()
   }else begin(i,view)
  }
  levels.append(button)
 })
}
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
   if(!game.hidden)draw()
   else {refreshDaily();if(view!=='collection')levels.querySelectorAll('canvas').forEach((canvas,i)=>preview(canvas,i))}
  }
  choices.append(button)
 })
}
document.querySelectorAll('.styleBtn').forEach(b=>b.onclick=()=>{
 if(busy||drag)return
 menu.close();preview(sample,data.level);stylePanel.showModal()
})
back.onclick=()=>{gallery.hidden=true;home.hidden=false}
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
function dot(x,y,r,color,ctx=paper.getContext("2d")){
 ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle=color;ctx.fill()
}
function offset(step,level=data.level){return ([19,-18,10,0,0,18,-8,0,18][level]||0)*Math.min(1,Math.max(0,step-(level===2?4:0)))}
function draw(t=0,pan=0,ctx=paper.getContext("2d"),level=data.level,s=data.step,style=prefs){
 const [name,shape,moves,...colors]=puzzles[level],m=moves[s]
 ctx.clearRect(0,0,100,100)
 let layers=[[shape,0]]
 for(let i=0;i<s;i++)layers=cut(layers,moves[i],1)
 if(m)layers=cut(layers,m,t)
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
  // Preserve narrow highlights and valleys along the folded layer edges.
  ctx.clip()
  ctx.strokeStyle='#3a345433';ctx.lineWidth=.85;ctx.stroke()
  ctx.strokeStyle='#ffffff99';ctx.lineWidth=.4;ctx.stroke()
  ctx.restore()
 }
 if(m&&!busy&&(!memory()||watching)){
  const [x,y,u,v]=m,dx=u-x,dy=v-y,l=Math.hypot(dx,dy)
  ctx.save();ctx.beginPath()
  if(visibleGuide())layers.forEach(([poly])=>{ctx.moveTo(...poly[0]);poly.slice(1).forEach(p=>ctx.lineTo(...p));ctx.closePath()})
  ctx.clip();ctx.beginPath();ctx.moveTo((x+u)/2-100*dy/l,(y+v)/2+100*dx/l);ctx.lineTo((x+u)/2+100*dy/l,(y+v)/2-100*dx/l)
  ctx.strokeStyle='#29365b';ctx.lineWidth=.5;ctx.setLineDash([2,1.4]);ctx.stroke();ctx.restore()
  if(visibleGuide()){ctx.strokeStyle='#fff';ctx.lineWidth=.6;ctx.beginPath();ctx.moveTo(x+t*dx,y+t*dy);ctx.lineTo(u,v);ctx.stroke()}
  if(drag?.ready){dot(u,v,6,'#5365a44d');dot(u,v,4.6,'white')}
  dot(u,v,3.5,'#303958');dot(u,v,2.7,'white');dot(u,v,1.9,'#5365a4')
  dot(x+t*dx,y+t*dy,3.4,'white');dot(x+t*dx,y+t*dy,2.6,'#ed795f')
 }
 if(!m){
  markings(level,ctx,dot)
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
 if(done)finish()
 save();titleText.textContent=name
 const label=memory()?'MEMORY':zen()?'ZEN':hard()?'CHALLENGE':guided()?tier(data.level).toUpperCase():'DAILY'
 count.textContent=number(data.level)+' · '+label+' · '+(done?'COMPLETE':'FOLD '+(data.step+1)+' OF '+moves.length)
 hint.textContent=done?(hard()&&data.scored?points()+' points · Best '+data.best[data.level]:
  data.mode==='daily'?(data.day===dayNumber()?'Daily complete · '+streak().now+' day streak':'New daily available · Return to Levels'):'Added to My Collection'):
  memory()?'Your turn · Repeat the fold from memory':hard()?(visibleGuide()?'Hint shown for this fold':'Fold from the dot to the ring')+(data.scored?' · '+points()+' pts':''):
  data.assist?'Drag the dot to the ring, or tap Fold.':'Drag the coral dot to the ring.'
 undo.disabled=!data.step||done&&hard()
 fold.hidden=done||memory()||hard()||(!data.assist&&!zen());next.hidden=!done
 printFigure.hidden=!done
 watchAgain.hidden=!memory()||done
 watchAgain.textContent='Watch'
 paper.setAttribute('aria-label',memory()?'Repeat the fold from memory':'Drag the coral dot to the ring')
 helpFold.hidden=!hard()||done;helpFold.disabled=!data.hints||visibleGuide()
 helpFold.textContent='Hint · '+(data.hints??2)
 next.textContent=zen()?'Next':!guided()||data.level===puzzles.length-1?'Finish':'Next level'
 sound.textContent=data.mute?'♪ ×':'♫'
 draw()
}
play.onclick=()=>{view='library';showGallery()}
sound.onclick=()=>{data.mute=!data.mute;if(watching){save();sound.textContent=data.mute?'♪ ×':'♫'}else render();if(zen()){prepareAudio();calm()};if(data.mute)playing?.stop();else rustle()}
memoryMode.onclick=()=>{view=view==='memory'?'library':'memory';showGallery()}
zenMode.onclick=()=>{view=view==='zen'?'library':'zen';showGallery()}
next.onclick=()=>{if(zen()){begin((data.level+1)%puzzles.length,'zen',true);return}if(!guided()||data.level===puzzles.length-1)showGallery();else begin(data.level+1,'library')}
undo.onclick=()=>{if(!watching&&!busy&&!drag&&data.step&&!undo.disabled){data.step--;data.reveal=-1;render()}}
reset.onclick=()=>begin(data.mode==='daily'?dailyIndex(dayNumber()):data.level,data.mode,true)
helpFold.onclick=()=>{
 if(!hard()||busy||drag||!data.hints||visibleGuide()||data.finished)return
 data.hints--;data.reveal=data.step;render()
}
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
  else{busy=false;data.step+=end;if(end)data.reveal=-1;render();if(end&&data.step===puzzles[data.level][2].length)celebrate()}
 }
 requestAnimationFrame(frame)
}
fold.onclick=()=>{if(!busy&&!drag&&!hard()&&!fold.hidden)settle(0,1)}
paper.onpointerdown=e=>{
 let m=puzzles[data.level][2][data.step]
 if(!m||busy||drag||watching)return
 let [x,y,u,v]=m,k=100/paper.offsetWidth,shift=offset(data.step)
 if(Math.hypot(e.offsetX*k-x,e.offsetY*k-y-shift)>10){
  if(memory())hint.textContent='Try a different starting point, or tap Watch.'
  return
 }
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
 if(hard()&&!drag.ready&&e.type==='pointerup')data.misses++
 const {t,ready}=drag
 drag=null
 settle(t,+(e.type==='pointerup'&&ready))
}
menu.onclick=e=>{if(e.clientX>menu.offsetWidth)menu.close()}
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js')
