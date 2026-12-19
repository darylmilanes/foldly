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
 const split=selection.flatMap(layer=>cut([layer],move,0).map(part=>{
  part[3]=part[2]?move:layer[3]
  return part
 }))
 const fixed=split.filter(l=>!l[2])
 const lifted=split.filter(l=>l[2])
 if(!lifted.length||!fixed.length)return null
 const c=Math.cos(angle),s=Math.sin(angle)
 const turned=lifted.map(([poly,side])=>[poly.map(([a,b])=>{
  const h=((x-a)*dx+(y-b)*dy)/len+len/2
  return [a+(1-c)*h*dx/len,b+(1-c)*h*dy/len,h*s]
 }),c<0?1-side:side,true,move])
 if(c<0)turned.reverse()
 if(index<0)return fixed.concat(turned)
 rest.splice(index,0,...fixed)
 return rest.concat(turned)
}
function settled(base,move){
 return hinge(base,move,Math.PI)?.map(([poly,side,,owner])=>[poly.map(([x,y])=>[x,y]),side,false,owner])
}
function rebuild(){
 layers=piece.moves.reduce(settled,squareSheet())
}
function camera(stack){
 if(puzzle)stack=squareSheet()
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
  target.shadowColor='#1a234247';target.shadowOffsetY=size*(moving?2.4:1);target.shadowBlur=puzzle&&(hand||angle)?0:size*(moving?3:1.1)
  target.fillStyle=colors[side];target.fill();target.shadowColor='transparent'
  const gradient=target.createLinearGradient(16,10,66,94)
  gradient.addColorStop(0,'#ffffff35');gradient.addColorStop(1,'#22274b24')
  for(const finish of [gradient,surfaces[style.texture],prints[style.pattern]])if(finish){target.fillStyle=finish;target.fill()}
  if(moving){target.fillStyle='rgba(30,36,61,'+.26*Math.sin(angle)+')';target.fill()}
  target.lineWidth=.91;target.strokeStyle='#172943cb';target.stroke()
  target.lineWidth=.38;target.strokeStyle='#fff';target.stroke()
  target.restore()
 })
 if(puzzle&&target===g)drawTarget(cam)
}
// Each move reflects an outside point across a target edge.
const tl=d=>[14,14,14+d,14+d],tr=d=>[86,14,86-d,14+d]
const bl=d=>[14,86,14+d,86-d],br=d=>[86,86,86-d,86-d]
// Fold four margins inward, then trim selected corners of the smaller sheet.
function mini(name,w,h,...corners){
 const l=50-w/2,r=50+w/2,t=50-h/2,b=50+h/2
 const moves=[[14,50,2*l-14,50],[86,50,2*r-86,50],[50,14,50,2*t-14],[50,86,50,2*b-86]]
 corners.forEach((d,i)=>{
  const x=i%2?r:l,y=i<2?t:b
  if(d)moves.push([x,y,x+(x<50?d:-d),y+(y<50?d:-d)])
 })
 return [name,...moves]
}
const challenges=[
 ['Triangle',tl(72)],
 ['Rectangle',[50,14,50,50],[50,86,50,50]],
 ['House',tl(36),tr(36)],
 ['Boat',bl(30),br(30),[50,14,50,50]],
 ['Hexagon',tl(34),br(34)],
 ['Diamond',tl(36),tr(36),bl(36),br(36)],
 ['Shield',bl(36),br(36),tl(13),tr(13)],
 ['Gem',tl(24),tr(24),bl(36),br(36)],
 ['Crystal',tl(20),tr(20),bl(20),br(20)],
 ['Ticket',tl(12),tr(28),bl(28),br(12)],
 ['Crown tile',tl(28),tr(28),bl(15),br(15),[50,86,50,70]],
 ['Medallion',tl(29),tr(29),bl(29),br(29),[50,14,50,32],[50,86,50,68]]
 ,mini('Stamp',38,38)
 ,mini('Ribbon',46,26)
 ,mini('Pencil',28,46,14,14)
 ,mini('Tag',44,30,0,15,0,15)
 ,mini('Pocket',36,40,0,0,18,18)
 ,mini('Sail',36,36,24)
 ,mini('Arrow',42,32,12,16,0,16)
 ,mini('Pebble',34,34,12,0,0,12)
 ,mini('Leaf',36,36,24,0,0,24)
 ,mini('Lantern',28,42,14,14,14,14)
 ,mini('Jewel',32,32,16,16,16,16)
 ,mini('Acorn',30,36,10,10,15,15)
 ,mini('Token',32,32,10,10,10,10)
 ,mini('Kite',34,34,13,21,21,13)
 ,mini('Star gem',26,26,13,13,13,13)
].map(([name,...moves],i)=>{
 const target=moves.reduce((base,m)=>cut(base,m,0).filter(l=>!l[2]),squareSheet())[0][0]
 return {name,target,hard:i>=12,moves:moves.map(m=>[...m,-1])}
})
let puzzle=null,draft=null
const shapeKey='foldly-shapes'
const wins=new Set(JSON.parse(localStorage.getItem(shapeKey)||'[]'))
const finished=()=>puzzle&&layers.every(([p])=>p.every(pt=>contains(puzzle.target,pt)))
function startShape(item){
 if(!puzzle)draft={piece,solo}
 puzzle=item;piece={...newPiece(),name:item.name};solo=false
 shapePicker.close();rebuild();refresh()
}
function exitShape(){
 if(!puzzle)return
 puzzle=null;piece=draft.piece;solo=draft.solo;draft=null
 rebuild();refresh()
}
shapes.onclick=()=>puzzle?exitShape():chooseShape.click()
chooseShape.onclick=()=>{
 shapeGrid.replaceChildren()
 challenges.forEach((item,i)=>{
  if(i===0||i===12){
   const h=document.createElement('strong')
   h.textContent=i?'Difficult · No guides':'Guided'
   shapeGrid.append(h)
  }
  const b=document.createElement('button')
  b.innerHTML='<svg viewBox="8 8 84 84" aria-hidden="true"><polygon fill="'+(wins.has(i)?'#368674':'#6579b6')+'" points="'+item.target.join(' ')+'"/></svg>'+item.name+'<span>'+(wins.has(i)?'✓ Done':item.moves.length+(item.moves.length===1?' fold':' folds'))+'</span>'
  b.onclick=()=>startShape(item);shapeGrid.append(b)
 })
 shapePicker.showModal()
}
backFold.onclick=()=>reverse.click()
retryShape.onclick=()=>startShape(puzzle)
nextShape.onclick=()=>startShape(challenges[challenges.indexOf(puzzle)+1])
function ink(color,dash=[]){
 g.setLineDash([]);g.lineWidth=1.25;g.strokeStyle='#fff';g.stroke()
 g.setLineDash(dash);g.lineWidth=.72;g.strokeStyle=color;g.stroke()
}
function drawTarget(cam){
 g.save();g.beginPath()
 puzzle.target.forEach(pt=>g.lineTo(...cam.project(pt)));g.closePath()
 g.fillStyle=finished()?'#1cbe8055':puzzle.hard?'#ffdf83e6':'#ffe49555';g.fill()
 if(puzzle.hard&&!finished()){g.restore();return}
 if(!finished())ink('#20274c',[2,1.35])
 else ink('#007354')
 g.restore()
}
// Project travel onto the crease normal. The grabbed point follows the
// fingertip through the entire hinge arc, including when dragging back.
function trackEdge(to){
 const [a,b]=hand.start,dx=to[0]-a,dy=to[1]-b,length=Math.hypot(dx,dy)
 let best=.69,choice=null
 for(const m of puzzle.moves){
  const [x,y,u,v]=m,len=Math.hypot(u-x,v-y),nx=(u-x)/len,ny=(v-y)/len
  const span=len-2*((a-x)*nx+(b-y)*ny)
  if(span<.6)continue
  const along=nx*dx+ny*dy,alignment=along/length
  const score=alignment+(m===hand.edge?.move ? .035 : 0)
  if(score<=best)continue
  const progress=clamp(along/span,0,1)
  best=score
  choice={move:m,angle:Math.acos(1-2*progress),ready:progress>=(puzzle.hard ? .68:.56)&&alignment>.8}
 }
 return choice
}
let liveFrame=0,finishFrame=0
function renderDrag(){
 liveFrame=0
 if(!hand?.edge){paint();return}
 const {move,angle}=hand.edge
 const stack=hinge(layers,move,angle)
 if(stack)paint(stack,angle,g,piece.style,hand.cam)
}
function finishDrag(base,edge,accepted,cam){
 cancelAnimationFrame(finishFrame)
 if(!edge||matchMedia('(prefers-reduced-motion:reduce)').matches)return
 const end=accepted?Math.PI:0,delta=end-edge.angle
 if(Math.abs(delta)<.04)return
 const start=performance.now()
 function frame(now){
  const t=clamp((now-start)/160,0,1)
  if(t===1){paint();return}
  const angle=end-delta*(1-t)**3
  paint(hinge(base,edge.move,angle),angle,g,piece.style,cam)
  finishFrame=requestAnimationFrame(frame)
 }
 frame(start)
}
function align(pos){
 const [x,y]=hand.pos
 const axis=Math.abs(pos[0]-x)>Math.abs(pos[1]-y)?0:1
 const other=1-axis
 const dx=pos[0]-x,dy=pos[1]-y
 const delta=Math.abs(Math.abs(dx)-Math.abs(dy))
 const length=Math.hypot(dx,dy)
 if(delta<Math.min(4,length*.18)){
  const d=(Math.abs(dx)+Math.abs(dy))/2
  const slope=Math.sign(dx*dy)
  const center=(50-x)+slope*(50-y)
  const centered=Math.abs(center-Math.sign(dx)*d)<1.7&&Math.abs(center)>1.5
  const shift=centered?center:Math.sign(dx)*d
  pos[0]=x+shift;pos[1]=y+shift*slope
  return centered?'Diagonal · Middle':'Diagonal'
 }
 if(Math.abs(pos[other]-hand.pos[other])>Math.min(3,length*.16))return '' 
 pos[other]=hand.pos[other]
 const middle=100-hand.pos[axis]
 const centered=Math.abs(pos[axis]-middle)<4&&Math.abs(middle-hand.pos[axis])>2
 if(centered)pos[axis]=middle
 return (axis?'Horizontal':'Vertical')+(centered?' · Middle':'')
}

