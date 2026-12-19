'use strict'
;(()=>{
const squareSheet=()=>[[[[14,14],[86,14],[86,86],[14,86]],0]]
const newPiece=()=>({name:'Free Fold',style:{...prefs},moves:[]})
const libraryKey='foldly-studio',draftKey='foldly-draft'
const library=JSON.parse(localStorage.getItem(libraryKey)||'[]')
let piece=JSON.parse(localStorage.getItem(draftKey)||'null')||newPiece()
let layers=squareSheet(),yaw=0,tilt=0,spin=false,solo=false,hand=null,animating=false,token=0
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
function camera(stack){
 const points=stack.flatMap(l=>l[0])
 const xs=points.map(p=>p[0]),ys=points.map(p=>p[1])
 const x=(Math.min(...xs)+Math.max(...xs))/2,y=(Math.min(...ys)+Math.max(...ys))/2
 const c=Math.cos(yaw),s=Math.sin(yaw),a=Math.cos(tilt),b=Math.sin(tilt)
 const zoom=Math.min(3,44/Math.max(...points.map(([u,v])=>Math.max(Math.abs((u-x)*c-(v-y)*s),Math.abs((u-x)*s+(v-y)*c))),1))
 return {
  project:([u,v,z=0])=>[50+zoom*((u-x)*c-(v-y)*s),50+zoom*(((u-x)*s+(v-y)*c)*a-z*b)],
  inverse:([u,v])=>[x+((u-50)*c+(v-50)*s/a)/zoom,y+(-(u-50)*s+(v-50)*c/a)/zoom]
 }
}
function paint(stack=layers,angle=0,target=g,style=piece.style,cam=camera(layers)){
 const size=target.canvas.width/100
 target.setTransform(size,0,0,size,0,0)
 target.clearRect(0,0,100,100)
 const colors=palettes[style.color]||['#768bc6','#ed9981']
 stack.forEach(([poly,side,moving],i)=>{
  const z=Math.min(i,30)*.055
  const path=poly.map(([x,y,h=0])=>cam.project([x,y,h+z]))
  target.save();target.beginPath()
  path.forEach(p=>target.lineTo(...p));target.closePath()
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
 // Center the full projection, including the raised edge at steep angles.
 const points=frame.flatMap(([poly])=>poly.map(([x,y,z=0])=>[
  x*Math.cos(yaw)-y*Math.sin(yaw),
  (x*Math.sin(yaw)+y*Math.cos(yaw))*Math.cos(tilt)-z*Math.sin(tilt)
 ]))
 const xs=points.map(p=>p[0]),ys=points.map(p=>p[1])
 const cx=(Math.max(...xs)+Math.min(...xs))/2,cy=(Math.max(...ys)+Math.min(...ys))/2
 const scale=Math.min(3,86/Math.max(Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys),1))
 const cam={project:([x,y,z=0])=>[50+scale*(x*Math.cos(yaw)-y*Math.sin(yaw)-cx),
  50+scale*((x*Math.sin(yaw)+y*Math.cos(yaw))*Math.cos(tilt)-z*Math.sin(tilt)-cy)]}
 paint(frame,angle,g,piece.style,cam)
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
 notice.textContent=message||(spin?'Slide one thumb to turn. Tap an arrow for a small turn.':solo?'Drag a single top panel across its crease.':'Drag any point on the paper to its new position.')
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
 piece=JSON.parse(JSON.stringify(item));yaw=tilt=0;spin=solo=false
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
 hand={id:e.pointerId,pos,start,cam,index:solo?index:-1,yaw,tilt};sync()
}
sheet.onpointermove=e=>{
 if(!hand||hand.id!==e.pointerId)return
 const pos=coords(e),[x,y]=hand.pos
 if(spin){
  yaw=hand.yaw+(pos[0]-x)*2.15*rad;tilt=clamp(hand.tilt+(y-pos[1])*1.25*rad,-68*rad,68*rad)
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
crease.onclick=()=>{spin=false;yaw=tilt=0;paint();sync()}
orbit.onclick=()=>{
 spin=true
 if(!tilt)tilt=34*rad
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
 yaw+=x*15*rad;tilt=clamp(tilt+y*12*rad,-68*rad,68*rad)
 inspect();sync()
}
document.addEventListener('paperstyle',()=>{piece.style={...prefs};inspect();persist()})
flat.onclick=()=>{yaw=tilt=0;spin=false;paint();sync()}
scope.onclick=()=>{solo=!solo;spin=false;paint();sync()}
reverse.onclick=()=>{piece.moves.pop();rebuild();refresh()}
fresh.onclick=()=>{if(!piece.moves.length||confirm('Start a new sheet? Unsaved folds will be lost.'))load(newPiece())}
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
  paint(stack,0,pic.getContext('2d'),item.style,camera(stack))
  open.textContent=item.name+' · '+item.moves.length+' folds'
  open.onclick=()=>{if(piece.moves.length&&!confirm('Replace the current draft with this saved sequence?'))return;load(item);vault.close()}
  remove.textContent='Delete'
  remove.onclick=()=>{if(confirm('Delete this saved copy?')){library.splice(i,1);localStorage.setItem(libraryKey,JSON.stringify(library));list()}}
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
