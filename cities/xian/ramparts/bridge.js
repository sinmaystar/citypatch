import {landing} from './moat.js'
import {installHoist} from './hoist.js'

// The timber deck carries a central walk and two narrow outer walks.
// Leave the stone landing open for the two walks to rejoin the centre.
export const timberStart=984.79,timberHalfWidth=3.76

export function approach(data,kit,grade){
 const road=z=>grade(-63,z)+.12
 const start=road(975.25),end=grade(-63,landing)+.145
 const peak=start+.44
 for(const [z,w,y,h] of [[967,975.25,road(967),start],[975.25,timberStart,start,peak],
  [timberStart,landing,peak,end]]){
  const r=z<975?3:6
  const a=[-63-r,y,z],b=[-63-r,h,w],c=[-63+r,h,w],d=[-63+r,y,z]
  kit.slab([a,b,c,d],'bridge')
  if(z<975)continue
  kit.edge(a,b,'rail')
  kit.edge(c,d,'rail')
  if(z<timberStart)continue
  for(const sign of [-1,1]){
   const x=-63+timberHalfWidth*sign
   kit.edge([x,y,z],[x,h,w],'rail',-sign)
  }
 }
 const bridgeY=z=>peak+(end-peak)*(z-timberStart)/(landing-timberStart)
 installHoist(data,kit.place,start+.28,bridgeY,timberHalfWidth-.14)
}
