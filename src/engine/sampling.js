export const tau=Math.PI*2
export const mix=(a,b,t)=>a+(b-a)*t
export function random(seed){
  return ()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
}

export const tideRandom=(seed=2131)=>random(seed)
export function spotSeed(x,z){
 let k=Math.imul(x|0,73856093)^Math.imul(z|0,19349663)
 k=Math.imul(k^(k>>>16),0x45d9f3b)
 return (k^(k>>>16))>>>0
}