function sync(message){
 shapes.disabled=animating||!!hand
 shapes.textContent=puzzle?'Free Fold':'Shape challenge'
 editRow.hidden=saveRow.hidden=!!puzzle
 shapeRow.hidden=!puzzle
 archive.disabled=!!puzzle||animating||!!hand
 if(puzzle){
  const done=finished(),i=challenges.indexOf(puzzle)
  pieceTitle.textContent=puzzle.name
  sheetCount.textContent='SHAPE '+(i+1)+' / '+challenges.length+' · '+piece.moves.length+' / '+puzzle.moves.length+(puzzle.moves.length===1?' FOLD':' FOLDS')
  notice.textContent=done?'Perfect match!':message||(puzzle.hard?'Fold the edges and corners to match the gold shape.':'Fold a corner or edge across a dashed line.')
  nextShape.hidden=!done||i===challenges.length-1
  for(const b of shapeRow.children)b.disabled=!!hand
  backFold.disabled=reverse.disabled=!!hand||!piece.moves.length
  return
 }
 sheetCount.textContent=piece.moves.length+(piece.moves.length===1?' FOLD · ':' FOLDS · ')+layers.length+(layers.length===1?' PANEL':' PANELS')
 pieceTitle.textContent=piece.name
 notice.textContent=message||(piece.moves.length?'Hold a flap to adjust it, or drag to fold.':solo?'Drag one panel to fold it.':'Drag any point on the paper to fold it.')
 scope.textContent=solo?'Top panel':'All layers'
 for(const b of [reverse,scope,again,fresh,keep,printSheet,archive])b.disabled=animating||!!hand
 if(!piece.moves.length)for(const b of [reverse,again,keep,printSheet])b.disabled=true
}
function persist(){
 if(puzzle)return
 try{localStorage.setItem(draftKey,JSON.stringify(piece))}
 catch{notice.textContent='Storage full. Export a PNG before leaving.'}
}
function refresh(message){
 cancelAnimationFrame(finishFrame)
 if(!finished()){shapeStage.classList.remove('complete');shapeBurst.replaceChildren()}
 paint();sync(message);persist()
}
function load(item){
 edits.length=0
 exitShape()
 piece=JSON.parse(JSON.stringify(item));solo=false
 rebuild();refresh()
}
// Keep the crease perpendicular to the line from the original grab point
// to its reflection. This also works on flaps made by earlier folds.
function reflected([a,b],[x,y,u,v]){
 const dx=u-x,dy=v-y,t=1-2*((a-x)*dx+(b-y)*dy)/(dx*dx+dy*dy)
 return [a+t*dx,b+t*dy]
}
const edits=[]
function highlight(poly,cam){
 g.save();g.beginPath()
 poly.forEach(p=>g.lineTo(...cam.project(p)));g.closePath()
 g.fillStyle='#ffce5380';g.fill();ink('#b15a00');g.restore()
}
function beginEdit(h,index){
 if(hand!==h||puzzle)return
 const panel=layers[index],i=piece.moves.indexOf(panel[3])
 if(i<0)return
 const move=piece.moves[i]
 h.edit={i,poly:panel[0],base:piece.moves.slice(0,i).reduce(settled,squareSheet())}
 h.index=move[4]
 h.start=reflected(h.origin,move)
 let dest=h.origin
 if(Math.hypot(h.start[0]-dest[0],h.start[1]-dest[1])<2){
  h.start=move.slice(0,2);dest=move.slice(2,4)
 }
 h.offset=dest.map((v,k)=>v-h.origin[k])
 h.pos=h.cam.project(h.start)
 h.refs=null;h.prior=null;h.move=null
 paint();highlight(panel[0],h.cam)
 notice.textContent='Fold selected · Drag to adjust, or lift to keep it.'
}
function adjust(base,move,i){
 let next=settled(base,move)
 for(let k=i+1;next&&k<piece.moves.length;k++){
  const later=piece.moves[k]
  if(next.length>512||later[4]>=next.length)return null
  next=settled(next,later)
 }
 return next&&next.length<=512?next:null
}
// Screen-space midpoint guides stay equally sensitive at every zoom.
function midlines(base,cam){
 const seen=new Set(),refs=[]
 function add(poly,name){
  const xs=poly.map(p=>p[0]),ys=poly.map(p=>p[1])
  const lo=[Math.min(...xs),Math.min(...ys)],hi=[Math.max(...xs),Math.max(...ys)]
  if(hi[0]-lo[0]<4||hi[1]-lo[1]<4)return
  const key=[...lo,...hi].map(Math.round).join()
  if(seen.has(key))return
  seen.add(key)
  refs.push({name,lo,hi,c:lo.map((v,k)=>(v+hi[k])/2)})
 }
 const panels=base.map(([poly])=>poly.map(cam.project))
 add(panels.flat(),'Paper')
 add(squareSheet()[0][0].map(cam.project),'Original sheet')
 for(const poly of panels.reverse())add(poly,'Panel')
 return refs
}
// Compare finite segments in screen coordinates. A crossing or a single
// shared corner is not enough to count as an aligned fold.
function sheetEdges(stack,cam){
 const edges=[]
 for(const [poly] of stack){
  const points=poly.map(cam.project)
  points.forEach((a,i)=>{
   const b=points[(i+1)%points.length]
   const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)
   if(len>=2)edges.push({a,b,len,x:dx/len,y:dy/len})
  })
 }
 return edges
}
function alignedSpan(edge,ref){
 const {a,x,y,len}=ref
 if(Math.abs(edge.x*y-edge.y*x)>.045)return
 const project=p=>(p[0]-a[0])*x+(p[1]-a[1])*y
 const u=project(edge.a),v=project(edge.b)
 const lo=Math.max(0,Math.min(u,v)),hi=Math.min(len,Math.max(u,v))
 if(hi-lo<2)return
 const at=t=>[a[0]+x*t,a[1]+y*t]
 const gap=([px,py])=>Math.abs((px-edge.a[0])*edge.y-(py-edge.a[1])*edge.x)
 const start=at(lo),end=at(hi)
 if(Math.max(gap(start),gap(end))<=.8)return [start,end]
}
function overlapGuide(base,stack,cam,distance,dx,dy,len){
 if(base.length<2)return
 const prior=hand.prior??=sheetEdges(base,cam)
 const fixed=sheetEdges(stack.filter(l=>!l[2]),cam)
 const moving=sheetEdges(stack.filter(l=>l[2]),cam)
 const onCrease=e=>Math.abs(distance(e.a))<.001&&Math.abs(distance(e.b))<.001
 const spans=[]
 for(const edge of moving){
  const crease=onCrease(edge)
  // Ignore side edges that simply slide along their own original line.
  if(!crease&&Math.abs(edge.x*dy-edge.y*dx)<.001*len)continue
  for(const ref of crease?prior:fixed){
   // The new cut itself is shared by both halves on every drag.
   if(!crease&&onCrease(ref))continue
   const span=alignedSpan(edge,ref)
   if(span)spans.push(span)
  }
 }
 if(!spans.length)return
 g.save();g.beginPath();g.lineCap='round'
 for(const [a,b] of spans){g.moveTo(...a);g.lineTo(...b)}
 ink('#007b96');g.restore()
 notice.textContent=hand.edit?'Edges aligned · Release to adjust.':'Edges aligned · Release to fold.'
}
function guide(base,stack,cam,move){
 const refs=hand.refs??=midlines(base,cam)
 const a=cam.project(move),b=cam.project(move.slice(2))
 const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)
 const distance=([x,y])=>((x-(a[0]+b[0])/2)*dx+(y-(a[1]+b[1])/2)*dy)/len
 const polys=stack.filter(l=>l[2]).map(l=>l[0].map(cam.project))
 const hits=[null,null],tol=.85
 function hit(ref,k,score,point){
  if(!hits[k]||score<hits[k].score)hits[k]={ref,score,point}
 }
 for(const ref of refs){
  const {lo,hi,c}=ref
  if(Math.abs(distance(c))<tol&&polys.some(p=>contains(p,c)||p.some(q=>Math.abs(distance(q))<tol&&Math.hypot(q[0]-c[0],q[1]-c[1])<tol))){
   hit(ref,0,-2,c);hit(ref,1,-2,c)
  }
  for(const poly of polys)for(let i=0;i<poly.length;i++){
   const p=poly[i],q=poly[(i+1)%poly.length]
   if(Math.abs(distance(p))<.01&&Math.abs(distance(q))>=.01)continue
   for(let k=0;k<2;k++){
    const j=1-k,err=Math.abs(p[k]-c[k])
    const edge=err<tol&&Math.abs(q[k]-c[k])<tol
    if(err<tol&&(edge?Math.max(p[j],q[j])>=lo[j]-tol&&Math.min(p[j],q[j])<=hi[j]+tol:p[j]>=lo[j]-tol&&p[j]<=hi[j]+tol)){
     const center=Math.abs(p[j]-c[j])<tol||edge&&(p[j]-c[j])*(q[j]-c[j])<=0
     if(center){hit(ref,0,-3,c);hit(ref,1,-3,c)}
     else hit(ref,k,err-(edge?1:0),p)
    }
   }
   // A diagonal edge can pass through a center without either end landing there.
   const u=q[0]-p[0],v=q[1]-p[1],d=u*u+v*v
   const t=((c[0]-p[0])*u+(c[1]-p[1])*v)/d
   if(t>0&&t<1&&Math.hypot(p[0]+t*u-c[0],p[1]+t*v-c[1])<tol){
    hit(ref,0,-2,c);hit(ref,1,-2,c)
   }
  }
 }
 g.save()
 hits.forEach((h,k)=>{
  if(!h)return
  const {lo,hi,c}=h.ref
  g.beginPath()
  if(k){g.moveTo(lo[0],c[1]);g.lineTo(hi[0],c[1])}
  else{g.moveTo(c[0],lo[1]);g.lineTo(c[0],hi[1])}
  ink('#ac5600',[1.8,1.1])
  g.beginPath();g.arc(...c,1,0,2*Math.PI);g.fillStyle='#fff';g.fill();ink('#ac5600')
 })
 g.restore()
 overlapGuide(base,stack,cam,distance,dx,dy,len)
}

