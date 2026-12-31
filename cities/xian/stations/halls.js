import {platform,deck,street,signs,gallery,vault,foyerTop,folds} from './plan.js'
import {booths} from './passengers.js'
import {FLOOR,STONE,OFFICE,GLASS} from './finishes.js'

export {vault,foyerTop}

function screening(s,u,v,belt,side){
  s.part('arch',u,v,{side})
  s.block(u,v,2.45,.62,2.46,2.71)
  for(const dir of signs)s.block(u+dir*1.07,v,.16,.56,street,2.51)
  s.part('baggage',belt,v)
  s.block(belt,v,1.32,3.16,street,2.08)
}

function concourse(s){
  const {half,span}=s
  const old=s.id==='old'
  s.floor(0,0,half*2,span*2,deck-.95,deck,FLOOR)
  const roof=s.block(0,0,half*2,span*2,vault(s,half,span)-1,vault(s,0))
  roof.roofY=(x,z)=>s.y+vault(s,s.across(x,z),s.along(x,z))
  const n=old?2:folds
  for(let i=0;i<n;i++){
    const a=span*(2*i/n-1),b=span*(2*(i+1)/n-1)
    s.part('vault',0,(a+b)*.5,{a,b})
  }
  for(const side of signs){
    const x=side*half
    function screen(a,b){
      if(!old&&a< -gallery.half&&b>gallery.half){
        screen(a,-gallery.half)
        screen(gallery.half,b)
        return
      }
      const z=(a+b)/2
      s.solid(x,z,.26,b-a,deck,deck+1.22,0xb2aea0,STONE)
      if(old)s.solid(x,z,.19,b-a,deck+1.22,deck+4.8,0x888e8e,GLASS)
    }
    let edge=-span
    for(const [v] of [...s.islands].reverse()){
      const z=v+s.slope*x
      screen(edge,z-2.51)
      edge=z+2.51
    }
    screen(edge,span)
    const sideWall=s.block(x,0,.26,span*2,deck+4.8,vault(s,x)-.3)
    sideWall.roofY=(u,v)=>s.y+vault(s,x,s.along(u,v))-.3
    s.path(side*9,span-2,side*9,-span+2,deck,5.6)
    s.path(side*(half-8),-span+3,side*(half-8),span-3,deck,6)
    if(!old){
      // Leave the help counter behind before crossing the central
      // aisle. Groups reading the board face its two different sides.
      s.path(-4.8,side*(span-21),3.6,side*83,deck,6.4,true)
      s.path(5.2,side*145,-5.8,side*33,deck,7.6,true)
      s.path(-5.6,side*12,5.6,side*12,deck,2.18).waiting=Math.atan2(s.s,s.c)+(side>0?0:Math.PI)
    }
  }
  for(const [i,[z]] of s.islands.entries()){
    for(const sign of signs){
      for(const u of [sign*16,sign*(half-5)]){
        s.block(u,z,.96,.96,platform,deck-.93)
        s.part('pier',u,z)
      }
      if(i%2===0){
        const x=sign*(half-22)
        s.block(x,z,1.24,1.24,platform,vault(s,x,z)-1.5)
        s.part('pillar',x,z)
      }
      if(!old&&i%3===1){
        const u=sign*11.68
        s.block(u,z,.99,.99,deck,deck+4.42)
        s.part('lantern',u,z,{side:sign})
      }
      const x=sign*(old?31:26)
      if(i%2===1){
        const v=z+2.5
        s.path(sign*12,v,sign*(half-8),v,deck,4.85)
        const line=z-2.6
        s.path(x-10,line,x+10,line,deck,3.9).waiting=Math.atan2(s.s,s.c)
      }
      for(const row of [-5,0,5]){
        const v=z+row
        s.part('seats',x,v,{n:4,y:deck})
        for(let j=-2;j<=2;j++)s.block(x+j*5.1,v,3.3,1.34,deck,deck+1)
      }
      if(i%4===2){
        const u=sign*(half-14)
        s.part('stall',u,z,{sign,i})
        s.block(u,z,5.45,9.54,deck,deck+4.21)
      }
    }
  }
  if(old){
    s.block(5.46,-4.31,4.86,3.21,deck,deck+1.2)
    s.part('serviceDesk',5.46,-4.31)
  }
  if(old)for(let j=0;j<6;j++)for(const sign of signs){
    const u=sign*11.68,z=span*(5-2*j)/6
    s.block(u,z,1,1,deck,deck+6.88)
    s.block(u+sign*2.08,z,5.3,.56,deck+2.18,deck+4.36)
    s.part('ward',u,z,{side:sign,i:2*j+(sign>0?1:0)})
  }
  for(const z of [-span+13,0,span-13])s.part('board',0,z,{y:deck+4.4})
  for(const z of [old?-84:-span+8,span-8])s.path(-half+6,z,half-6,z,deck,6.9)
}

