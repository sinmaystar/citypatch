import {hipLevel} from './pitch.js'

// The long ridge runs north–south. The two instrument rooms face
// each other across the walk leading up from the gate.
export function belfry(data,site,kind){
 const {x,z,y,w,d,h}=site
 const angle=kind==='bell'?Math.PI/2:-Math.PI/2
 const roof={w:w+.764,d:d+.791,eave:4.893,rise:.583,kick:.579,run:1.336,peak:h-.666}
 site.belfry={kind,roof}
 Object.assign(site,{angle,a:w-.219,b:d-.219,colY:4.593})
 const rect=(u,v)=>[x-u,z-v,x+u,z-v,x+u,z+v,x-u,z+v]
 data.obstacle(rect(w,d),y,.218)
 data.obstacle(rect(site.b,site.a),y,4.702,.193)
 data.obstacle(rect(w+.114,d+.114),y,3.114,2.639)
 const canopy=data.obstacle(rect(roof.d,roof.w),y,h,roof.eave-.237)
 canopy.roofY=(u,v)=>y+hipLevel(roof,Math.abs(v-z),Math.abs(u-x))
 return site
}
