export const views = ['Lagoon','Skyline','Bridge','Rooftop','Portrait'] as const
export type View = typeof views[number]
export type Shot = { view: View; seconds:number; action:string; caption:string; zoom:number; pan:number; reverse:boolean; locked:boolean; light:'Dawn'|'Dusk'|'Blue hour' }
export const example = `[5s Lagoon] The sun rises over the Atlantic as the camera skims the water.
[5s Skyline] Fly toward the towers of Victoria Island.
[5s Bridge] Follow the morning traffic across the bridge.
[5s Rooftop] A young man stands above the city, looking out over the lagoon.
[5s Portrait] Push in behind him as the skyline catches the light.
Narrator: Every morning, twenty million dreams wake up in this city.`
export function parse(source:string):Shot[]{
  const shots:Shot[]=[]
  for (let line of source.split(/\r?\n/).map(l=>l.trim()).filter(Boolean)){
    if(/^#/.test(line))continue
    if(/^(narrator|caption|vo)\s*:/i.test(line)){
      if(!shots.length)throw Error("Put a shot before the first caption.")
      if(shots.at(-1)!.caption)throw Error('Use one caption per shot.')
      shots.at(-1)!.caption=line.substring(line.indexOf(':')+1).trim().replace(/^["“]|["”]$/g,'')
      if(shots.at(-1)!.caption.length>170)throw Error('Keep captions to 170 characters or fewer.')
      continue
    }
    const tag=line.match(/^\[([^\]]+)\]\s*/)
    if(line.startsWith('[')&&!tag)throw Error('Close the shot directions with ].')
    const dir=tag?.[1]||''
    line=line.slice(tag?.[0].length||0)
    const tokens=dir.toLowerCase().split(/\s+/)
    const duration=tokens.find(t=>/^[-.\d]+s$/i.test(t))
    const seconds=duration?Number(duration.slice(0,-1)):5
    const unknown=tokens.find(t=>t && !/^(?:[\d.-]+s|blue|hour|dawn|dusk|night|forward|reverse|locked|(?:zoom|pan)=-?[\d.]+)$/.test(t)&&!views.some(v=>v.toLowerCase()===t))
    if(unknown)throw Error('Unknown direction “'+unknown+'”. Use a view, duration, light, direction, pan or zoom.')
    if(!Number.isFinite(seconds)||seconds<1||seconds>30)throw Error('Use a duration of 1 to 30 seconds per shot.')
    const view=views.find(v=>tokens.some(t=>t.toLowerCase()===v.toLowerCase()))||
      (/portrait|close[ -]?up|shoulder/i.test(line)?'Portrait':/roof|stands?|balcony/i.test(line)?'Rooftop':/bridge|traffic|cars?|bus(es)?\b/i.test(line)?'Bridge':/skyline|towers?|aerial|city|island/i.test(line)?'Skyline':/sun|ocean|water|lagoon|sea|wave/i.test(line)?'Lagoon':undefined)
    if(!view)throw Error('Choose a view for “'+line.slice(0,38)+'” with a tag like [5s Lagoon].')
    const opt=(key:string,d:number,min:number,max:number)=>{
      const n=Number(tokens.find(t=>t.startsWith(key+'='))?.split('=')[1]??d)
      if(!Number.isFinite(n)||n<min||n>max)throw Error(key+' must be between '+min+' and '+max)
      return n
    }
    const light=/blue|night/i.test(dir)?'Blue hour':/dusk/i.test(dir)?'Dusk':/dawn/i.test(dir)?'Dawn':/blue hour|night/i.test(line)?'Blue hour':/dusk|sunset/i.test(line)?'Dusk':'Dawn'
    shots.push({view,seconds,action:line||view,caption:'',zoom:opt('zoom',100,80,160),pan:opt('pan',0,-25,25),locked:/locked/i.test(dir)||(!/forward|reverse/i.test(dir)&&/locked|static|fixed camera/i.test(line)),reverse:/reverse/i.test(dir)||(!/forward/i.test(dir)&&/pull back|retreat/i.test(line)),light})
  }
  if(!shots.length||shots.length>24)throw Error('Write between 1 and 24 shots.')
  return shots
}
export function serialize(shots:Shot[]){
  return shots.map(s=>'['+s.seconds+'s '+s.view+' '+s.light.replace(' hour','')+(s.locked?' locked':s.reverse?' reverse':' forward')+(s.pan?' pan='+s.pan:'')+(s.zoom!==100?' zoom='+s.zoom:'')+'] '+s.action+(s.caption?'\nNarrator: '+s.caption:'')).join('\n')
}
export const duration=(shots:Shot[])=>shots.reduce((total,s)=>total+s.seconds,0)
export function locate(shots:Shot[],t:number){
  let i=0
  while(i<shots.length-1 && t+1e-8>=shots[i].seconds){ t-=shots[i++].seconds }
  return {i,shot:shots[i],u:Math.max(0,Math.min(1,t/shots[i].seconds))}
}
