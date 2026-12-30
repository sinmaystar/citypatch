import {landing} from './moat.js'
import {installHoist} from './hoist.js'

// The mapped footbridge includes the lifting gear on a fixed stone head.
// The shorter timber leaf runs between two narrow outer walks.
export const timberStart=990.15,timberHalfWidth=2.969
const north=984.79

export function approach(data,kit,grade){
 const road=z=>grade(-63,z)+.12
 const start=road(975.25),end=grade(-63,landing)+.145
 const bridgeY=z=>start+(end-start)*(z-975.25)/(landing-975.25)
 for(const [z,w] of [[967,975.25],[975.25,timberStart],[timberStart,landing]]){
  const r=z<975?3:6
  const y=z<975?road(z):bridgeY(z),h=bridgeY(w)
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
 installHoist(data,kit.place,north,bridgeY,timberHalfWidth-.14)
}
