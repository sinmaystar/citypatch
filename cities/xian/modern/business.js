import {at,frame,oval,rectangle} from './plan.js'
import {LOBBY,METAL,OPAQUE,WARM,BEACON,LOUVRE} from './finishes.js'

const {min,round,atan2}=Math
const rail=0xbdc5c7,dark=0x414b53,warm=0xffd496

// A lobby entrance is a door bank behind a projecting canopy. The side
// columns, vestibule and overhead slab each have their own solid volume.
export function entrance(site,wall,w,d,h,name,tint=rail){
  const a=atan2(wall.s,wall.c),atDoor=(u,v)=>at(wall,u,v)
  const hood=rectangle(...atDoor(0,d/2),w,d,a)
  const opening=min(w*.69,13.2),vestibule=rectangle(...atDoor(0,.32),opening,1,a)
  const legs=[-1,1].map(s=>atDoor(s*(w*.5-1.15),d-1.6))
  for(const p of legs)site.block(oval(...p,.28),0,h)
  site.block(hood,h,h+.51)
  site.block(vestibule,0,h)
  site.pool(...atDoor(0,d*.44),w*.64,.64,.64)
  return p=>{
    if(p.level<0)return
    p.prism(vestibule,-.7,h,LOBBY,0x7b8387,1,1.36)
    p.prism(hood,h,h+.51,OPAQUE,tint)
    p.trim(hood,h+.39,.263,tint,METAL,.45)
    for(const pos of legs)p.prism(oval(...pos,.28),-.51,h,METAL,tint)
    if(name){
      const label=frame(...atDoor(0,d+.16),a)
      const size=min(w*.63,name==='ritz'?18:10.9)
      const height=size/(name==='ritz'?7.9:5.1)
      p.link(atDoor(-size*.61,d-.07),h+.39+height/2,atDoor(size*.61,d-.07),h+.39+height/2,.28,dark,METAL,height)
      p.sign(label,name,h+.39,size,height)
    }
    if(p.level<1)return
    const doors=round(opening/2.48)
    for(let i=0;i<=doors;i++){
      const u=(i/doors-.5)*opening,post=atDoor(u,.878)
      p.link(post,-.32,post,h,.126,tint)
      if(i<doors)for(const s of [-1,1]){
        const point=atDoor(u+.5*opening/doors+.124*s,.986)
        p.link(point,.58,point,1.83,.05,0xca9857)
      }
    }
    for(const y of [3.58,h-.1])p.link(atDoor(-opening/2,.88),y,atDoor(opening/2,.88),y,.163,tint)
    for(const s of [-1,1]){
      const u=s*(w*.5-1.15)
      p.link(atDoor(u,0),h+2.65,atDoor(u,d-.64),h+.53,.082,rail)
      p.link(atDoor(-w*.49,d*.46+s*d*.31),h-.054,atDoor(w*.49,d*.46+s*d*.31),h-.054,.157,warm,WARM,.079)
      const pos=atDoor(u,d-1.6)
      p.prism(oval(...pos,.342),-.2,.51,METAL,dark)
    }
    for(let i=1;i<w/1.3;i++){
      const u=i*1.3-w/2
      p.link(atDoor(u,.1),h-.069,atDoor(u,d),h-.069,.093,tint)
    }
  }
}

export function beacons(p,ring,h){
  if(p.level<0)return
  for(const point of ring){
    p.link(point,h-.08,point,h+.55,.133,rail)
    p.link(point,h+.55,point,h+.82,.275,0xff402b,BEACON)
  }
}

export function landing(p,x,z,h,r,letter=true){
  const n=p.level<0?12:32
  p.prism(oval(x,z,r,n),h-.93,h,METAL,0x889391,1,1,0x567571)
  if(p.level<0)return
  const ring=oval(x,z,r*.84,n)
  p.trim(ring,h+.032,.28,0xe5c473,METAL,.045)
  if(p.level>0){
    p.trim(oval(x,z,r*.5,24),h+.036,.183,0xfcedbd,METAL,.052)
    for(let i=0;i<n;i+=4)p.link(ring[i],h,ring[i],h+.15,.24,0xc2ffdd,WARM)
  }
  if(letter){
    for(const u of [-1,1])p.slab(x+u*r*.18,z,r*.088,r*.55,h,h+.05,0xfff4da)
    p.slab(x,z,r*.36,r*.085,h,h+.055,0xfff4da)
  }
}

function coolerRow(x,z,n,a){
  const axis=frame(x,z,a)
  return Array.from({length:n},(_,i)=>{
    const point=at(axis,(i-(n-1)/2)*3.24,0)
    return {base:rectangle(...point,2.91,4.8,a),top:frame(...point,a)}
  })
}

function rotors(p,row,h){
  if(p.level<1)return
  for(const unit of row)for(const d of [-1,1]){
    const rotor=at(unit.top,0,1.12*d)
    p.prism(oval(...rotor,.93,10),h+1.64,h+1.73,METAL,dark)
    if(p.level===2)p.prism(oval(...rotor,.31),h+1.73,h+1.87,METAL,rail)
  }
}

export function coolers(p,x,z,h,n,a=0){
  if(p.level<0)return
  const row=coolerRow(x,z,n,a)
  for(const unit of row)p.prism(unit.base,h,h+1.64,LOUVRE,rail,1,1,0xb3b7b6)
  rotors(p,row,h)
}

export function roofPlant(site,x,z,h,n,a=0){
  const row=coolerRow(x,z,n,a)
  for(const unit of row)site.solid(unit.base,h,h+1.64,LOUVRE,rail,1,1,0xb3b7b6)
  return p=>rotors(p,row,h)
}