sheet.oncontextmenu=e=>e.preventDefault()
function coords(e){
 const rect=hand?.rect||sheet.getBoundingClientRect()
 return [(e.clientX-rect.left)*100/rect.width,(e.clientY-rect.top)*100/rect.height]
}
sheet.onpointerdown=e=>{
 if(hand||animating||finished())return
 cancelAnimationFrame(finishFrame)
 const pos=coords(e),cam=camera(layers)
 let start=cam.inverse(pos)
 // Give fingertips just outside a thin edge a small hit margin.
 if(puzzle&&!layers.some(([p])=>contains(p,start))){
  let best=4,nearest=start
  for(const [poly] of layers)poly.forEach(([x,y],i)=>{
   const [u,v]=poly[(i+1)%poly.length],dx=u-x,dy=v-y
   const t=clamp(((start[0]-x)*dx+(start[1]-y)*dy)/(dx*dx+dy*dy||1),0,1)
   const q=[x+t*dx,y+t*dy],dist=Math.hypot(start[0]-q[0],start[1]-q[1])
   if(dist<best){best=dist;nearest=q}
  })
  start=nearest
 }
 let index=layers.length-1
 while(index>=0&&!contains(layers[index][0],start))index--
 if(index<0){sync('Start your drag on the paper.');return}
 sheet.setPointerCapture(e.pointerId)
 hand={id:e.pointerId,pos,start,origin:cam.inverse(pos),cam,index:solo?index:-1,rect:sheet.getBoundingClientRect()};sync()
 const h=hand
 h.down=pos
 if(!puzzle&&layers[index][3])h.timer=setTimeout(()=>beginEdit(h,index),430)
}
sheet.onpointermove=e=>{
 if(!hand||hand.id!==e.pointerId)return
 const pos=coords(e),[x,y]=hand.pos
 hand.move=null
 const travel=Math.hypot(pos[0]-hand.down[0],pos[1]-hand.down[1])
 if(travel>=1.2)clearTimeout(hand.timer)
 if(puzzle){
  const to=hand.cam.inverse(pos)
  hand.edge=travel<.45?null:trackEdge([hand.start[0]+to[0]-hand.origin[0],hand.start[1]+to[1]-hand.origin[1]])
  if(hand.edge?.ready)hand.move=hand.edge.move
  const msg=hand.move?'Release to fold.':hand.edge?'Keep folding…':'Drag an outside edge inward.'
  if(notice.textContent!==msg)notice.textContent=msg
  if(!liveFrame)liveFrame=requestAnimationFrame(renderDrag)
  return
 }
 if(travel<1.2){
  paint()
  if(hand.edit){highlight(hand.edit.poly,hand.cam);notice.textContent='Fold selected · Drag to adjust, or lift to keep it.'}
  else notice.textContent='Drag to fold.'
  return
 }
 if(hand.edit){
  const point=hand.cam.inverse(pos).map((v,k)=>v+hand.offset[k])
  pos.splice(0,2,...hand.cam.project(point))
  if(Math.hypot(pos[0]-x,pos[1]-y)<.3){paint();return}
 }
 const label=align(pos)
 const to=hand.cam.inverse(pos)
 const move=[...hand.start,...to,hand.index]
 const base=hand.edit?.base||layers
 const result=hinge(base,move,Math.PI)
 if(!result||result.some(([p])=>area(p)<1e-9)||result.length>512){
  paint();notice.textContent=result?.length>512?'Too many panels. Undo or fold one panel.':'Keep the crease inside the paper.';return
 }
 hand.move=move
 paint(result,Math.PI,g,piece.style,hand.cam)
 if(hand.edit)for(const [poly,,moving] of result)if(moving)highlight(poly,hand.cam)
 notice.textContent=label||'Release to fold.'
 const dx=pos[0]-x,dy=pos[1]-y
 g.save();g.translate(x+dx/2,y+dy/2);g.rotate(Math.atan2(dy,dx))
 g.beginPath();g.moveTo(0,-75);g.lineTo(0,75)
 ink(label.includes('Middle')?'#be7100':label?'#007950':'#27385b',label?[]:[1,1]);g.restore()
 guide(base,result,hand.cam,move)
}
sheet.onpointerup=sheet.onpointercancel=sheet.onlostpointercapture=e=>{
 if(hand?.id!==e.pointerId)return
 if(e.type==='pointerup')sheet.onpointermove(e)
 cancelAnimationFrame(liveFrame);liveFrame=0
 clearTimeout(hand.timer)
 const {move,edge,cam,edit}=hand,base=layers
 hand=null
 if(edit){
  if(!move||e.type!=='pointerup'){paint();sync('Fold unchanged.');return}
  const next=adjust(edit.base,move,edit.i)
  if(!next){paint();sync('A later fold needs this crease. Try a smaller change.');return}
  edits.push({count:piece.moves.length,i:edit.i,old:piece.moves[edit.i]})
  piece.moves[edit.i]=move;layers=next;rustle();refresh('Fold adjusted.');return
 }
 if(!move||e.type!=='pointerup'){if(e.type==='pointerup')melody(false);paint();sync(puzzle?(puzzle.hard?'Try folding closer to the gold shape.':'Try folding across a dashed line.'):'Drag across the sheet to make a crease.');finishDrag(base,edge,false,cam);return}
 layers=settled(layers,move);piece.moves.push(move);rustle();refresh();finishDrag(base,edge,true,cam)
 if(finished()){
  celebrate(shapeStage,shapeBurst);melody(true);wins.add(challenges.indexOf(puzzle))
  try{localStorage.setItem(shapeKey,JSON.stringify([...wins]))}
  catch{notice.textContent='Perfect match! Storage is full.'}
 }
}
document.addEventListener('paperstyle',()=>{piece.style={...prefs};paint();persist()})
scope.onclick=()=>{solo=!solo;paint();sync()}
reverse.onclick=()=>{
 if(!puzzle&&edits.at(-1)?.count===piece.moves.length){
  const {i,old}=edits.pop();piece.moves[i]=old
 }else piece.moves.pop()
 rebuild();refresh()
}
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
 const accepted=await ask('Reset the entire game?','Level and shape progress, daily streaks, settings and your Free Fold draft will be erased on this device. This cannot be undone.','Reset game')
 wipeOptions.hidden=true
 if(!accepted)return
 try{
  localStorage.removeItem(key)
  localStorage.removeItem(draftKey)
  localStorage.removeItem(shapeKey)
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
  open.textContent=item.name+' · '+item.moves.length+(item.moves.length===1?' fold':' folds')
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
goStudio.addEventListener('click',()=>{if(puzzle){exitShape();archive.click()}})
document.querySelector('#desk .burger').addEventListener('click',()=>{if(animating){token++;animating=false;refresh()}})
leave.onclick=()=>{if(!gallery.hidden)return;token++;animating=false;hand=null;desk.hidden=true;showGallery()}
freeMode.onclick=()=>{
 if(drag||busy||!desk.hidden)return
 selectTab(true);storeRun();menu.close();home.hidden=gallery.hidden=game.hidden=true;desk.hidden=false;prepareAudio()
 if(!piece.moves.length)piece.style={...prefs}
 rebuild();refresh()
}
})()
