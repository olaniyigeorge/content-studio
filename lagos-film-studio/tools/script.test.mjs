import test from 'node:test'
import assert from 'node:assert/strict'
import {parse,serialize,locate,duration,example} from '../src/script.ts'
test('Lagos sequence and edit boundaries',()=>{
 const shots=parse(example)
 assert.equal(duration(shots),25)
 assert.equal(locate(shots,4.99).shot.view,'Lagoon')
 assert.equal(locate(shots,5).shot.view,'Skyline')
 assert.equal(locate(shots,25).u,1)
 assert.deepEqual(parse(serialize(shots)),shots)
})
test('Keyword directions, camera and caption survive export',()=>{
 const shots=parse('A static close-up at night.\n[4.5s bridge dusk reverse zoom=115 pan=-12] No cars.\nCaption: Hello!')
 assert.equal(shots[0].view,'Portrait')
 assert.equal(shots[0].light,'Blue hour')
 assert.equal(shots[0].locked,true)
 assert.equal(shots[1].pan,-12)
 assert.equal(shots[1].reverse,true)
 assert.equal(shots[1].caption,'Hello!')
 assert.deepEqual(parse(serialize(shots)),shots)
})
test('Reject incomplete or unsupported scripts',()=>{
 for(const source of ['','[0s Lagoon]','[Skyline zoom=0]','[Bridge 3.4.5s]','[Skyline tilt=10]','Narrator: Hello','An unknown place.','[6s Bridge','[2s Lagoon]\n'.repeat(25)])assert.throws(()=>parse(source))
})
