import {makeFilm} from './film'
const rendering=new URLSearchParams(location.search).has('render')
try{
 const film=makeFilm(rendering ? 1280 : 1152)
 if(rendering)Object.assign(window,{film})
 else import('./studio').then(({studio})=>studio(film))
}catch(e){
 document.body.textContent='Daybreak needs WebGL 2. Enable hardware acceleration in Chrome and reload. '+e
 document.body.style.color='white'
}
