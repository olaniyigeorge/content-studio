import {createServer} from 'vite'
import {render} from './render.mjs'
import {parse} from '../src/script.ts'
import {mkdir,rename,unlink,writeFile,mkdtemp, rmdir} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {randomUUID} from 'node:crypto'

await mkdir('renders',{recursive:true})
const jobs=new Map()
let active=null
const port=5197
const url='http://127.0.0.1:'+port+'/'
const server=await createServer({server:{port,host:'127.0.0.1',strictPort:true,watch:{ignored:['**/renders/**']}},plugins:[{
 name:'daybreak-video',configureServer(s){
  s.middlewares.use('/api/render',async(req,res)=>{
   const json=(data,status=200)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data))}
   if(req.headers.host!=='127.0.0.1:'+port || (req.method!=='GET'&&req.headers.origin!==url.slice(0,-1)))return json({error:'Local requests only'},403)
   const id=req.url.slice(1), job=jobs.get(id)
   if(req.method==='GET')return job?json(job):json({error:'Unknown render'},404)
   if(req.method==='DELETE'&&active?.id===id){active.abort.abort();return json({cancelled:true})}
   if(req.method!=='POST'||req.headers['content-type']!=='application/json')return json({error:'Invalid request'},400)
   if(active)return json({error:'Another export is running.'},409)
   try{
     let body=''
     req.setEncoding('utf8')
     for await(const part of req){body+=part;if(body.length>46500000)throw Error('Script too long')}
     const {source,width,score,name,recording}=JSON.parse(body)
     if(typeof source!=='string'||source.length>50000)throw Error('Script too long')
     if(recording&&(typeof recording!=='string'||recording.length>46080000))throw Error('Recording too long')
     const shots=parse(source)
     if(active)return json({error:'Another export is running.'},409)
     const id=randomUUID(),abort=new AbortController()
     const slug=String(name).replace(/[^a-z0-9]+/gi,'-').slice(0,42)||'film'
     const file='renders/'+slug+'-'+id.slice(0,8)+'.mp4',tmp='renders/.tmp-'+id+'.mp4'
     const status={id,progress:0}
     if(jobs.size>=20)jobs.delete(jobs.keys().next().value)
     jobs.set(id,status);active={id,abort}
     json(status)
     let track,dir
     Promise.resolve().then(async()=>{
       if(recording){
        dir=await mkdtemp(join(tmpdir(),'daybreak-'))
        track=join(dir,'voice.pcm')
        await writeFile(track,Buffer.from(recording,'base64'),{mode:0o600})
       }
       await render({url,shots,file:tmp,track,width:width===1920?1920:1280,score:!!score,progress:p=>status.progress=p,signal:abort.signal})
     })
       .then(async()=>{await rename(tmp,file);status.file=file})
       .catch(async e=>{status.error=e.message;await unlink(tmp).catch(()=>{})})
       .finally(async()=>{
          active=null
          if(track)await unlink(track).catch(()=>{})
          if(dir)await rmdir(dir).catch(()=>{})
       })
   }catch(e){json({error:e.message},400)}
  })
 }
}]})
await server.listen()
server.printUrls()
