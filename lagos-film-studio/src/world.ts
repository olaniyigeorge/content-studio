import * as T from 'three'
import {solid} from './light'

type Point=[number,number,number]
const cube=new T.BoxGeometry(), ball=new T.SphereGeometry(1,16,12)
const v=new T.Vector3()
const colors=new Map<string, number[]>()
class Batch{
  p:number[]=[]; n:number[]=[]; c:number[]=[]; k:number[]=[]
  add(g:T.BufferGeometry,m:T.Matrix4,color:string,kind=0){
    if(!colors.has(color))colors.set(color,new T.Color(color).convertLinearToSRGB().toArray())
    const rgb=colors.get(color)!, norm=new T.Matrix3().getNormalMatrix(m)
    const {position,normal}=g.attributes
    for(let i=0;i<(g.index?.count??position.count);i++){
      const j=g.index?g.index.getX(i):i
      v.fromBufferAttribute(position,j).applyMatrix4(m)
      this.p.push(v.x,v.y,v.z)
      v.fromBufferAttribute(normal,j).applyNormalMatrix(norm)
      this.n.push(v.x,v.y,v.z); this.c.push(...rgb);this.k.push(kind)
    }
  }
  box(x:number,y:number,z:number,w:number,h:number,d:number,c:string,kind=0){
    this.add(cube,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z),c,kind)
  }
  oval(x:number,y:number,z:number,w:number,h:number,d:number,c:string){
    this.add(ball,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z),c)
  }
  link(from:Point,to:Point,r:number,c:string,end=r,round=false){
    const a=new T.Vector3(...from),b=new T.Vector3(...to),delta=b.clone().sub(a)
    const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.clone().normalize())
    const geo=new T.CylinderGeometry(end,r,delta.length(),round?12:5)
    this.add(geo,new T.Matrix4().makeRotationFromQuaternion(q).setPosition(a.lerp(b,.5)),c)
  }
  finish(){
    const g=new T.BufferGeometry()
    for(const [name,arr,size] of [['position',this.p,3],['normal',this.n,3],['paint',this.c,3],['kind',this.k,1]] as const)
      g.setAttribute(name,new T.Float32BufferAttribute(arr,size))
    return new T.Mesh(g,solid)
  }
}
export function world(scene:T.Scene){
 let seed=274
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const city=new Batch(), bridge=new Batch(), roof=new Batch()
 const palette=['#627080','#345163','#917e72','#c8ac90','#71848b','#50637c']
 city.box(0,.6,-423,1600,3,600,'#293745')
 for(let row=0;row<6;row++){
  for(let x=-450;x<475;x+=16+rand()*18){
   const z=-149-row*51-rand()*16
   const h=5+(row===0?17:row===1?70:106)*(.1+rand()**2)*(Math.abs(x+90)<58?.38:1)
   const w=11+rand()*17,d=12+rand()*12,c=palette[Math.floor(rand()*palette.length)]
   city.box(x,h/2,z,w,h,d,c,1)
   city.box(x,h+.25,z,w+.4,.55,d+.4,'#c5a894')
   city.box(x,h+1,z,w*.45,2,d*.5,c)
   if(rand()<.3)city.box(x+2,h+4,z,.23,9,.23,'#352b2a')
   if(row<3 && h>24){
    for(let y=5;y<h;y+=rand()<.3?3.4:6.8)city.box(x,y,z,w+.8,.43,d+.65,'#beb0a3')
    for(const s of [-1,1])city.box(x+s*w*.475,h*.5,z+.15,.9,h+1,d+.8,c)
   }
  }
 }
 for(const [x,z,h] of [[-180,-243,119],[41,-204,96],[65,-204,83],[135,-237,140]]){
   for(let f=0;f<5;f++)city.box(x+f*1.05,h*(.1+f*.2),z,26-f*2,h*.2,23-f*1.7,'#436579',1)
   city.box(x+5,h+6,z,.45,13,.45,'#42404b')
 }
 for(let i=0;i<220;i++){
  const x=rand()*710-355,z=-125-rand()*8,h=2+rand()*8
  city.link([x,1,z],[x+1,h,z],.25,'#392625')
  for(let j=0;j<6;j++){
   const a=j*1.047+i
   city.link([x+1,h,z],[x+1+Math.cos(a)*3.1,h+rand()*2-.7,z+Math.sin(a)*3.1],.76,'#253e38',.02)
  }
 }
 scene.add(city.finish())
 const stone='#c8b5a3',iron='#283545',wire='#f2cfa4'
 bridge.box(0,11.4,0,900,1.2,15,'#4a4b52')
 bridge.box(0,10.6,0,900,.45,12,iron)
 for(let x=-400;x<=400;x+=40){
   bridge.box(x,5,0,3.2,11,8,stone)
   bridge.box(x,.2,0,5,1.5,10,iron)
   bridge.box(x,9.9,0,4,1,13,stone)
 }
 for(const s of [-1,1]){
  bridge.box(0,12.32,s*7.25,900,.65,.5,stone)
  bridge.box(0,13,s*7.25,900,.09,.09,iron)
  for(let x=-360;x<360;x+=6){
   bridge.box(x,12.8,s*7.25,.07,.45,.07,iron)
   bridge.box(x,12.02,s*3.5,3,.025,.14,'#ede2bb')
  }
  bridge.link([40,10,s*8.5],[40,72,s*.9],2.15,stone,1.12)
  for(let j=0;j<17;j++){
    for(const side of [-1,1])bridge.link([40,70-j*1.38,s*(1.1+j*.165)],[40+side*(115-j*6),12.45,s*7.12],.087,wire)
  }
 }
 bridge.box(40,72.7,0,1.3,.44,2,'#ff543d',2)
 for(let x=-340;x<340;x+=22){
  bridge.box(x,15.1,0,.12,6.2,.12,iron)
  bridge.box(x,18.16,0,.19,.1,4,iron)
  for(const s of [-1,1])bridge.box(x,18.07,s*1.86,.33,.14,.6,'#ffbd68',2)
 }
 bridge.box(0,12.28,0,900,.56,.44,stone)
 scene.add(bridge.finish())
 const cars=Array.from({length:48},(_,i)=>{
   const car=new Batch(),bus=i%5===0,paint=bus?'#ffb51b':['#ed7152','#425463','#cac8bd','#335778'][i%4]
   const l=bus?5.5:4.3
   car.box(0,.72,0,l,.91,1.92,paint)
   car.box(-.13,1.38,0,bus?5.1:2.8,bus?1.13:.62,1.79,'#142632')
   car.box(-.13,bus?2:1.73,0,bus?5.25:2.79,.19,1.87,paint)
   for(const side of [-1,1]){
    for(const k of [-1,1])car.link([l*.32*k,.36,side*.85],[l*.32*k,.36,side*1.01],.37,'#0d1122',.37,true)
    car.box(l*.5,.87,side*.68,.08,.23,.37,'#ffdda3',2)
    car.box(-l*.5,.87,side*.68,.08,.23,.37,'#f6370d',2)
    if(bus)for(let j=-2;j<3;j++)car.box(j,.99,side*.9,.1,1.96,.07,paint)
   }
   const mesh=car.finish();scene.add(mesh);mesh.rotation.y=i%2?Math.PI:0
   return mesh
 })
 const boat=new Batch()
 boat.box(0,.43,0,8,.76,2.48,'#902e16')
 boat.box(0,.92,0,8,.25,2.5,stone)
 boat.box(-.2,1.4,0,5,.86,2.1,'#263649')
 boat.box(-.2,1.88,0,5.5,.16,2.42,'#f3c777')
 for(const s of [-1,1]){
   boat.link([-3,.08,s],[-16,.02,s*3],.14,'#ebcfa4',.01)
   for(let j=0;j<12;j++)boat.box(rand()*5-7,.07,s*(1+rand()),rand()*2,.08,.19,'#fbdbab')
 }
 const ferry=boat.finish();scene.add(ferry)
 const birds=Array.from({length:13},(_,i)=>{
   const pair=new T.Group()
   for(const s of [-1,1]){
    const wing=new Batch()
    wing.link([0,0,0],[s*.56,.19,.015],.085,'#231b2a',.056)
    wing.link([s*.56,.19,.015],[s*1.12,.13,.15],.058,'#231b2a',.005)
    pair.add(wing.finish())
   }
   scene.add(pair);return pair
 })
 roof.box(0,-1.5,3,20,3,12,'#6b5b59')
 roof.box(0,.2,-2.12,20,.4,.5,'#cf9773')
 for(let i=-10;i<=10;i++)roof.box(i,.6,-2.11,.03,.92,.04,iron)
 roof.box(0,1.06,-2.11,20,.055,.09,iron)
 for(let i=-10;i<10;i++)roof.box(i,.002,2,.005,.003,10,iron)
 const terrace=new T.Group();terrace.add(roof.finish());terrace.position.set(-47,31,103);scene.add(terrace)
 const man=new Batch(),skin='#673826',denim='#192536',shirt='#bc592e'
 for(const s of [-1,1]){
  const dx=s*.12,z=s*.07
  man.oval(dx,.065,z-.05,.074,.067,.145,'#211c21')
  man.link([dx,.09,z],[dx,.5,z-.045],.065,denim,.083,true)
  man.link([dx,.48,z-.045],[s*.084,.92,0],.085,denim,.111,true)
  man.link([s*.195,1.357,0],[s*.268,1.12,.012],.093,shirt,.078,true)
  man.oval(s*.197,1.366,0,.08,.085,.092,shirt)
  man.link([s*.269,1.14,.01],[s*.254,.854,-.063],.051,skin,.034,true)
  man.oval(s*.25,.803,-.083,.039,.08,.052,skin)
 }
 const profile=[[.82,.234],[.854,.238],[.89,.232],[.93,.225],[1.03,.19],[1.17,.192],[1.33,.232],[1.423,.223],[1.456,.165],[1.496,.103],[1.512,.1]]
 const cloth=new T.LatheGeometry(profile.map(([y,r])=>new T.Vector2(r,y)),40)
 const verts=cloth.attributes.position
 for(let i=0;i<verts.count;i++){
   const x=verts.getX(i),y=verts.getY(i)
   verts.setZ(i,verts.getZ(i)*.627+(.007+.008*(1.45-y))*Math.sin(54*x+y*6))
 }
 cloth.computeVertexNormals();man.add(cloth,new T.Matrix4(),shirt)
 man.link([0,1.44,0],[0,1.63,-.014],.076,skin,.068,true)
 terrace.add(man.finish())
 const face=new Batch()
 face.oval(0,.025,-.01,.107,.147,.123,skin)
 face.oval(0,-.035,-.052,.087,.085,.093,skin)
 face.oval(0,.002,-.137,.021,.031,.026,skin)
 for(const s of [-1,1])face.oval(.105*s,.01,-.009,.017,.034,.024,skin)
 face.oval(0,.071,.008,.113,.119,.124,'#1b151b')
 for(let j=0;j<300;j++){
   const a=rand()*6.28,b=rand()*2.27
   face.oval(.101*Math.cos(a)*Math.sin(b),.076+.109*Math.cos(b),.114*Math.sin(a)*Math.sin(b),.018,.018,.018,'#16131a')
 }
 const head=face.finish();terrace.add(head)
 return (time:number,onRoof:boolean,action:string)=>{
  const traffic=!/empty (?:road|bridge)|no (?:cars|traffic)|without traffic/i.test(action)
  const flock=!/no birds|without birds/i.test(action)
  ferry.visible=!/no (boats|ferry)|empty (water|lagoon)/i.test(action)
  terrace.visible=onRoof
  head.position.set(0,1.645+.003*Math.sin(time*2),-.019)
  head.rotation.y=.33*Math.sin(time*.61)
  ferry.position.set(-44+4*time,.045*Math.sin(time*3),98)
  ferry.rotation.z=.022*Math.sin(time*1.7)
  cars.forEach((car,i)=>{
    car.visible=traffic
    const sign=i%2?-1:1
    car.position.set(sign*((Math.floor(i/4)*34+time*(i%4<2?9:12)+i%4*19)%408-196),12.04,sign*(i%4<2?1.94:5.1))
  })
  birds.forEach((bird,i)=>{
    bird.visible=flock
    bird.position.set(-108+i*4+time*4.6,28+4*Math.sin(i*1.73)+Math.sin(time+i),21-i*1.6)
    bird.rotation.y=-1.3
    bird.children.forEach((wing,k)=>wing.rotation.z=(k?1:-1)*Math.sin(time*4+i)*.48)
  })
 }
}
