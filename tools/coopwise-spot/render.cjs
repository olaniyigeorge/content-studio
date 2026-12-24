// 60 frames per second. The score and the edit share a 24-frame beat.
const {createCanvas, loadImage, GlobalFonts, Path2D} = require('@napi-rs/canvas')
const fs = require('node:fs')
const {spawn} = require('node:child_process')
const {once} = require('node:events')
const {join} = require('node:path')
const score = require('./score.cjs')
const {sin, cos, PI, exp, hypot, abs, max, min, pow} = Math
const tau = 2*PI
const W=1920, H=1080, X=W/2, Y=H/2
const paper='#F7F4EC', ink='#0B1712', teal='#096157', gold='#B8892B'
const mint='#83D5B6', deep='#063D36'
const canvas = createCanvas(W,H), c = canvas.getContext('2d')
const mark = new Path2D([...fs.readFileSync(join(__dirname,'coopwise-logo.svg'),'utf8')
  .matchAll(/<path d="([^"]+)"/g)].map(m=>m[1]).join(' '))
for (const [name, family, weight] of [['Headline','stack-sans-notch',700],['Bold','inter',700],['Heavy','inter',900]]) {
  const path = require.resolve('@fontsource/'+family+'/files/'+family+'-latin-'+weight+'-normal.woff2')
  if (!GlobalFonts.registerFromPath(path, name)) throw Error('Missing font '+family)
}
let photos
const clamp = n=>max(0,min(1,n))
const out = n=>1-pow(1-clamp(n),4)
const smooth = n=>clamp(n)**2*(3-2*clamp(n))
const bell = n=>exp(-n*n)
function transform(x,y,k,angle,paint) {
  c.save(); c.translate(x,y); c.scale(k,k); c.rotate(angle); paint(); c.restore()
}
function alpha(a,paint) { c.save(); c.globalAlpha*=clamp(a); paint(); c.restore() }
function bg(color) { c.fillStyle=color; c.fillRect(0,0,W,H) }
function dot(x,y,r,color) {
  c.beginPath(); c.arc(x,y,r,0,tau); c.fillStyle=color; c.fill()
}
function rect(x,y,w,h,r,color) {
  c.beginPath(); c.roundRect(x-w/2,y-h/2,w,h,r)
  if(color) { c.fillStyle=color; c.fill() }
}
function logo(color=paper,h=158,x=X,y=Y) {
  transform(x,y,h/143,0,()=>{c.translate(-52.5,-70);c.fillStyle=color;c.fill(mark)})
}
// Manual tracking keeps the display sizes consistent across canvas backends.
const widths = new Map()
function type(str,x,y,size,color,align='center',font='Bold',tracking=-.051) {
  c.font=size+'px '+font
  c.textAlign='left'; c.textBaseline='alphabetic'
  const key=c.font+str
  if(!widths.has(key)) widths.set(key,Array.from(str,l=>c.measureText(l).width))
  const ws=widths.get(key), gap=tracking*size
  const width=ws.reduce((a,b)=>a+b,0)+gap*(ws.length-1)
  x-=align==='center'?width/2:align==='right'?width:0
  c.fillStyle=color
  Array.from(str).forEach((l,i)=>{c.fillText(l,x,y+size*.355); x+=ws[i]+gap})
  return width
}
function photo(idx,x,y,w,h,r=0,zoom=1,focusX=.5,focusY=.5){
  c.save();rect(x,y,w,h,r);c.clip()
  const scale=max(w/500,h/329)*zoom
  const sx=idx%3*512+6+(500-w/scale)*focusX
  const sy=Math.floor(idx/3)*341+6+(329-h/scale)*focusY
  c.drawImage(photos,sx,sy,w/scale,h/scale,x-w/2,y-h/2,w,h); c.restore()
}
function halftone(color,step,field) {
  c.fillStyle=color
  for(let y=0;y<=H;y+=step) {
    c.beginPath()
    for(let x=0;x<=W;x+=step) {
      const r=field(x,y)*step*.49
      if(r>.48){c.moveTo(x+r,y);c.arc(x,y,r,0,tau)}
    }
    c.fill()
  }
}
function waves(t,color,intensity=1) {
  alpha(.56,()=>halftone(color,14,(x,y)=>{
    const d=abs(y-Y)-505-64*sin(x*.0038+t*4)-38*sin(x*.006-t*2)
    return intensity*(bell(d/65)+.42*bell((d+135)/52))
  }))
}
function intro(f) {
  if(f<9) {
    bg(teal)
    alpha(.56,()=>halftone(paper,14,(x,y)=>{
      const d=hypot(x-X,y-Y)
      return smooth((d-110)/80)*pow(.5+.5*cos(d*.031-f*.45),2)
    }))
    logo(paper,158+18*bell((f-3)/2.4))
  } else if(f<18) {
    bg(ink)
    for(const y of [206,852]) {
      type('CoopWise',X+(y<500?1:-1)*(f-13)*11,y,395,teal,'center','Headline',-.02)
    }
    c.fillStyle=ink
    for(let i=0;i<W;i+=12)c.fillRect(i,0,3,H)
    for(let i=0;i<H;i+=12)c.fillRect(0,i,W,3)
    logo()
  } else if(f<30) {
    bg(ink)

    for(let j=-2;j<=2;j++)for(let i=-5;i<=5;i++){
      let x=X+i*209+(j%2===0?1:-1)*(f-24)*7,y=Y+j*209
      if(!j && !i)continue
      rect(x,y,171,171,42,deep)
      transform(x,y,1,0,()=>{
        const index=(i+j*3+20)%4
        if(index===1) {
          for(let n=0;n<8;n++)transform(0,0,1,n*PI/4,()=>rect(0,26,14,43,7,mint))
        } else if(index===3){
          for(let n=-1.5;n<2;n++)rect(19*n,0,10,78,5,paper)
          transform(0,0,1,-.52,()=>rect(0,0,100,10,5,paper))
        } else type('₦',0,0,109,paper)
      })
    }
    rect(X,Y,214,214,52,teal);logo()
  } else if(f<42) {
    photo(2,X,Y,W,H,0,1.02+(f-30)*.009,.52,.185);logo()
  } else if(f<78) {
    const t=(f-42)/36, d=85*(1-out(t*4))
    bg(paper);waves(t,teal)
    type('Your',X-85-d,Y,168,teal,'right')
    type('ajo.',X+82+d,Y,168,ink,'left')
    logo(teal)
  } else if(f<90) {
    photo(6,X,Y,W,H,0,1.12-(f-78)*.009,.5,.925)
    dot(X,Y,130,ink);logo()
  } else if(f<108) {
    bg(paper)
    alpha(.26,()=>halftone(teal,32,()=>.102))
    for(const sign of [-1,1]) for(let j=-2;j<=2;j++){
      let dx=763-abs(j)*91,dy=197*j
      c.strokeStyle=teal;c.lineWidth=2;c.beginPath()
      c.moveTo(X,Y);c.lineTo(X+sign*225,Y+j*31);c.lineTo(X+sign*465,Y+dy)
      c.lineTo(X+sign*dx,Y+dy);c.stroke()
      const a=((f-90)*.071+.16*(j+2))%1
      const px=dx-a*(dx-105)
      const py=px>=465?dy:px<225?j*31*px/225:j*31+(dy-j*31)*(px-225)/240
      dot(X+sign*px,Y+py,10,gold)
      transform(X+sign*dx,Y+dy,.78+.22*out((f-90)/7),0,()=>{
        dot(0,0,83,teal);dot(0,0,78,paper)
        if(!j || abs(j)===2)photo([1,8,5,1,8][2+j*sign],0,0,143,143,72,1.04,sign===1?.7:.28)
        else type('₦',0,0,88,teal)
      })
    }
    rect(X,Y,285,285,74,teal);logo()
  } else {
    bg(teal)
    const words=['Plan','Invite','Pool','Track','Build','Own','Grow','Repeat']
    words.forEach((s,i)=>{
      const dy=(i-3.5)*119+(i<4?-91:91)+(113-f)*7
      alpha(1.26-abs(dy)/493,()=>type(s,X,Y+dy,108,paper))
    })
    logo()
  }
}
function goal(f) {
  const t=(f-120)/78, night=f<138
  const fg=night?paper:ink, accent=night?mint:teal
  bg(night?ink:paper)
  alpha(.4,()=>halftone(accent,16,(x,y)=>clamp((hypot(x-X,(y-Y)*1.4)-738)/563)))
  const y=182-45*(1-out(t*8))
  type('“Let’s open a',1113,y,144,fg,'right')
  type('shop.',1146,y,144,accent,'left')
  type('”',1511,y,144,fg,'left')
  // The two sides of the goal are connected by streams of contributions.
  for (let j=-2;j<=2;j++) {
    for(let i=0;i<=94;i++){
      let x=(i-47)*19.5
      const a=1-smooth((abs(x)-118)/475)
      dot(X+x,Y+j*(13+66*a),2.7,accent)
    }
  }
  for(let i=0;i<234;i++) {
    const angle=i*2.4+t*1.65
    const r=177+((i*43)%114)+13*sin(angle*11+t*8)+9*cos(angle*5)
    alpha(.84-.52*((i*73)%113)/113,()=>dot(X+r*cos(angle),Y+r*sin(angle),1.2+i%5,accent))
  }
  const loc=X+1160*(smooth(t*1.5)-.5)
  rect(loc,Y,47,47,10,gold);rect(loc,Y,24,24,5,paper)
  dot(X,Y,154+8*bell((t-.33)/.08),teal);logo()
  for (const side of [-1,1]) {
    const x=X+side*(623+72*(1-out(t*7)))
    c.save();c.shadowBlur=48;c.shadowOffsetY=25;c.shadowColor='#001B193B'
    rect(x,Y,428,292,38,teal);c.restore()
    if(side===1 && night) {
      rect(x,Y,428,292,38,paper)
      // A miniature shop sketch gives way to the real storefront.
      c.lineWidth=8;c.strokeStyle=teal;c.lineJoin='round'
      rect(x,Y+26,220,131,7);c.stroke()
      rect(x+48,Y+39,66,102,3);c.stroke()
      rect(x-50,Y+22,74,65,3);c.stroke()
      for(let j=-2;j<=2;j++){
        const left=x+47*j-23.5
        c.beginPath();c.moveTo(left,Y-28);c.lineTo(x+40*j-20,Y-93)
        c.lineTo(x+40*j+20,Y-93);c.lineTo(left+47,Y-28)
        c.arc(left+23.5,Y-28,23.5,0,PI)
        c.fillStyle=j%2?paper:teal;c.fill();c.stroke()
      }
    } else photo(side<0?5:4,x,Y,428,292,37,1.007+.055*t)
    type(side<0?'Our group':'Our shop',x,795,64,side<0?accent:fg)
  }
}
function marquee(f){
  bg(teal)
  const s=f-207
  for (let j=0;j<4;j++) {
    let str=j%2?'BUILD TOGETHER':'POOL FUNDS'
    let x=X+(j%2?1:-1)*s*23
    let y=[97,324,759,985][j]
    const fill=j%2?paper:deep
    const w=type(str,x,y,229,fill,'center','Heavy',-.042)+61
    for(const d of [-1,1])type(str,x+d*w,y,229,fill,'center','Heavy',-.042)
  }
  logo()
}
function gallery(f) {
  bg(paper)
  const t=(f-228)/30
  const ids=[[6,4,1,2,0,5,7],[7,3,8,-1,5,4,0],[4,0,2,7,6,3,1]]
  for (let j=0;j<3;j++)for(let i=-3;i<=3;i++){
    const offset=j===1?0:(j===0?1:-1)*(t-.5)*508
    const x=X+i*494+offset,y=Y+(j-1)*353
    if(x<-237||x>W+237)continue
    const idx=ids[j][i+3]
    const corners=(i+j)%2===0?[24,140,24,24]:[140,24,24,24]
    if(idx<0){rect(x,y,472,331,29,teal);logo()}
    else photo(idx,x,y,472,331,corners,1.04+.05*t)
  }
}
function split(f){
  const night=f>=300, t=(f-(night?300:258))/42
  const accent=night?teal:paper
  bg(night?ink:teal)
  alpha(night?.93:.44,()=>halftone(accent,15,(x,y)=>{
    let d=min(hypot(x-1782,y-31),hypot(x-120,y-1050))
    return smooth((442-d)/207)*(.5+.5*cos(.038*d-5*t))**2
  }))
  const slide=89*(1-out(t*5))
  type(night?'Own':'Pool',94-slide,222,304,paper,'left')
  type(night?'together.':'funds.',1818+slide,828,298,paper,'right')
  for(let i=-80;i<=80;i++) {
    if(abs(i)<10)continue
    const v=bell((abs(i)-80*t-8)/6)
    alpha(.4+v,()=>rect(X+i*12,Y,3+6*v,4+14*v,1.5,paper))
  }
  logo(night?mint:paper)
}
// Radial weave based on the curved silhouette of a thread spool.
function bloom(f) {
  const t=(f-342)/30
  bg(ink)
  alpha(.56,()=>halftone(teal,16,(x,y)=>clamp(1-hypot(x-X,y-Y)/850)))
  const inks=[paper,'#BBE4CB',mint,'#36A68D',teal,deep]
  for (let i=5;i>=0;i--) {
    const r=(132+i*91)*(.8+.2*out(t*3)+1.18*smooth((t-.58)*2.38))
    const count=12+i*3
    const angle=(i%2?-1:1)*(t*.51+.07*i)
    const size=r*tau/count*.96
    for(let j=0;j<count;j++) {
      transform(X,Y,1,angle+tau*j/count,()=>{
        c.translate(0,-r);c.rotate(.15+t*.48)
        c.beginPath();c.moveTo(-size*.53,0)
        c.quadraticCurveTo(-size*.43,-size*.66,size*.53,-size*.48)
        c.quadraticCurveTo(size*.37,size*.41,-size*.53,size*.45)
        c.closePath();c.fillStyle=inks[i];c.fill()
      })
    }
  }
  logo()
}
function end(f) {
  bg(teal)
  const t=(f-372)/60
  if(t<.8)waves(t,paper,1-smooth(t/.8))
  const a=out((f-378)/29)
  const dx=413*a
  const y=Y-4
  c.save(); c.beginPath(); c.rect(X-dx+92,0,820*a,H);c.clip()
  type('CoopWise',X-dx+105-108*(1-a),y,158,paper,'left','Headline',-.013)
  c.restore()
  logo(paper,158,X-dx,y)
  alpha(smooth((f-518)/46),()=>bg('#000000'))
}
function render(f) {
  if(f<120)intro(f)
  else if(f<198)goal(f)
  else if(f<216)marquee(f)
  else if(f<228){photo(3,X,Y,W,H,0,1+(f-216)*.01);dot(X,Y,127,teal);logo()}
  else if(f<258)gallery(f)
  else if(f<342)split(f)
  else if(f<372)bloom(f)
  else end(f)
}
async function main(){
  photos=await loadImage(join(__dirname,'atelier.png'))
  c.imageSmoothingQuality='high'
  if(process.argv[2]==='proof'){
    const sheet=createCanvas(1440,1620), ctx=sheet.getContext('2d')
    ;[3,13,24,34,60,85,101,113,129,167,209,220,242,280,319,357,387,460].forEach((f,i)=>{
      render(f); ctx.drawImage(canvas,i%3*480,Math.floor(i/3)*270,480,270)
    })
    fs.writeFileSync(process.argv[3],sheet.toBuffer('image/png'))
    return
  }
  const ff=spawn('ffmpeg',[
    '-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1920x1080','-r','60','-i','pipe:0',
    '-f','f32le','-ar','48000','-ac','2','-i','pipe:3',
    '-vf','scale=out_color_matrix=bt709,format=yuv420p,setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
    '-c:v','libx264','-threads','5','-preset','fast','-crf','15','-c:a','aac','-b:a','256k','-movflags','+faststart',
    join(__dirname,'CoopWise.mp4')],{stdio:['pipe','inherit','inherit','pipe']})
  const finished=once(ff,'close')
  ff.stdio[3].end(score())
  for(let f=0;f<576;f++) {
    render(f)
    if(!ff.stdin.write(Buffer.from(canvas.data())))await once(ff.stdin,'drain')
  }
  ff.stdin.end()
  if((await finished)[0]!==0)throw Error('Encoding failed')
}
main().catch(err=>{console.error(err);process.exit(1)})
