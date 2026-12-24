import { chromium } from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {writeFile,readFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {parse,example,duration} from '../src/script.ts'
import {createServer} from 'vite'

export async function render({url,shots,width=1280,file='renders/lagos.mp4',stills=false,score=true,track,progress=()=>{},signal}){
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-background-timer-throttling']})
 let encoder,errors=''
 try{
  const page=await browser.newPage({viewport:{width:1440,height:940}})
  page.on('pageerror',e=>console.error(e))
  page.on('console',m=>{if(m.type()==='error')console.error(m.text())})
  await page.goto(url+'?render')
  await page.waitForFunction(()=>!!window.film)
  await page.evaluate(({shots,width})=>{window.shots=shots;window.film.resize(width)}, {shots,width})
  const frame=async time=>Buffer.from(await page.evaluate(t=>{
    const {film,shots}=window
    film.draw(shots,t)
    return film.canvas.toDataURL('image/jpeg',.95).split(',')[1]
  },time),'base64')
  if(stills){
    let start=0
    for(const [i,shot] of shots.entries()){
      for(const u of [.04,.93])await writeFile('renders/test-'+i+'-'+u+'.jpg',await frame(start+u*shot.seconds))
      start+=shot.seconds
    }
    return
  }
  const fps=24,total=Math.round(duration(shots)*fps)
  const audio=score?['-stream_loop','-1','-i','public/score.mp3']:[]
  if(track)audio.push('-f','s16le','-ar','24000','-ac','1','-i',track)
  const fade='afade=t=out:st='+Math.max(0,total/fps-1)+':d=1'
  if(track&&score)audio.push('-filter_complex','[1:a]volume=0.36[bed];[bed][2:a]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.96,'+fade+'[mix]','-map','0:v','-map','[mix]')
  else if(track||score)audio.push('-af','apad,'+fade)
  if(track||score)audio.push('-c:a','aac','-b:a','192k')
  encoder=spawn('ffmpeg',['-hide_banner','-loglevel','error','-n','-f','image2pipe','-framerate','24','-vcodec','mjpeg','-i','pipe:0',...audio,'-t',String(total/fps),'-c:v','libx264','-preset','fast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',file])
  encoder.stderr.on('data',chunk=>errors+=chunk)
  encoder.stdin.on('error',err=>errors+=err.message)
  const done=once(encoder,'close').catch(e=>{errors=e.message;return [1]})
  for(let i=0;i<total;i++){
    if(signal?.aborted)throw Error('Cancelled')
    if(errors||encoder.exitCode!==null)throw Error(errors||'Encoder closed')
    const buf=await frame(i/fps)
    if(!encoder.stdin.write(buf))await once(encoder.stdin,'drain')
    progress((i+1)/total)
  }
  encoder.stdin.end()
  const [code]=await done
  if(code!==0)throw Error(errors||'FFmpeg failed')
 }finally{encoder?.kill();await browser.close()}
}

if(import.meta.url===pathToFileURL(process.argv[1]).href){
 const args=process.argv.slice(2)
 const input=args.find(a=>a.endsWith('.txt'))
 const shots=parse(input?await readFile(input,'utf8'):example)
 const server=await createServer({server:{host:'127.0.0.1',port:5196,hmr:false,watch:null}})
 await server.listen()
 try{
  let last=0
  await render({url:server.resolvedUrls.local[0],shots,stills:args.includes('--stills'),width:args.includes('--hd')?1920:1280,
   file:args.find(a=>a.endsWith('.mp4'))||'renders/lagos.mp4',
   progress:p=>{if(p>=last+.049||p===1){console.log(Math.round(p*100)+'%',new Date().toTimeString());last=p}}})
 }finally{await server.close()}
}
