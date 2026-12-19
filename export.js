const android=/android/i.test(navigator.userAgentData?.platform)||/android/i.test(navigator.userAgent)
let artwork,exportName
function openPNG(title,image,background){
 artwork={title,image,background}
 exportName='foldly-'+title.replace(/[^a-z0-9_-]+/gi,'-')+'.png'
 signature.value=data.artist||''
 previewPhoto.hidden=true;poster.hidden=false
 if(android){
  getPNG.textContent=canSend?'Share to Gallery':'View image'
  photoTip.textContent=canSend?'Choose Photos or Gallery if available, or download the PNG to your device.':'Download the PNG or open the image to save it.'
 }else photoTip.textContent=canSend?'Choose Save Image in the share sheet to save to Photos.':'Press and hold the image to save it.'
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
const previewPhoto=document.createElement('img')
previewPhoto.id='photoPreview';previewPhoto.alt='Your finished origami';previewPhoto.hidden=true
poster.after(previewPhoto)
const canSend=!!(navigator.share&&navigator.canShare)
signature.oninput=()=>{compose();if(!previewPhoto.hidden)showPhoto()}
function showPhoto(){
 previewPhoto.src=poster.toDataURL('image/png')
 poster.hidden=true;previewPhoto.hidden=false
 photoTip.textContent=android?'Touch and hold the picture, or tap Download PNG.':'Press and hold the picture, then choose Save to Photos or Save Image.'
}
async function sendImage(){
 data.artist=signature.value.trim();save()
 if(!canSend)return showPhoto()
 try{
  // Prepare the file synchronously so the share sheet opens within the tap.
  const bytes=atob(poster.toDataURL('image/png').split(',')[1])
  const file=new File([Uint8Array.from(bytes,c=>c.charCodeAt(0))],exportName,{type:'image/png'})
  if(!navigator.canShare({files:[file]}))return showPhoto()
  await navigator.share({files:[file]})
 }catch(e){if(e.name!=='AbortError')showPhoto()}
}
getPNG.onclick=sendImage
sharePNG.hidden=!android&&(canSend||navigator.maxTouchPoints>0)
sharePNG.textContent='Download PNG'
sharePNG.onclick=()=>{
 data.artist=signature.value.trim();save()
 const link=document.createElement('a')
 link.download=exportName;link.href=poster.toDataURL('image/png');link.click()
 if(android)photoTip.textContent='Find the PNG in Files → Downloads. If needed, move it to Pictures for Gallery.' 
}
function exportFigure(i){
 const art=document.createElement('canvas');art.width=art.height=1200
 const style=data.album[i]||prefs
 preview(art,i,style);openPNG(puzzles[i][0],art,themes[style.theme])
}
printFigure.onclick=()=>exportFigure(data.level)
