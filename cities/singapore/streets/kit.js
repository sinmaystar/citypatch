export * from '../../../src/models/structures/kit.js'
// A narrow crossing path can be closer than the centre of a five-lane
// boulevard. Test ALL road envelopes when planting, not only the centreline
// returned by navigation. Include adjacent bins around a 64 m border.
export function occupied(sg,x,z,margin=.61,paths=true,except=null){
 if(!sg.lines){
   const q=sg.road(x,z,22,paths)
   return !!(q&&q.f!==except&&q.d<q.f.h*.5+margin)
 }
 const edge=max0(margin-.36)
 for(let i=Math.floor((x-edge)/64);i<=Math.floor((x+edge)/64);i++)
 for(let j=Math.floor((z-edge)/64);j<=Math.floor((z+edge)/64);j++){
   const items=sg.lines.get(i+j*4096)
   if(!items)continue
   for(const f of items){
     if(f===except||f.flags&2||(!paths&&f.type===20))continue
     const w=f.h*.5+(f.type===20?margin*.73:margin)
     if(x<f.left-w||x>f.right+w||z<f.top-w||z>f.bottom+w)continue
     const a=f.pts
     for(let k=2;k<a.length;k+=2){
       const u=x-a[k-2],v=z-a[k-1],dx=a[k]-a[k-2],dz=a[k+1]-a[k-1]
       const t=Math.min(1,max0((dx*u+dz*v)/(dx*dx+dz*dz||1)))
       if((u-dx*t)**2+(v-dz*t)**2<w*w)return true
     }
   }
 }
 return false
}
const max0=n=>n>0?n:0