export function halls(s){
  concourse(s)
  const {span}=s,old=s.id==='old'
  for(const side of signs){
    const extent=side<0?s.north:s.south
    const w=side<0&&old?110:s.edge
    const d=extent-span,h=foyerTop(s,side)
    const z=side*(span+d*.5)
    s.floor(0,z,2*w,d,null,street,FLOOR)
    if(!old)booths(s,side,extent)
    const south=old&&side>0
    const border=south?11.34:8.4
    for(const sign of signs){
      s.stair(sign*6.94,side*(span+19),0,-19*side,2.53,street,deck)
      if(south)s.stair(sign*9.8,span+19,0,-19,2.53,street,deck)
    }
    const main=s.stair(0,side*(span+25),0,-25*side,10,street,deck)
    for(const sign of signs){
      const x=sign*1.49
      s.path(x,side*(extent+5.1),x,side*(span-9),main.height,4.77,true)
    }
    s.part('foyer',0,z,{side,w,d})
    s.block(0,side*span,9.9,.38,street,deck-.48)
    for(const sign of signs){
      s.solid(sign*(w-.2),z,.4,d,0,19,0xbcb2a2,STONE)
      s.solid(sign*((w+border)*.5),side*(span+.27),w-border,.54,0,deck,0xaaa49a,STONE)
      s.solid(sign*(border+5)*.5,side*span,border-5,.18,0,deck-.48,0xaaa49a,STONE)
      for(const x of [15,36,w-8]){
        for(const v of [span+4,extent-13]){
          s.block(sign*x,side*v,1.31,1.31,0,h)
          s.part('column',sign*x,side*v,{h})
        }
      }
      const x=sign*(w-6)
      s.block(x-sign*5.61,z,1.21,20,0,2.37)
      s.solid(x,z,10,d-5,.1,7.83,0xb2ae9f,OFFICE)
      s.part('service',x-sign*5.03,z,{sign})
      for(const row of [6,11,16]){
        const u=sign*(old&&side>0?32:42)
        s.part('seats',u,side*(span+row),{n:3,y:street})
        for(let j=-2;j<=2;j++)s.block(u+j*5.1,side*(span+row),2.53,1.34,street,1.17)
      }
      for(let j=0;j<6;j++){
        const u=sign*(6.5+j*2.4)
        s.block(u,side*(extent-10),.52,2.3,0,1.28)
        s.part('check',u,side*(extent-10),{side})
        if(south&&j<3)screening(s,u+sign*1.2,extent-12.92,u+sign*7.2,side)
      }
      if(!old){
        // Centre each arch on a ticket lane. Leave the 15 m row
        // of roof supports and the central through aisle clear.
        const v=side*(extent-12.18)
        for(const [u,belt] of [[7.7,5.41],[10.1,12.5],[17.3,19.7]]){
          const x=sign*u
          screening(s,x,v,sign*belt,side)
          const yaw=Math.atan2(s.s,s.c)+(side>0?0:Math.PI)
          s.path(x,side*(extent-.9),x,side*(extent-8),street,2.18).waiting=yaw
          s.path(x,side*(extent-8),x,side*(extent-19),street,4.61)
        }
      }
    }
    const aisle=side*(extent-(!old&&side<0?14.5:16))
    s.path(-w+14,aisle,w-14,aisle,street,4.2)
  }
}
