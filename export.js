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
