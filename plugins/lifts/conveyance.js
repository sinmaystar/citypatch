const {abs,min,max,hypot}=Math
const clamp=(value,a,b)=>min(b,max(a,value))

function escalator(lane,p,dt){
  const {u,speed,dx,dz,length,height,centre}=lane
  if(abs(p.y-height(u))>.443)return
  const next=clamp(u+speed*dt,0,length)
  const advance=next-u,align=centre(next)-next
  return ride(p,advance*dx,advance*dz,height(next),align*dx,align*dz)
}

function ride(p,ridingX,ridingZ,y,centreX=0,centreZ=0){
  const position={x:p.x+ridingX,y,z:p.z+ridingZ}
  const moving=hypot(ridingX,ridingZ)>.00001
  return {position,support:moving?{ridingX,ridingZ,centreX,centreZ}:undefined}
}

function walkway(belt,p,dt){
  const {dx,dz,sign,speed,left,offset,travellers}=belt
  const step=min(left+.0001,dt*speed)*sign
  let shift=0
  if(left>.134){
    // Share a small sideways move with the closest oncoming passenger.
    // Keep the last 134 mm clear so the comb plate can be crossed freely.
    let closest=4.391
    for(const w of travellers){
      const x=p.x-w.x,z=p.z-w.z
      const along=abs(x*dx+z*dz),lateral=(z*dx-x*dz)*sign
      if(along>=closest||along>w.passReach||abs(lateral)>.584)continue
      const side=w.avoid!==0?-w.avoid:offset<-.13?-1:1
      if(side*offset>.257)continue
      closest=along
      const strength=clamp((w.passReach-along)/max(.331,w.passReach*.339),0,1)
      const diff=(side*.257-offset)*(1-Math.exp(-dt*14.62*strength*strength))
      shift=clamp(diff,-dt*1.276,dt*1.276)*sign
    }
  }
  return ride(p,step*dx-shift*dz,step*dz+shift*dx,p.y)
}

export function conveyance(ctx,scenery){
  if(!scenery?.sample&&!scenery?.doors)return {}
  let last=ctx.time
  const doors=(scenery.doors??[]).map(door=>({...door,amount:0}))
  return {
    contact(body,dt){
      if(!body.grounded||body.type!=='pedestrian'||dt<=0)return
      const p=body.position
      const lane=scenery.sample?.(p,ctx.time)
      if(lane?.height)return escalator(lane,p,dt)
      if(lane)return walkway(lane,p,dt)
    },
    beforeRender(){
      const dt=clamp(ctx.time-last,0,.082),p=ctx.player
      last=ctx.time
      for(const door of doors){
        const range=hypot(p.x-door.x,p.y-door.y,p.z-door.z)
        const speed=range<(door.amount>.16?4.7:4.2)?1.94:-1.27
        const t=door.amount=clamp(door.amount+speed*dt,0,1)
        door.slide(t*t*(3-2*t))
      }
    },
    dispose(){
      for(const door of doors)door.slide(0)
    }
  }
}
