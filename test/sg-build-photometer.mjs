// Inspect the linear route at its native fixed step, before reading a
// high-resolution still. Sample the WebGL image only, not overlaid HUD
// text or loading screens. The temporal residual flags image-wide flashes.
import assert from 'node:assert/strict'
export async function sampleFrames(page,count,reset=false){
 return page.evaluate(({count,reset})=>{
   const {g}=qa
   const dim=352,H=198
   if(reset||!qa.luma){
      const canvas=document.createElement('canvas')
      canvas.width=dim;canvas.height=H
      const ctx=canvas.getContext('2d',{willReadFrequently:true})
      ctx.imageSmoothingEnabled=true
      ctx.imageSmoothingQuality='medium'
      qa.luma={ctx,prev:null,old:null}
   }
   const result=[],L=qa.luma
   for(let i=0;i<count;i++){
      qa.advance()
      const source=g.renderer.domElement
      L.ctx.drawImage(source,0,0,dim,H)
      const image=L.ctx.getImageData(0,0,dim,H).data
      let sum=0,change=0,drastic=0,residual=0
      const n=dim*H,now=new Uint8Array(n)
      for(let j=0;j<n;j++){
         const s=4*j
         const v=now[j]=Math.round(image[s]*.2126+image[s+1]*.7152+image[s+2]*.0722)
         sum+=v
         if(L.prev){
            let d=Math.abs(v-L.prev[j]);change+=d
            if(d>37)drastic++
            if(L.old)residual+=Math.abs(v-2*L.prev[j]+L.old[j])
         }
      }
      L.old=L.prev;L.prev=now
      const ride=g.plugins.id==='skytrain'?g.plugins.current.state:null
      result.push({t:g.t,yaw:g.yaw,x:g.p.x,y:g.p.y,z:g.p.z,
        serviceTime:ride?ride.clock-ride.offset:null,mean:sum/n,
        motion:change/n,flash:drastic/n,curvature:residual/n,gl:g.renderer.getContext().getError()})
   }
   return result
 },{count,reset})
}
export function reportFrames(data,strict=true){
 let motion=0,overshoot=0,change=0,spread=0,flash=0,mean=0,step=0,rot=0
 const base=data[0].mean
 for(const [j,row] of data.entries()){
   const q=data[j-1]||row
   assert.equal(row.gl,0)
   if(strict)assert(row.mean>4&&row.mean<248)
   motion=Math.max(motion,row.motion)
   overshoot=Math.max(overshoot,row.curvature)
   change=Math.max(change,Math.abs(row.mean-q.mean))
   spread=Math.max(spread,Math.abs(row.mean-base))
   flash=Math.max(flash,row.flash)
   step=Math.max(step,Math.hypot(row.x-q.x,row.y-q.y,row.z-q.z))
   rot=Math.max(rot,Math.abs(Math.atan2(Math.sin(row.yaw-q.yaw),Math.cos(row.yaw-q.yaw))))
   mean+=row.mean/data.length
 }
 const result={frames:data.length,mean,motion,overshoot,change,spread,flash,step,rot}
 console.log('Continuous frames',JSON.stringify(result))
 if(strict){
   assert(change<4.38,'frame-wide jump')
   assert(flash<.157,'flash')
   assert(overshoot<16,'repeated frame residual')
 }
 return result
}
