import * as T from 'three'
import {gsap} from 'gsap'
import {world} from './world'
import {skyMat,seaMat,uniforms} from './light'
import {locate,type Shot} from './script'

type Path=[number[],number[],number[],number[],number]
const paths:Record<Shot['view'],Path>={
 Lagoon:[[-6,6,203],[8,13,146],[0,23,0],[7,23,0],37],
 Skyline:[[-83,61,81],[-14,48,-65],[-4,36,-190],[13,31,-220],42],
 Bridge:[[-60,23,32],[8,16,21],[39,23,0],[65,16,0],48],
 Rooftop:[[-44.75,32.34,107.8],[-46.85,32.29,106.25],[-47.45,32.1,102.7],[-47.36,32.02,102.6],39],
 Portrait:[[-47.97,32.56,104.53],[-47.18,32.58,104.18],[-47.24,32.45,103],[-47.28,32.56,102.84],35]
}
export function makeFilm(width=1280){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true})
 const scene=new T.Scene(), camera=new T.PerspectiveCamera(40,16/9,.04,1800)
 const mirrorCam=camera.clone(), mirror=new T.WebGLRenderTarget(512,288)
 uniforms.mirror.value=mirror.texture
 const sky=new T.Mesh(new T.SphereGeometry(1100,32,18),skyMat)
 sky.renderOrder=-1
 const water=new T.Mesh(new T.PlaneGeometry(1800,1800),seaMat)
 water.rotation.x=-Math.PI/2
 scene.add(sky,water)
 const update=world(scene)
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{alpha:false})!
 function resize(w:number){
   canvas.width=w;canvas.height=w*9/16
   renderer.setSize(w,canvas.height,false);uniforms.resolution.value.set(w,canvas.height)
 }
 resize(width)
 const ease=gsap.parseEase('sine.inOut')
 function draw(shots:Shot[],time:number){
   const {shot,u}=locate(shots,time)
   const [a,b,c,d,fov]=paths[shot.view]
   const t=shot.locked?.5:shot.reverse?1-u:u, v=.74*t+.26*ease(t)
   const mix=(a:number[],b:number[])=>new T.Vector3().fromArray(a).lerp(new T.Vector3().fromArray(b),v)
   const eye=mix(a,b),target=mix(c,d)
   const onRoof=shot.view==='Rooftop'||shot.view==='Portrait'
   target.x+=shot.pan*.01*eye.distanceTo(target)
   camera.fov=fov*100/shot.zoom
   camera.updateProjectionMatrix()
   camera.position.copy(eye);camera.lookAt(target)
   uniforms.clock.value=time
   const phase=['Dawn','Dusk','Blue hour'].indexOf(shot.light)
   uniforms.phase.value=phase
   uniforms.sun.value.set(-.193,.146-.036*phase+.0008*time,-1).normalize()
   update(time,onRoof,shot.action)
   // Mirror the camera across sea level. Only sky, bridge and city go into the reflection.
   water.visible=false
   mirrorCam.copy(camera)
   mirrorCam.position.y=-eye.y
   mirrorCam.lookAt(target.x,-target.y,target.z)
   sky.position.copy(mirrorCam.position)
   renderer.setRenderTarget(mirror);renderer.render(scene,mirrorCam)
   renderer.setRenderTarget(null);water.visible=true
   sky.position.copy(eye);renderer.render(scene,camera)
   ctx.drawImage(renderer.domElement,0,0)
   const w=canvas.width,h=canvas.height
   const shade=ctx.createRadialGradient(w/2,h/2,w*.17,w/2,h/2,w*.65)
   shade.addColorStop(0,'#10183000');shade.addColorStop(1,'#08061f59')
   ctx.fillStyle=shade;ctx.fillRect(0,0,w,h)
   if(shot.caption){
    ctx.save();ctx.globalAlpha=Math.min(1,Math.min(u,1-u)*12)
    ctx.font='500 '+w*.021+'px Georgia';ctx.textAlign='center'
    const lines:string[]=['']
    for(const word of shot.caption.split(/\s+/)){
     const last=lines.length-1
     if(ctx.measureText(lines[last]+' '+word).width>w*.78)lines.push(word)
     else lines[last]=(lines[last]+' '+word).trim()
    }
    const base=h*.91
    const grad=ctx.createLinearGradient(0,h*.64,0,h)
    grad.addColorStop(0,'#00000000');grad.addColorStop(1,'#060718a8')
    ctx.fillStyle=grad;ctx.fillRect(0,0,w,h)
    ctx.fillStyle='#fff9e9';ctx.shadowColor='#100a0a';ctx.shadowBlur=5;ctx.shadowOffsetY=2
    lines.forEach((l,i)=>ctx.fillText(l,w/2,base-(lines.length-1-i)*w*.029,w*.9))
    ctx.restore()
   }
 }
 return {canvas,draw,resize}
}
