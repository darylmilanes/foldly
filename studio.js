'use strict'
;(()=>{
const squareSheet=()=>[[[[14,14],[86,14],[86,86],[14,86]],0]]
const newPiece=()=>({name:'Free Fold',style:{...prefs},moves:[]})
const libraryKey='foldly-studio',draftKey='foldly-draft'
const library=JSON.parse(localStorage.getItem(libraryKey)||'[]')
let piece=JSON.parse(localStorage.getItem(draftKey)||'null')||newPiece()
let layers=squareSheet(),solo=false,hand=null,animating=false,token=0

const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const g=sheet.getContext('2d')
function area(p){
 return Math.abs(p.reduce((s,[x,y],i)=>{const [u,v]=p[(i+1)%p.length];return s+x*v-y*u},0))/2
}
function contains(p,[x,y]){
 const edges=p.map(([a,b],i)=>{const [u,v]=p[(i+1)%p.length];return (u-a)*(y-b)-(v-b)*(x-a)})
 return edges.every(e=>e>=-.001)||edges.every(e=>e<=.001)
}
// Rotate each clipped flap about its crease in paper coordinates.
function hinge(base,move,angle){
 const [x,y,u,v,index]=move,dx=u-x,dy=v-y,len=Math.hypot(dx,dy)
 const selection=index<0?base:[base[index]]
 const rest=index<0?[]:base.filter((_,i)=>i!==index)
 const split=cut(selection,move,0)
 const fixed=split.filter(l=>!l[2])
 const lifted=split.filter(l=>l[2])
 if(!lifted.length||!fixed.length)return null
 const c=Math.cos(angle),s=Math.sin(angle)
 const turned=lifted.map(([poly,side])=>[poly.map(([a,b])=>{
  const h=((x-a)*dx+(y-b)*dy)/len+len/2
  return [a+(1-c)*h*dx/len,b+(1-c)*h*dy/len,h*s]
 }),c<0?1-side:side,true])
 if(c<0)turned.reverse()
 if(index<0)return fixed.concat(turned)
 rest.splice(index,0,...fixed)
 return rest.concat(turned)
}
function settled(base,move){
 return hinge(base,move,Math.PI)?.map(([poly,side])=>[poly.map(([x,y])=>[x,y]),side])
}
function rebuild(){
 layers=piece.moves.reduce(settled,squareSheet())
}
function camera(stack){
 const points=stack.flatMap(l=>l[0])
 const xs=points.map(p=>p[0]),ys=points.map(p=>p[1])
 const x=(Math.max(...xs)+Math.min(...xs))/2,y=(Math.max(...ys)+Math.min(...ys))/2
 const zoom=Math.min(3,90/Math.max(1,Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys)))
 return {project:([a,b])=>[50+(a-x)*zoom,50+(b-y)*zoom],
  inverse:([u,v])=>[x+(u-50)/zoom,y+(v-50)/zoom]}
}
function paint(stack=layers,angle=0,target=g,style=piece.style,cam=camera(layers)){
 const size=target.canvas.width/100
 target.setTransform(size,0,0,size,0,0)
 target.clearRect(0,0,100,100)
 const colors=palettes[style.color]||['#768bc6','#ed9981']
 stack.forEach(([poly,side,moving])=>{
  const path=poly.map(cam.project)
  target.save();target.beginPath()
  path.forEach(([x,y])=>target.lineTo(x,y));target.closePath()
  target.shadowColor='#1a234247';target.shadowOffsetY=size*(moving?2.4:1);target.shadowBlur=size*(moving?3:1.1)
  target.fillStyle=colors[side];target.fill();target.shadowColor='transparent'
  const gradient=target.createLinearGradient(16,10,66,94)
  gradient.addColorStop(0,'#ffffff35');gradient.addColorStop(1,'#22274b24')
  for(const finish of [gradient,surfaces[style.texture],prints[style.pattern]])if(finish){target.fillStyle=finish;target.fill()}
  if(moving){target.fillStyle='rgba(30,36,61,'+.26*Math.sin(angle)+')';target.fill()}
  target.lineWidth=.91;target.strokeStyle='#172943cb';target.stroke()
  target.lineWidth=.38;target.strokeStyle='#fff';target.stroke()
  target.restore()
 })
}
function sync(message){
 sheetCount.textContent=piece.moves.length+(piece.moves.length===1?' FOLD · ':' FOLDS · ')+layers.length+(layers.length===1?' PANEL':' PANELS')
 pieceTitle.textContent=piece.name
 notice.textContent=message||(solo?'Drag one panel to fold it.':'Drag any point on the paper to fold it.')
 scope.textContent=solo?'Top panel':'All layers'
 for(const b of [reverse,scope,again,fresh,keep,printSheet,archive])b.disabled=animating||!!hand
 if(!piece.moves.length)for(const b of [reverse,again,keep,printSheet])b.disabled=true
}
function persist(){
 try{localStorage.setItem(draftKey,JSON.stringify(piece))}
 catch{notice.textContent='Storage full. Export a PNG before leaving.'}
}
function refresh(message){paint();sync(message);persist()}
function load(item){
 piece=JSON.parse(JSON.stringify(item));solo=false
 rebuild();refresh()
}
function coords(e){
 const rect=sheet.getBoundingClientRect()
 return [(e.clientX-rect.left)*100/rect.width,(e.clientY-rect.top)*100/rect.height]
}
sheet.onpointerdown=e=>{
 if(hand||animating)return
 const pos=coords(e),cam=camera(layers),start=cam.inverse(pos)
 let index=layers.length-1
 while(index>=0&&!contains(layers[index][0],start))index--
 if(index<0){sync('Start your drag on the paper.');return}
 sheet.setPointerCapture(e.pointerId)
 hand={id:e.pointerId,pos,start,cam,index:solo?index:-1};sync()
}
sheet.onpointermove=e=>{
 if(!hand||hand.id!==e.pointerId)return
 const pos=coords(e),[x,y]=hand.pos
 hand.move=null
 if(Math.hypot(pos[0]-x,pos[1]-y)<2){paint();return}
 const to=hand.cam.inverse(pos)
 const move=[...hand.start,...to,hand.index]
 const result=settled(layers,move)
 if(!result||result.some(([p])=>area(p)<1e-9)||result.length>512){
  paint();notice.textContent=result?.length>512?'Too many panels. Undo or fold one panel.':'Keep the crease inside the paper.';return
 }
 hand.move=move
 paint(result,Math.PI,g,piece.style,hand.cam)
 const dx=pos[0]-x,dy=pos[1]-y
 g.save();g.translate(x+dx/2,y+dy/2);g.rotate(Math.atan2(dy,dx))
 g.strokeStyle='#27385b';g.lineWidth=.43;g.setLineDash([1,1]);g.beginPath();g.moveTo(0,-50);g.lineTo(0,50);g.stroke();g.restore()
}
sheet.onpointerup=sheet.onpointercancel=sheet.onlostpointercapture=e=>{
 if(hand?.id!==e.pointerId)return
 if(e.type==='pointerup')sheet.onpointermove(e)
 const move=hand.move;hand=null
 if(!move||e.type!=='pointerup'){if(e.type==='pointerup')melody(false);paint();sync('Drag across the sheet to make a crease.');return}
 layers=settled(layers,move);piece.moves.push(move);rustle();refresh()
}
document.addEventListener('paperstyle',()=>{piece.style={...prefs};paint();persist()})
scope.onclick=()=>{solo=!solo;paint();sync()}
reverse.onclick=()=>{piece.moves.pop();rebuild();refresh()}
function ask(title,note,action){
 decisionTitle.textContent=title;decisionNote.textContent=note
 decisionYes.textContent=action;decisionYes.dataset.remove=action==='Delete'||action==='Reset game'
 decision.returnValue=''
 return new Promise(resolve=>{
  decision.addEventListener('close',()=>resolve(decision.returnValue==='yes'),{once:true})
  decision.showModal()
 })
}
resetGame.onclick=async()=>{
 wipeOptions.hidden=false
 wipeStudio.checked=false
 const accepted=await ask('Reset the entire game?','All level progress, daily streaks, settings and your Free Fold draft will be erased on this device. This cannot be undone.','Reset game')
 wipeOptions.hidden=true
 if(!accepted)return
 try{
  localStorage.removeItem(key)
  localStorage.removeItem(draftKey)
  if(wipeStudio.checked)localStorage.removeItem(libraryKey)
  location.reload()
 }catch{resetStatus.textContent='Unable to clear saved data. Check your browser settings.'}
}
fresh.onclick=async()=>{
 if(!piece.moves.length||await ask('Start a new sheet?','Your unsaved folds will be lost.','Start new'))load(newPiece())
}
again.onclick=()=>{
 const id=++token
 animating=true;sync('Replaying your folds…')
 let stack=squareSheet(),i=0
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
 function step(){
  if(id!==token)return
  if(i===piece.moves.length){animating=false;paint();sync('Replay complete.');return}
  const move=piece.moves[i++],start=performance.now(),cam=camera(stack)
  rustle()
  function frame(now){
   if(id!==token)return
   const t=clamp((now-start)/650,0,1)
   const angle=reduce?(t===1?Math.PI:0):Math.PI*(.5-.5*Math.cos(t*Math.PI))
   paint(hinge(stack,move,angle),angle,g,piece.style,cam)
   if(t<1)requestAnimationFrame(frame)
   else{stack=settled(stack,move);setTimeout(step,200)}
  }
  requestAnimationFrame(frame)
 }
 step()
}
keep.onclick=()=>{pieceName.value=piece.name==='Free Fold'?'':piece.name;saveBox.showModal()}
confirmSave.onclick=()=>{
 const copy=JSON.parse(JSON.stringify(piece))
 copy.name=pieceName.value.trim()||'Creation '+(library.length+1)
 try{localStorage.setItem(libraryKey,JSON.stringify([copy,...library]))}
 catch{saveBox.close();sync('Storage full. Remove a saved creation first.');return}
 library.unshift(copy);piece.name=copy.name;saveBox.close();refresh('Saved in Origami Studio.')
}
function list(){
 savedList.replaceChildren()
 if(!library.length)savedList.textContent='Save your first Free Fold to see it here.'
 library.forEach((item,i)=>{
  const row=document.createElement('article'),pic=document.createElement('canvas'),open=document.createElement('button'),remove=document.createElement('button')
  pic.width=pic.height=160
  const stack=item.moves.reduce(settled,squareSheet())
  paint(stack,0,pic.getContext('2d'),item.style,camera(stack))
  open.textContent=item.name+' · '+item.moves.length+' folds'
  open.onclick=async()=>{
   if(piece.moves.length&&!await ask('Open this creation?','This will replace your current draft.','Open'))return
   load(item);vault.close()
  }
  remove.textContent='Delete'
  remove.onclick=async()=>{
   if(!await ask('Delete this creation?',item.name+' will be removed from this device.','Delete'))return
   library.splice(i,1);localStorage.setItem(libraryKey,JSON.stringify(library));list()
  }
  row.append(pic,open,remove);savedList.append(row)
 })
}
archive.onclick=()=>{list();vault.showModal()}
printSheet.onclick=()=>{
 const art=document.createElement('canvas');art.width=art.height=1200
 paint(layers,0,art.getContext('2d'));openPNG(piece.name,art,themes[piece.style.theme])
}
document.querySelector('#desk .burger').addEventListener('click',()=>{if(animating){token++;animating=false;refresh()}})
leave.onclick=()=>{if(!gallery.hidden)return;token++;animating=false;hand=null;desk.hidden=true;showGallery()}
freeMode.onclick=()=>{
 if(drag||busy||!desk.hidden)return
 selectTab(true);storeRun();menu.close();home.hidden=gallery.hidden=game.hidden=true;desk.hidden=false;prepareAudio()
 if(!piece.moves.length)piece.style={...prefs}
 rebuild();refresh()
}
})()
