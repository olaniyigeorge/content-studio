import './studio.css'
import {createElement, Play,Pause,SkipBack,SkipForward,Volume2,VolumeX,Maximize,Minimize,ArrowUpFromLine,FilePenLine,
  Plus,SlidersHorizontal,X,Check,Film,Music2,Download,Trash2,Clapperboard,Undo2,Redo2,Copy,ChevronDown,ChevronUp,RefreshCw,Clock3,MonitorPlay,Mic} from 'lucide'
import {example,parse,serialize,duration,locate,views,type Shot} from './script'
import type {makeFilm} from './film'
const $=(id:string)=>document.getElementById(id)!
const inp=(id:string)=>$(id) as HTMLInputElement
const icon=(i:typeof Play,size=16)=>createElement(i,{width:size,height:size,'stroke-width':1.8}).outerHTML
const button=(id:string,i:typeof Play,title:string)=>'<button id="'+id+'" class="icon" title="'+title+'" aria-label="'+title+'">'+icon(i)+'</button>'
const pad=(n:number)=>String(n).padStart(2,'0')
const clock=(t:number)=>pad(Math.floor(t/60))+':'+pad(Math.floor(t)%60)
const key='daybreak-v1'
const filter=(str:string)=>str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
function download(name:string,source:string){
 const url=URL.createObjectURL(new Blob([source],{type:'text/plain'}))
 const a=document.createElement('a');a.download=name;a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
}
export function studio(film:ReturnType<typeof makeFilm>){
 let shots=parse(example),name='Lagos, 6:30 AM',score=true
 try{
   const saved=JSON.parse(localStorage.getItem(key)||'null')
   if(saved){shots=parse(saved.source);name=saved.name;score=saved.score}
 }catch{}
 let time=0,playing=false,origin=0,current=-1,editing=false
 const audio=new Audio('/score.mp3');audio.loop=true
 const voice=new Audio()
 let recording='',trackName=''
 const undo:string[]=[],redo:string[]=[]
 const cache=new Map<string,string>()
 $('app').innerHTML=`
 <header><div class="brand"><img src="/favicon.svg" width="29" alt="">Daybreak</div>
 <div class="line"></div><input aria-label="Film title" id="name" maxlength="52" title="Rename film"><span class="grow"></span>
 <small id="saved">${icon(Check,14)} Saved locally</small>
 ${button('undo',Undo2,'Undo shot edit')}${button('redo',Redo2,'Redo shot edit')}
 <button id="export" class="primary">${icon(ArrowUpFromLine)} Export video</button></header>
 <main>
 <aside><div class="bar"><strong>${icon(Clapperboard,18)} Shots <em id="count"></em></strong><button class="sub" id="script">${icon(FilePenLine,14)} Edit script</button></div>
 <div id="cards"></div><button id="add">${icon(Plus)} Add shot</button></aside>
 <section class="viewer"><div class="bar"><strong id="shotname"></strong>
 <div class="grow"></div><small>16:9 &nbsp; · &nbsp; 24 fps</small><button class="sub" id="edit">${icon(SlidersHorizontal,15)} Shot settings</button></div>
 <div id="screen"><div id="stage"></div>
 <div class="transport"><div class="time"><b id="now"></b><span>/</span><span id="length"></span></div>
 <div class="center">${button('back',SkipBack,'Previous shot')}${button('play',Play,'Play or pause (Space)')}${button('next',SkipForward,'Next shot')}</div>
 <div class="right">${button('volume',Volume2,'Include or mute score')}${button('full',Maximize,'Toggle fullscreen')}</div></div></div>
 <form id="settings" hidden>
 <label>View<select id="view">${views.map(v=>'<option>'+v+'</option>').join('')}</select></label>
 <label>Light<select id="light"><option>Dawn</option><option>Dusk</option><option>Blue hour</option></select></label>
 <label>Length (s)<input id="seconds" type="number" min="1" max="30" step=".1"></label>
 <label>Zoom <output id="z"></output><input id="zoom" type="range" min="80" max="160"></label>
 <label>Pan<input id="pan" type="range" min="-25" max="25"></label>
 <label>Motion<select id="reverse"><option>Forward</option><option>Reverse</option><option>Locked</option></select></label>
 <label class="caption">Caption<input id="caption" maxlength="170" placeholder="Optional line of text"></label>
 <div class="actions">${button('up',ChevronUp,'Move earlier')}${button('down',ChevronDown,'Move later')}${button('copy',Copy,'Duplicate shot')}${button('delete',Trash2,'Delete shot')}<button id="done" class="sub">Done</button></div>
 </form>
 </section></main>
 <footer>
 <div class="bar"><strong>${icon(Film)} Timeline</strong><small id="summary"></small><button id="voice" class="sub">${icon(Mic,13)} Voice-over</button><span class="grow"></span><small>${icon(Clock3,14)} <span id="duration"></span></small></div>
 <div class="tracks"><div class="labels">${icon(MonitorPlay)}${icon(Music2)}</div><div id="scrub" tabindex="0" role="slider" aria-label="Playhead"><div id="ticks"></div><div id="clips"></div><div id="music"><span>${icon(Music2,12)} First light</span></div><div id="needle"></div></div></div>
 </footer>
 <dialog id="dialog"><div class="bar"><strong id="title"></strong>${button('close',X,'Close')}</div><div id="content"></div></dialog>`
 inp('name').value=name
 $('stage').append(film.canvas)
 const dialog=$('dialog') as HTMLDialogElement
 const total=()=>duration(shots)
 const start=(i:number)=>duration(shots.slice(0,i))
 function save(){
   try{localStorage.setItem(key,JSON.stringify({name,score,source:serialize(shots)}))}
   catch{$('saved').textContent='Unsaved'}
   inp('undo').disabled=!undo.length;inp('redo').disabled=!redo.length
 }
 function sound(){
  $('volume').innerHTML=icon(score?Volume2:VolumeX,19)
  $('music').classList.toggle('muted',!score)
  audio.volume=recording?.36:1
  if(playing&&recording&&time<voice.duration){voice.currentTime=time;voice.play().catch(()=>{})}
  else voice.pause()
  if(score&&playing){audio.currentTime=time%25;audio.play().catch(()=>{})}
  else audio.pause()
 }
 function settings(){
   const shot=shots[current]
   for(const id of ['view','seconds','zoom','pan','caption','light'] as const)inp(id).value=String(shot[id])
   $('z').textContent=shot.zoom+'%'
   inp('reverse').value=shot.locked?'Locked':shot.reverse?'Reverse':'Forward'
   inp('up').disabled=current===0;inp('down').disabled=current===shots.length-1
   inp('delete').disabled=shots.length===1
   inp('copy').disabled=inp('add').disabled=shots.length>=24
 }
 function paint(){
   const {shot,i}=locate(shots,time)
   if(i!==current){
    current=i
    $('shotname').innerHTML='<em>'+pad(i+1)+'</em>'+shot.view
    document.querySelectorAll('#cards button,#clips div').forEach(el=>el.classList.toggle('selected',el.getAttribute('data-i')===String(i)))
    const card=$('cards').children[i] as HTMLElement
    if(window.innerWidth>740 && (card.offsetTop<$('cards').scrollTop||card.offsetTop+card.offsetHeight>$('cards').clientHeight+$('cards').scrollTop))card.scrollIntoView({block:'nearest'})
    settings()
   }
   $('now').textContent=clock(time)+':'+pad(Math.floor(time*24+1e-5)%24)
   $('needle').style.left=time/total()*100+'%'
   $('scrub').setAttribute('aria-valuenow',time.toFixed(2))
   film.draw(shots,time)
 }
 function pause(){
   playing=false;audio.pause();voice.pause();$('play').innerHTML=icon(Play,20)
 }
 function seek(t:number){
   time=Math.min(total(),Math.max(0,t));origin=performance.now()-time*1000;paint()
   if(playing)sound()
 }
 function tick(){
   if(!playing)return
   const t=(performance.now()-origin)/1000
   if(t>=total()){pause();seek(total());return}
   if(Math.floor(t*24)!==Math.floor(time*24)){time=t;paint()}
   requestAnimationFrame(tick)
 }
 function toggle(){
   if(playing){pause();return}
   if(time>=total())time=0
   origin=performance.now()-time*1000;playing=true;sound()
   $('play').innerHTML=icon(Pause,20);requestAnimationFrame(tick)
 }
 function rebuild(){
   current=-1;save()
   $('count').textContent=pad(shots.length)
   $('length').textContent=clock(total())
   $('duration').textContent=total().toFixed(1)+' s'
   $('summary').textContent=shots.length+(shots.length===1?' shot':' shots')
   $('scrub').setAttribute('aria-valuemax',String(total()))
   $('cards').innerHTML=shots.map((s,i)=>`<button data-i="${i}">
    <div><em>${pad(i+1)}</em><b>${s.view}</b><small>${s.seconds}s</small></div>
    <p>${filter(s.action)}</p>${s.caption?'<q>'+filter(s.caption)+'</q>':''}</button>`).join('')
   Array.from($('cards').children).forEach((e,i)=>(e as HTMLElement).onclick=()=>{pause();seek(start(i))})
   $('ticks').innerHTML=Array.from({length:6},(_,i)=>'<span>'+(total()<5?(total()*i/5).toFixed(1)+'s':clock(total()*i/5))+'</span>').join('')
   $('clips').innerHTML=shots.map((s,i)=>{
     const key=JSON.stringify([s.view,s.light,s.pan,s.zoom,s.reverse,s.locked,s.action])
     if(!cache.has(key)){
       film.draw([{...s,caption:''}],s.seconds*.53)
       const thumb=document.createElement('canvas');thumb.width=256;thumb.height=144
       thumb.getContext('2d')!.drawImage(film.canvas,0,0,256,144)
       if(cache.size>60)cache.clear()
       cache.set(key,thumb.toDataURL('image/jpeg',.86))
     }
     return `<div data-i="${i}" style="flex:${s.seconds};background-image:linear-gradient(transparent 30%,#0a0b10cf),url(${cache.get(key)})"><b>${pad(i+1)} &nbsp; ${s.view}</b></div>`
   }).join('')
   $('music').style.backgroundSize=(25/total()*100)+'% 95%'
   seek(time)
 }
 function replace(next:Shot[],i=0,record=true){
   pause()
   if(record){undo.push(serialize(shots));if(undo.length>50)undo.shift();redo.length=0}
   shots=next;time=start(i);rebuild()
 }
 function edit(move:number,kind='move'){
   const next=shots.slice(),i=current
   if(kind==='copy')next.splice(i+1,0,{...shots[i]})
   else if(kind==='delete')next.splice(i,1)
   else next.splice(i+move,0,next.splice(i,1)[0])
   replace(next,Math.min(i+move,next.length-1))
 }
 $('name').onchange=()=>{name=inp('name').value.trim()||'Untitled';inp('name').value=name;save()}
 $('play').onclick=toggle
 $('back').onclick=()=>seek(start(time-start(current)>.35?current:Math.max(0,current-1)))
 $('next').onclick=()=>seek(start(current+1))
 $('volume').onclick=()=>{score=!score;sound();save()}
 $('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():$('screen').requestFullscreen()
 document.onfullscreenchange=()=>$('full').innerHTML=icon(document.fullscreenElement?Minimize:Maximize)
 $('scrub').onpointerdown=e=>{pause();$('scrub').setPointerCapture(e.pointerId);drag(e)}
 function drag(e:PointerEvent){const r=$('scrub').getBoundingClientRect();seek((e.clientX-r.left)*total()/r.width)}
 $('scrub').onpointermove=e=>{if($('scrub').hasPointerCapture(e.pointerId))drag(e)}
 document.onkeydown=e=>{
  if(dialog.open||/INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement).tagName))return
  if(e.code==='Space'){e.preventDefault();toggle()}
  if(['ArrowLeft','ArrowRight'].includes(e.code)){e.preventDefault();pause();seek(time+(e.code==='ArrowLeft'?-1:1)/24)}
 }
 $('undo').onclick=()=>{if(undo.length){redo.push(serialize(shots));replace(parse(undo.pop()!),0,false)}}
 $('redo').onclick=()=>{if(redo.length){undo.push(serialize(shots));replace(parse(redo.pop()!),0,false)}}
 function setEdit(on:boolean){
   editing=on;$('settings').hidden=!on;$('edit').classList.toggle('active',on)
 }
 $('edit').onclick=()=>{pause();setEdit(!editing)}
 $('settings').onclick=e=>{if((e.target as HTMLElement).closest('button'))e.preventDefault()}
 $('settings').onsubmit=e=>e.preventDefault()
 $('done').onclick=()=>setEdit(false)
 $('up').onclick=()=>edit(-1);$('down').onclick=()=>edit(1)
 $('copy').onclick=()=>edit(1,'copy');$('delete').onclick=()=>edit(0,'delete')
 $('add').onclick=()=>{replace([...shots,...parse('[5s Lagoon] Glide over the lagoon.')],shots.length);setEdit(true)}
 $('settings').onchange=()=>{
   if(!inp('seconds').checkValidity()||!inp('seconds').value){settings();return}
   const next=shots.slice()
   const i=current,t=time-start(i)
   next[i]={...shots[i],view:inp('view').value as Shot['view'],light:inp('light').value as Shot['light'],seconds:+inp('seconds').value,
    pan:+inp('pan').value,zoom:+inp('zoom').value,locked:inp('reverse').value==='Locked',reverse:inp('reverse').value==='Reverse',caption:inp('caption').value.trim()}
   replace(next,i);seek(start(i)+Math.min(t,shots[i].seconds-.05))
 }
 for(const id of ['zoom','pan'])$(id).oninput=()=>{
   pause();$('z').textContent=inp('zoom').value+'%'
   const sample=shots.slice();sample[current]={...shots[current],[id]:+inp(id).value};film.draw(sample,time)
 }
 function modal(title:string,html:string){
   pause();$('title').textContent=title;$('content').innerHTML=html;dialog.showModal()
 }
 $('close').onclick=()=>dialog.close()
 $('script').onclick=()=>{
   modal('Edit script',`<p>Write one shot per line. Use a tag like <code>[5s Bridge]</code> or name a view in the action. Try <code>[4s Bridge dusk locked]</code> with “empty road” or “no birds”. Add <code>Caption:</code> on a new line for on-screen text.</p><div class="tags">${views.map(v=>'<button class="sub">'+v+'</button>').join('')}</div>
   <textarea spellcheck="false" id="source" maxlength="35000" aria-label="Script"></textarea><p class="error" id="error"></p>
   <div class="row"><button class="sub" id="reset">${icon(RefreshCw,13)} Example</button><button id="save" class="sub">${icon(Download,14)} Save TXT</button><span class="grow"></span><button class="primary" id="apply">Apply script</button></div>`)
   const textarea=$('source') as HTMLTextAreaElement
   textarea.value=serialize(shots)
   $('reset').onclick=()=>textarea.value=example
   document.querySelectorAll<HTMLButtonElement>('.tags button').forEach(b=>b.onclick=()=>{textarea.value+='\n[5s '+b.textContent+'] ';textarea.focus();textarea.selectionStart=textarea.value.length})
   $('save').onclick=()=>download(name+'.txt',textarea.value)
   $('apply').onclick=()=>{try{replace(parse(textarea.value));dialog.close()}catch(e){$('error').textContent=(e as Error).message}}
 }
 $('voice').onclick=()=>{
   modal('Voice-over',`<p>Import a recording to start at the beginning of the film. Daybreak lowers the music under the voice. The recording stays in this tab until you remove it or reload.</p>
    <p id="track"></p><div class="row"><button class="primary" id="choose">Choose audio</button>
    <input hidden type="file" id="audio-file" accept="audio/*"><button id="remove" class="sub">Remove</button></div>`)
   $('track').textContent=trackName||'MP3, WAV or another format supported by your browser'
   inp('remove').disabled=!recording
   $('remove').onclick=()=>{
     if(voice.src)URL.revokeObjectURL(voice.src)
     recording=trackName='';voice.removeAttribute('src');$('voice').classList.remove('active');sound();dialog.close()
   }
   $('choose').onclick=()=>inp('audio-file').click()
   $('audio-file').onchange=async()=>{
     const file=inp('audio-file').files?.[0]
     if(!file)return
     const status=$('track')
     status.textContent='Reading audio…'
     try{
       if(file.size>80000000)throw Error('Choose a file smaller than 80 MB.')
       const context=new OfflineAudioContext(1,1,24000)
       const data=await context.decodeAudioData(await file.arrayBuffer())
       if(data.duration>720)throw Error('Choose up to 12 minutes of audio.')
       const pcm=new Int16Array(data.length)
       for(let i=0;i<data.numberOfChannels;i++){
        const channel=data.getChannelData(i)
        for(let j=0;j<pcm.length;j++)pcm[j]+=Math.max(-1,Math.min(1,channel[j]))*32767/data.numberOfChannels
       }
       const bytes=new Uint8Array(pcm.buffer)
       let encoded=''
       for(let i=0;i<bytes.length;i+=24576)encoded+=btoa(String.fromCharCode(...bytes.subarray(i,i+24576)))
       if(!dialog.open||!status.isConnected)return
       if(voice.src)URL.revokeObjectURL(voice.src)
       voice.src=URL.createObjectURL(file);voice.load()
       recording=encoded;trackName=file.name+' · '+data.duration.toFixed(1)+'s'
       $('voice').classList.add('active');sound();dialog.close()
     }catch{status.textContent='Choose a playable audio file up to 80 MB and 12 minutes.'}
   }
 }
 let job='',activeDialog=0
 $('export').onclick=()=>{
   modal('Export video',`<p>${filter(name)} &nbsp; · &nbsp; ${total().toFixed(1)} seconds &nbsp; · &nbsp; 24 fps &nbsp; · &nbsp; H.264</p>
   <label>Resolution<select id="size"><option value="1920">Full HD · 1920 × 1080</option><option value="1280">HD · 1280 × 720</option></select></label>
   <p>Includes ${recording?'the voice-over, ':''}${score?'the instrumental score and ':''}any on-screen captions. The MP4 will be saved in the project’s renders folder.</p>
   <div id="result"></div><button class="primary" id="begin">${icon(ArrowUpFromLine)} Render MP4</button>`)
   $('begin').onclick=async()=>{
    const request=++activeDialog
    const result=$('result')
    inp('begin').disabled=true
    result.innerHTML='<progress max="1"></progress><p>Preparing frames…</p>'
    try{
     const response=await fetch('/api/render',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({source:serialize(shots),score,name,recording,width:+inp('size').value})})
     let state=await response.json()
     if(request!==activeDialog){if(state.id)fetch('/api/render/'+state.id,{method:'DELETE'});return}
     job=state.id
     while(!state.file&&!state.error){
       if(!dialog.open||request!==activeDialog)return
       result.querySelector('progress')!.value=state.progress
       result.querySelector('p')!.textContent='Rendering '+Math.round(state.progress*100)+'%'
       await new Promise(r=>setTimeout(r,500))
       state=await (await fetch('/api/render/'+state.id)).json()
     }
     if(state.error)throw Error(state.error)
     result.innerHTML='<p>Saved to '+filter(state.file)+'</p><a class="primary" download href="/'+state.file+'">Download MP4</a>'
     $('begin').hidden=true
    }catch(e){result.textContent=(e as Error).message;if($('begin'))inp('begin').disabled=false}
    finally{if(request===activeDialog)job=''}
   }
 }
 dialog.onclose=()=>{activeDialog++;if(job)fetch('/api/render/'+job,{method:'DELETE'});job=''}
 rebuild();sound()
}
