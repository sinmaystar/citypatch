import test from 'node:test'
import assert from 'node:assert/strict'
test('a correct button label with no actual illumination cannot prove the switch',async()=>{
  const {lampChange}=await import('./verify.mjs')
  const blank=()=>({width:100,height:100,data:new Uint8ClampedArray(100*100*4)})
  const before=blank(),after=blank()
  // The game status is placed above or below the scene sample.
  for(let i=0;i<1500;i++)after.data.set([253,220,161,255],i*4)
  assert.throws(()=>lampChange(before,after),/visibility/)
  for(let i=3900;i<5000;i++)after.data.set([253,220,161,255],i*4)
  assert(lampChange(before,after).shadeFraction>.1)
})
