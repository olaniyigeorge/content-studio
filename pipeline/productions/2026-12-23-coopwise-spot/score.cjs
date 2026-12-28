// Original 150 BPM sting. Durations and onsets are in video frames.
module.exports = function score() {
  const hz=48000, count=hz*9.6
  const L=new Float32Array(count), R=new Float32Array(count)
  const {PI,sin,exp,pow,sqrt,round}=Math
  let seed=8917
  function random(){ seed=(Math.imul(seed,1664525)+1013904223)>>>0; return seed/2147483648-1 }
  function mix(start,duration,pan,gain,sample) {
    const first=round(start*800), n=round(duration*800)
    const left=sqrt(1-pan)*gain, right=sqrt(1+pan)*gain
    for(let i=0;i<n && first+i<count;i++){
      let v=sample(i/hz)*Math.min(1,(n-i)/850)
      L[first+i]+=left*v;R[first+i]+=right*v
    }
  }
  const omega=note=>2*PI*440*pow(2,(note-69)/12)
  // The wood attack has two short, inharmonic overtones and a rounded body.
  function mallet(f,n,v,p){
    const w=omega(n)
    mix(f,39,p,v,t=>{
      const x=w*t+.24*(1-exp(-t*620))
      return (1-exp(-t*1250))*(sin(x)*exp(-t*13)+.53*sin(x*2.012)*exp(-t*24)
        +.42*sin(x*3.89)*exp(-t*61)+.17*sin(x*5.97)*exp(-t*133)+.09*random()*exp(-t*410))
    })
  }
  function keys(f,n,len,v,pan) {
    const w=omega(n)
    const tau=(1.6-(n-45)*.023)*(len>85?1.5:1)
    const harmonics=[1,.46,.21,.09,.092,.041,.032,.014]
    harmonics.forEach((amp,i)=>{
      const m=i+1, freq=w*m*sqrt(1+.000098*m*m), offset=random()*.44
      const fall=(1+i*.37)/tau
      mix(f,len,pan+i*.014,v*amp,t=>{
        const x=t*freq+offset
        const body=.58*exp(-fall*t)+.42*exp(-t*(8+2.7*i))
        return (.63*sin(x)+.37*sin(x*1.00145))*(1-exp(-t*385))*body
      })
    })
  }
  function chord(f,notes,len,v) {
    notes.forEach((n,i)=>keys(f+i*.24,n,len,v*(i===0?1.22:i===notes.length-1?1.05:.74),-.25+.46*i/notes.length))
  }
  function bass(f,n,len){
    mix(f,len,0,.30,t=>{
      const x=omega(n)*t
      return (sin(x)+.36*sin(x*2)+.16*sin(x*3)*exp(-t*4))*(1-exp(-t*115))*exp(-t*2.9)
    })
  }
  function tick(f,gain,pan){
    let prev=0
    mix(f,5,pan,gain,t=>{
      const n=random(), high=n-prev
      prev=n
      return (high*.32+sin(2*PI*1780*t)*.25)*exp(-t*95)
    })
  }
  const motif=[[0,78],[9,81],[18,76],[24,73],[30,76],[42,81],[54,78],[60,76],[69,73],
    [78,74],[90,78],[99,76],[108,71],[114,73],[120,74],[138,81],[150,78],[162,83],
    [174,78],[192,76],[198,74],[210,71],[216,73],[228,76],[240,81],[249,78],
    [258,74],[276,73],[282,74],[294,78],[300,76],[318,73],[330,71],[342,69],[348,73],[354,76],[366,81],[372,78]]
  motif.forEach(([f,n],i)=>{
    const gain=(f<120?.43:f<342?.24:.34)*(i%3===0?1:.72)
    mallet(f,n,gain,.36*sin(i*2.31))
    mallet(f+17.8,n,gain*.118,-.52*sin(i*2.31))
  })
  for(let f=6;f<367;f+=12)tick(f,f%24===6?.083:.049,.34*sin(f*.22))
  for(const [f,n,l] of [[0,38,36],[42,33,28],[78,35,36],[120,31,44],[162,35,24],[192,40,34],
    [228,33,26],[258,35,36],[300,40,32],[342,33,28],[384,38,150]])bass(f,n,l)
  chord(0,[50,57,66],37,.114)
  chord(78,[47,54,62,69],38,.137)
  chord(120,[43,55,59,62,69],46,.205)
  chord(162,[47,54,62,66],29,.17)
  chord(192,[52,59,62,67,71],36,.18)
  chord(228,[45,55,59,61,66],29,.187)
  chord(258,[47,57,62,66,73],40,.175)
  chord(300,[52,59,62,67,71],38,.2)
  chord(342,[45,55,61,66],35,.159)
  for(const [f,n] of [[132,74],[144,71],[156,69],[174,66],[180,69],[204,67],[216,64],
    [240,69],[252,73],[270,69],[288,66],[312,67],[324,71],[360,73],[384,66],[396,69],[408,73]])keys(f,n,36,.156,.15)
  chord(384,[38,50,57,61,64,66],181,.18)
  chord(420,[57,62,66,69,76],144,.126)
  // Short stereo room reflections followed by a diffuse, damped tail.
  const output=new Float32Array(count*2)
  for(let ch=0;ch<2;ch++){
    const dry=ch?R:L, other=ch?L:R
    const room=new Float32Array(count)
    for(const delay of [1711,2011,2309,2801,3191,3761]){
      const d=delay+ch*166
      const line=new Float32Array(d)
      let damp=0
      for(let i=0;i<count;i++){
        const j=i%d, old=line[j]
        damp+=.55*(old-damp)
        line[j]=dry[i]*.62+other[i]*.38+damp*.79
        room[i]+=old*.072
      }
    }
    for(let i=0;i<count;i++){
      const v=dry[i]+room[i]+(i>6041?other[i-6041]*.065:0)
      output[2*i+ch]=Math.tanh(v*1.32)*.675*Math.min(1,(count-i)/38600)
    }
  }
  return Buffer.from(output.buffer)
}
