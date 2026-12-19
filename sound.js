// XTYL33, paper4.wav, CC0. https://freesound.org/people/XTYL33/sounds/68223/
let audio,outputGain,clip,decoding
const fallback=new Audio('./fold.wav')
fallback.preload='auto'
let noticeTimer
function clearNotice(){
 clearTimeout(noticeTimer)
 soundNote.hidden=true
 soundNote.textContent=''
}
menu.addEventListener('close',clearNotice)
function audioNotice(){
 if(!menu.open)return
 clearNotice()
 soundNote.hidden=false
 noticeTimer=setTimeout(clearNotice,3000)
 soundNote.textContent='Check media volume and Silent Mode, then tap Try folding sound.'
}
function prepareAudio(){
 if(data.mute)return
 try{
  if(navigator.audioSession)navigator.audioSession.type='playback'
 }catch{}
 try{
  if(!audio||audio.state==='closed'){
   const AudioEngine=window.AudioContext||window.webkitAudioContext
   audio=new AudioEngine()
   outputGain=audio.createGain()
   outputGain.gain.value=.84
   outputGain.connect(audio.destination)
   const unlock=audio.createBufferSource()
   unlock.buffer=audio.createBuffer(1,1,audio.sampleRate)
   unlock.connect(outputGain);unlock.start()
  }
  if(audio.state!=='running')audio.resume().catch(audioNotice)
  if(!decoding&&!clip){
   decoding=fetch('./fold.wav').then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()})
    .then(bytes=>audio.decodeAudioData(bytes)).then(decoded=>{
     // Lift the quiet rustles while softly limiting the loudest peaks.
     const values=decoded.getChannelData(0)
     for(let i=0;i<values.length;i++)values[i]=Math.tanh(values[i]*4.6)
     clip=decoded
    }).catch(()=>{decoding=null})
  }
 }catch{audioNotice()}
}
function rustle(){
 if(data.mute)return
 prepareAudio()
 if(!clip||audio.state!=='running'){
  fallback.currentTime=0
  fallback.play().catch(audioNotice)
  return
 }
 const node=audio.createBufferSource()
 node.buffer=clip;node.playbackRate.value=.97+Math.random()*.06
 node.connect(outputGain);node.start()
}
function melody(won){
 if(data.mute)return
 prepareAudio()
 if(!audio)return
 const notes=won?[523.25,659.25,784,1046.5]:[349,261.63]
 notes.forEach((hz,i)=>{
  const start=audio.currentTime+i*.125+(won?.12:0)
  const note=audio.createOscillator(),gain=audio.createGain()
  note.type=won?'sine':'triangle';note.frequency.value=hz
  gain.gain.setValueAtTime(.0001,start)
  gain.gain.exponentialRampToValueAtTime(.25,start+.015)
  gain.gain.exponentialRampToValueAtTime(.0001,start+(won?.6:.28))
  note.connect(gain).connect(outputGain);note.start(start);note.stop(start+.65)
 })
}
function updateSound(){
 sound.textContent=data.mute?'♪ ×':'♫'
 toggleSound.textContent=data.mute?'Sound · Off':'Sound · On'
 if(outputGain)outputGain.gain.value=data.mute?0:.84
 if(data.mute)fallback.pause()
}
function toggleAudio(){
 clearNotice();data.mute=!data.mute;updateSound();save()
 if(!data.mute)rustle()
}
sound.onclick=toggleSound.onclick=toggleAudio
testSound.onclick=()=>{
 clearNotice();data.mute=false;updateSound();save();rustle()
}
for(const event of ['pointerdown','touchend','click'])document.addEventListener(event,prepareAudio,{capture:true,passive:true})
