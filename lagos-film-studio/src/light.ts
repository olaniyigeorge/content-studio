import * as T from 'three'

export const uniforms = {
  sun: {value:new T.Vector3(-.19,.105,-1).normalize()},
  clock:{value:0}, phase:{value:0},
  mirror:{value:null as T.Texture|null}, resolution:{value:new T.Vector2(1280,720)}
}
const common = `
uniform vec3 sun;
uniform float clock,phase;
varying vec3 world;
float hash(vec2 p) {
  vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
  p3+=dot(p3,p3.yzx+19.19);
  return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p){
  vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
vec3 grade(vec3 color){
  vec2 q=(gl_FragCoord.xy/vec2(1280.,720.));
  return color+(hash(gl_FragCoord.xy)-.5)*.019;
}
vec3 haze(){return mix(mix(vec3(1.,.705,.495),vec3(1.,.47,.36),min(1.,phase)),vec3(.46,.48,.68),max(0.,phase-1.));}
float night(){return max(0.,phase-1.);}
`
const vertexShader=`varying vec3 world;
void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`
export const skyMat=new T.ShaderMaterial({uniforms,vertexShader,side:T.BackSide,depthWrite:false,
fragmentShader:common+`
void main(){
 vec3 ray=normalize(world-cameraPosition);
 float y=max(.0,ray.y);
 float dist=length(ray-sun);
 float glow=exp(-dist*4.);
 vec3 horizon=haze();
 vec3 zenith=mix(vec3(.185,.405,.555),vec3(.07,.085,.24),phase*.5);
 vec3 col=mix(horizon,zenith,smoothstep(.025,.57,y));
 col+=vec3(.14,.08,.055)*exp(-y*4.);
 vec2 p=ray.xz/(y+.04)*vec2(1.3,2.7)+vec2(clock*.009,9.);
 float n=noise(p)*.53+noise(p*2.1)*.26+noise(p*4.5)*.14+noise(p*10.)*.07;
 float cloud=smoothstep(.46,.76,n)*smoothstep(.015,.24,y);
 col=mix(col,mix(horizon*1.24,zenith+.155,smoothstep(.54,.81,n)),cloud*.68);
 col+=vec3(1.,.55,.15)*glow*.46+vec3(.72,.52,.28)*exp(-dist*22.)*.83;
 col=mix(col,vec3(1.,1.,.92),1.-smoothstep(.033,.035,dist));
 col+=night()*step(.998,hash(floor(ray.xy*530.)))*.55*smoothstep(.12,.3,y);
 gl_FragColor=vec4(grade(col),1.);
}`})
export const solid=new T.ShaderMaterial({uniforms,side:T.DoubleSide,
vertexShader:`
attribute vec3 paint;
attribute float kind;
varying float style;
varying vec3 world,N,pigment;
void main(){
 world=(modelMatrix*vec4(position,1.)).xyz; N=mat3(modelMatrix)*normal;
 pigment=paint;style=kind;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`,fragmentShader:common+`
varying float style;
varying vec3 N,pigment;
void main(){
 vec3 n=normalize(N);
 vec3 ray=normalize(world-cameraPosition);
 float len=distance(world,cameraPosition);
 float facing=max(0.,dot(n,sun));
 float rim=pow(1.-abs(dot(n,ray)),3.);
 float glow=pow(max(0.,dot(ray,sun)),15.);
 vec3 c=pigment*(vec3(.44,.47,.57)+n.y*.2+facing*vec3(.96,.65,.33))*(1.-night()*.55);
 c+=vec3(.045,.04,.072)+vec3(.73,.39,.135)*rim*(facing+.12);
 if(style>.5 && style<1.5 && abs(n.y)<.2){
   vec2 uv=vec2(world.x*abs(n.z)+world.z*abs(n.x),world.y)/vec2(2.25,3.4);
   vec2 f=fract(uv);
   float h=hash(floor(uv));
   float pane=smoothstep(.06,.1,f.x)*smoothstep(.16,.2,f.y)*(1.-smoothstep(.9,.97,f.y));
   vec3 w=mix(c*vec3(.56,.65,.82),vec3(.76,.67,.55),h*.27);
   w+=vec3(.7,.38,.16)*pow(max(0.,dot(reflect(ray,n),sun)),12.);
   if(h>.944-night()*.26) w=vec3(1.,.74,.39)*(.7+h*.18);
   c=mix(c,w,pane);
 }
 if(style>1.5)c=pigment*1.1;
 float fog=1.-exp(-max(len-9.,0.)*.00177);
 c=mix(c,haze()+vec3(.21,.18,.1)*glow,fog);
 c+=vec3(.24,.105,.035)*glow*min(1.,len/65.);
 if(abs(world.y-31.)<.006 && len<15.){
   vec2 local=world.xz-vec2(-47.,103.);
   float x=local.x-local.y*.19;
   float edge=1.-smoothstep(.0,.09,abs(abs(x)-.115)-.047);
   c*=1.-.62*edge*smoothstep(-.17,.12,local.y);
   c*=1.-.3*exp(-3.*length(local));
 }
 gl_FragColor=vec4(grade(c),1.);
}`})
export const seaMat=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader:common+`
uniform sampler2D mirror;
uniform vec2 resolution;
void main(){
 vec3 ray=normalize(world-cameraPosition);
 vec2 uv=gl_FragCoord.xy/resolution;
 vec2 p=world.xz*vec2(.61,3.6);
 float t=clock;
 float a=noise(p+vec2(.36*t,t));
 float b=noise(p*2.7-vec2(t,t*1.6));
 float d=noise(p*.25-t*.3);
 float w=a*.54+b*.28+d*.18-.5;
 vec2 ofs=vec2((b-.5)*.019,w*.185);
 vec3 reflected=texture2D(mirror,clamp(vec2(uv.x,1.-uv.y)+ofs,.001,.999)).rgb;
 vec3 ocean=mix(vec3(.052,.195,.244),vec3(.025,.05,.15),night());
 float fresnel=clamp(1.-abs(ray.y)*1.7,.15,.95);
 vec3 col=mix(ocean,reflected,.15+.63*fresnel+w*.3);
 col+=w*vec3(.18,.22,.23);
 float stripe=abs(ray.x-sun.x+(.025+abs(ray.y)*.45)*(b-.5));
 float light=exp(-stripe*18.)*exp(-abs(ray.y)*2.6);
 col+=vec3(1.,.56,.21)*light*(.4+smoothstep(.04,.25,w)*3.)*(1.-night()*.8);
 gl_FragColor=vec4(grade(col),1.);
}`})
