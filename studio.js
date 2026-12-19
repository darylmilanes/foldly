'use strict'
;(()=>{
const squareSheet=()=>[[[[14,14],[86,14],[86,86],[14,86]],0]]
const newPiece=()=>({name:'Free Fold',style:{...prefs},moves:[]})
const libraryKey='foldly-studio',draftKey='foldly-draft'
const library=JSON.parse(localStorage.getItem(libraryKey)||'[]')
let piece=JSON.parse(localStorage.getItem(draftKey)||'null')||newPiece()
let layers=squareSheet(),spin=false,solo=false,hand=null,animating=false,token=0
const rad=Math.PI/180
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
// Apply each drag about screen axes, even after the paper has flipped.
const identity=()=>[[1,0,0],[0,1,0],[0,0,1]]
let basis=identity()
function turn(base,dx,dy){
 const theta=Math.hypot(dx,dy)
 if(theta<1e-9)return base
 const u=-dy/theta,v=dx/theta,c=Math.cos(theta),s=Math.sin(theta),k=1-c
 const rot=[[c+k*u*u,k*u*v,v*s],[k*u*v,c+k*v*v,-u*s],[-v*s,u*s,c]]
 return rot.map(row=>[0,1,2].map(j=>row.reduce((sum,n,i)=>sum+n*base[i][j],0)))
}
function camera(stack,rotated=spin){
 const pts=stack.flatMap(l=>l[0]),axis=rotated?basis:identity()
 const center=[0,1,2].map(i=>{
  const values=pts.map(p=>p[i]||0)
  return (Math.max(...values)+Math.min(...values))/2
 })
 const radius=Math.max(1,...pts.map(([x,y,z=0])=>rotated?
  Math.hypot(x-center[0],y-center[1],z-center[2]):Math.max(Math.abs(x-center[0]),Math.abs(y-center[1]))))
 const zoom=Math.min(3,45/radius)
 function project([x,y,z=0]){
  const [u,v,d]=axis.map(([a,b,c])=>a*(x-center[0])+b*(y-center[1])+c*(z-center[2]))
  return [50+zoom*u,50+zoom*v,d]
 }
 return {project,inverse:([u,v])=>[center[0]+(u-50)/zoom,center[1]+(v-50)/zoom]}
}
function paint(stack=layers,angle=0,target=g,style=piece.style,cam=camera(layers)){
 const size=target.canvas.width/100
 target.setTransform(size,0,0,size,0,0)
 target.clearRect(0,0,100,100)
 const colors=palettes[style.color]||['#768bc6','#ed9981']
 const panels=stack.map(([poly,side,moving],i)=>{
  const z=Math.min(i,30)*.055
  const path=poly.map(([x,y,h=0])=>cam.project([x,y,h+z]))
  const depth=path.reduce((sum,p)=>sum+p[2],0)/path.length
  const winding=path.reduce((sum,[x,y],j)=>{
   const [u,v]=path[(j+1)%path.length]
   return sum+x*v-y*u
  },0)
  return {path,depth,side:spin&&target.canvas!==sheet?side:winding<0?1:0,moving}
 })
 panels.sort((a,b)=>a.depth-b.depth)
 panels.forEach(({path,side,moving})=>{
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
function inspect(){
 const degreesValue=+foldAngle.value
 degrees.textContent=degreesValue+'°'
 if(!spin||!piece.moves.length||degreesValue===180){paint();return}
 const stack=piece.moves.slice(0,-1).reduce(settled,squareSheet())
 const angle=degreesValue*rad
 const frame=hinge(stack,piece.moves.at(-1),angle)
 paint(frame,angle,g,piece.style,camera(frame))
}
foldAngle.oninput=()=>{inspect();sync()}
function sync(message){
 angleControl.hidden=!spin||!piece.moves.length||animating
 if(!spin||animating||!piece.moves.length){foldAngle.value=180;degrees.textContent='180°'}
 printSheet.hidden=spin&&+foldAngle.value!==180

 sheetCount.textContent=piece.moves.length+(piece.moves.length===1?' FOLD · ':' FOLDS · ')+layers.length+(layers.length===1?' PANEL':' PANELS')
 pieceTitle.textContent=piece.name
 desk.classList.toggle('rotating',spin)
 turns.hidden=!spin
 for(const b of turns.children)b.disabled=animating||!!hand
 notice.textContent=message||(spin?'Swipe up, down or sideways to flip. Keep swiping to see the back.':solo?'Drag a single top panel across its crease.':'Drag any point on the paper to its new position.')
 crease.setAttribute('aria-pressed',!spin);orbit.setAttribute('aria-pressed',spin)
 scope.textContent=solo?'Top panel':'All layers'
 for(const b of [crease,orbit,flat,reverse,scope,again,fresh,keep,printSheet,archive])b.disabled=animating||!!hand
 if(!piece.moves.length)for(const b of [reverse,again,keep,printSheet])b.disabled=true
}
function persist(){
 try{localStorage.setItem(draftKey,JSON.stringify(piece))}
 catch{notice.textContent='Storage full. Export a PNG before leaving.'}
}
function refresh(message){foldAngle.value=180;inspect();sync(message);persist()}
function load(item){
 piece=JSON.parse(JSON.stringify(item));basis=identity();spin=solo=false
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
 if(!spin&&index<0){sync('Start your drag on the paper.');return}
 sheet.setPointerCapture(e.pointerId)
 hand={id:e.pointerId,pos,start,cam,index:solo?index:-1,basis};sync()
}
sheet.onpointermove=e=>{
 if(!hand||hand.id!==e.pointerId)return
 const pos=coords(e),[x,y]=hand.pos
 if(spin){
  basis=turn(hand.basis,(pos[0]-x)*2.4*rad,(pos[1]-y)*2.4*rad)
  inspect();return
 }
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
 if(!move||e.type!=='pointerup'){if(!spin&&e.type==='pointerup')melody(false);inspect();sync(spin?undefined:'Drag across the sheet to make a crease.');return}
 layers=settled(layers,move);piece.moves.push(move);rustle();refresh()
}
crease.onclick=()=>{spin=false;basis=identity();paint();sync()}
orbit.onclick=()=>{
 spin=true

 if(piece.moves.length&&+foldAngle.value===180)foldAngle.value=120
 inspect();sync()
}
// Some mobile browsers suppress the first click after a canvas drag.
// These mode selectors are idempotent, so also accept an in-bounds touch release.
for(const button of [orbit,flat,crease]){
 button.addEventListener('pointerup',e=>{
  if(e.pointerType!=='touch'||button.disabled)return
  const box=button.getBoundingClientRect()
  if(e.clientX>=box.left&&e.clientX<=box.right&&e.clientY>=box.top&&e.clientY<=box.bottom)button.click()
 })
}
for(const button of turns.children)button.onclick=()=>{
 const [x,y]=button.dataset.turn.split(',').map(Number)
 basis=turn(basis,x*15*rad,-y*15*rad)
 inspect();sync()
}
document.addEventListener('paperstyle',()=>{piece.style={...prefs};inspect();persist()})
flat.onclick=()=>{basis=identity();spin=false;paint();sync()}
scope.onclick=()=>{solo=!solo;spin=false;paint();sync()}
reverse.onclick=()=>{piece.moves.pop();rebuild();refresh()}
function ask(title,note,action){
 decisionTitle.textContent=title;decisionNote.textContent=note
 decisionYes.textContent=action;decisionYes.dataset.remove=action==='Delete'
 decision.returnValue=''
 return new Promise(resolve=>{
  decision.addEventListener('close',()=>resolve(decision.returnValue==='yes'),{once:true})
  decision.showModal()
 })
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
keep.onclick=()=>{pieceName.value=piece.name==='Free Fold'?'':piece.name;saveBox.showModal();pieceName.focus()}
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
  paint(stack,0,pic.getContext('2d'),item.style,camera(stack,false))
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
