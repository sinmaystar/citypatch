import {CanvasTexture} from 'three'

// Pack both halls into a single contact shadow mask. Its floor-space
// coordinates are also those of the collision plan.
export function shade(halls){
  const el=document.createElement('canvas')
  el.width=512
  el.height=1024
  const c=el.getContext('2d',{alpha:false})
  c.fillStyle='#fff'
  c.fillRect(0,0,512,1024)
  for(const {id,b,t,r,back,columns,seats,islands} of halls){
    c.save()
    c.beginPath()
    c.rect(id===3?0:256,0,256,1024)
    c.clip()
    const u=256/(r+.86-back),v=1024/(b-t)
    c.setTransform(u,0,0,-v,(id===3?0:256)-back*u,b*v)
    function contact(x,z,w,d,s){
      c.fillStyle='rgba(0,0,0,.31)'
      c.shadowColor='rgba(0,0,0,.87)'
      for(const radius of [s*3,s]){
        c.shadowBlur=radius
        c.fillRect(x-w/2,z-d/2,w,d)
      }
    }
    for(const a of [...columns,...seats,...islands])contact(a.x,a.z,a.w,a.d,3.41)
    for(const a of [t,b])contact((back+r)/2,a+(a===t?-1:1),r-back,2,12)
    contact(back-1,(t+b)/2,2,b-t,14)
    contact(r+1,(t+b)/2,2,b-t,9)
    c.restore()
  }
  const mask=new CanvasTexture(el)
  mask.flipY=false
  return mask
}
