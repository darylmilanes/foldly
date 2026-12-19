const memory=()=>data.mode==='memory', zen=()=>data.mode==='zen'
let watching=false,demoId=0,ambience=null
function hush(){
 if(!ambience)return
 ambience.stop();ambience=null
}
function calm(){
 hush()
 if(!zen()||data.mute||game.hidden||document.hidden||!audio)return
 // Smooth, looping surf with slow variations in volume and soft harmonic tones.
 const rate=audio.sampleRate,n=rate*12,buffer=audio.createBuffer(1,n,rate)
 const samples=buffer.getChannelData(0)
 let air=0
 for(let i=0;i<n;i++){
  const phase=2*Math.PI*i/n
  air=air*.975+.025*(Math.random()*2-1)
  const swell=.52-.28*Math.cos(phase*2)-.24*Math.cos(phase*3)
  samples[i]=swell*(air*.64+.022*Math.sin(phase*2352)+.013*Math.sin(phase*3528))
 }
 ambience=audio.createBufferSource()
 ambience.buffer=buffer;ambience.loop=true;ambience.connect(audio.destination);ambience.start()
}
document.addEventListener('visibilitychange',()=>document.hidden?hush():calm())
function exitMode(){
 hush();demoId++;watching=false
}
function watch(){
 if(busy||drag||watching)return
 const id=++demoId, moves=puzzles[data.level][2]
 watching=true
 const savedStep=data.step
 board.classList.remove('complete')
 const advance=j=>{
  if(id!==demoId)return
  if(j===moves.length){
   watching=false;data.step=savedStep;render();return
  }
  count.textContent='WATCH · '+(j+1)+' / '+moves.length
  hint.textContent='Remember the starting point and direction.'
  route.hidden=true
  draw(0,0,ctx,data.level,j)
  const begin=performance.now()+720
  let sounded=false
  function tick(now){
   if(id!==demoId)return
   if(now>=begin){
    if(!sounded){rustle();sounded=true}
    const t=Math.min(1,(now-begin)/660)
    const angle=matchMedia('(prefers-reduced-motion:reduce)').matches?+(t===1):.5-.5*Math.cos(t*Math.PI)
    draw(angle,angle,ctx,data.level,j)
    if(t===1){setTimeout(()=>advance(j+1),350);return}
   }
   requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
 }
 advance(0)
}
watchAgain.onclick=()=>{if(watching){demoId++;watching=false;render()}else watch();watchAgain.textContent=watching?'Skip':'Watch'}
let artwork,exportName
function openPNG(title,image,background){
 artwork={title,image,background}
 exportName='foldly-'+title.replace(/[^a-z0-9_-]+/gi,'-')+'.png'
 signature.value=data.artist||''
 compose();outputBox.showModal()
}
function compose(){
 const g=poster.getContext('2d')
 g.fillStyle=artwork.background;g.fillRect(0,0,1440,1600)
 g.drawImage(artwork.image,120,40,1200,1200)
 g.fillStyle='#303958';g.textAlign='center';g.font='bold 76px system-ui'
 g.fillText(artwork.title,720,1305,1290)
 g.font='42px system-ui';g.fillText(signature.value.trim(),720,1392,1280)
 g.font='bold 56px system-ui';g.textAlign='right';g.fillStyle='#5365a4';g.fillText('fold',750,1520)
 g.textAlign='left';g.fillStyle='#e88b78';g.fillText('ly',750,1520)
}
signature.oninput=compose
function download(){
 data.artist=signature.value.trim();save()
 const link=document.createElement('a')
 link.download=exportName;link.href=poster.toDataURL('image/png');link.click()
}
getPNG.onclick=download
sharePNG.hidden=!navigator.canShare
sharePNG.onclick=async()=>{
 data.artist=signature.value.trim();save()
 const file=new File([await new Promise(resolve=>poster.toBlob(resolve))],exportName,{type:'image/png'})
 try{
  if(navigator.canShare({files:[file]}))await navigator.share({files:[file]})
  else download()
 }catch(e){if(e.name!=='AbortError')download()}
}
function exportFigure(i){
 const art=document.createElement('canvas');art.width=art.height=1200
 const style=data.album[i]||prefs
 preview(art,i,style);openPNG(puzzles[i][0],art,themes[style.theme])
}
printFigure.onclick=()=>exportFigure(data.level)
