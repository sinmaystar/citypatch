import {DataTexture,LinearFilter,LinearMipmapLinearFilter} from 'three'
import {platform,deck} from './plan.js'

const {ceil,floor,max,min,abs}=Math
const width=864,height=2048,density=1.25
const old=[389,390],north=[431,1290]

export const irradiance=`
  vec4 railLight(vec2 p,bool downtown){
    vec2 origin=downtown?vec2(${old}):vec2(${north});
    return texture2D(railLighting,(p*${density}+origin)/vec2(${width},${height}));
  }`

// A small shared light map covers each terminal at street and concourse
// levels. R/G hold contact shade, B/A the reach of the lamps after dark.
// It is built from footprint dimensions, independent of tile visibility.
export function lighting(table){
  const pixels=new Uint8Array(width*height*4)
  const sites=new Set()
  for(const {site} of table.tiles.values())sites.add(site)
  for(const s of sites){
    const downtown=s.id==='old'
    const [u,v]=downtown?old:north
    function fill(channel,x,z,w,d,spread,strength){
      const cx=x*density+u,cy=z*density+v
      const hx=w*density*.5,hy=d*density*.5,r=spread*density
      const a=max(0,floor(cx-hx-r)),b=min(width,ceil(cx+hx+r))
      const c=max(0,floor(cy-hy-r)),e=min(height,ceil(cy+hy+r))
      for(let j=c;j<e;j++){
        const dy=max(0,abs(j+.5-cy)-hy)
        let ix=(j*width+a)*4+channel
        for(let i=a;i<b;i++,ix+=4){
          const dx=max(0,abs(i+.5-cx)-hx)
          const t=max(0,1-(dx*dx+dy*dy)/(r*r))
          const value=pixels[ix]
          pixels[ix]=min(255,value+(255-value)*t*t*strength+.5)
        }
      }
    }
    for(const {x,z,w,d,wall} of s.footprints){
      if(wall.platform)continue
      const base=wall.bot,top=wall.h
      const seat=top-base<1.3
      const high=top>7
      if(base<=platform){
        fill(0,x,z,w,d,seat?1.4:2.2,seat?.65:.7)
        if(high)fill(0,x,z,w,d,5.1,.26)
      }
      if(base<=deck&&top>deck&&abs(z)<=s.span&&abs(x)<=s.half+1){
        fill(1,x,z,w,d,seat?1.32:1.94,seat?.71:.64)
        if(high&&!seat)fill(1,x,z,w,d,5.1,.21)
      }
    }
    for(const {site,parts} of table.tiles.values())if(site===s){
      for(const {type,x,z,tall,run,y} of parts){
        if(type==='light')fill(2,x,z,0,0,tall?22:9,tall?.68:.83)
        if(type==='planter')fill(2,x,z,6,5,3.1,.36)
        if(type==='annex')for(let i=-2;i<=2;i++)fill(2,x+i*13,z,7.4,4,5,.78)
        if(type==='flowerbed'){
          fill(0,x,z,15,15,6.2,.68)
          fill(2,x,z,17,13,8,.42)
        }
        if(type==='fountain')fill(2,x,z,14,14,7,.52)
        if(type==='kiosk')fill(2,x,z,5,3,5.5,.46)
        if(type==='ward')fill(3,x,z,1.6,1.6,7.12,.68)
        if(type==='helpBooth')fill(y===deck?3:2,x,z,4.4,2.7,6.1,.71)
        if(type==='serviceDesk')fill(3,x,z,5.3,3.4,5.3,.75)
        if(type==='stairFrame')fill(2,x,z,2,6,8,.64)
        if(type==='gate')fill(3,x,z,4,5,4.8,.67)
        if(type==='mast')fill(2,x,z,1,2,8,.56)
        if(type==='stall')fill(3,x,z,5,11,5.1,.52)
        if(type==='stair'){
          fill(0,x,z,run.c?run.length:run.w,run.c?run.w:run.length,2.6,.42)
        }
      }
    }
    for(const v of [-s.north,s.south]){
      const side=Math.sign(v),historic=downtown&&v>0
      const w=downtown&&v<0?110:s.edge
      const spacing=historic?7.5:downtown?10:8
      fill(0,0,v+side*4,2*w,8,5,.44)
      fill(2,0,v+side*7,27,7,16,.63)
      if(historic)fill(0,0,v+9,36,9,4.6,.53)
      if(!downtown)fill(0,0,v+side*16,220,10,7,.32)
      for(let x=spacing*.5;x<w;x+=spacing){
        for(const sign of [-1,1]){
          fill(2,sign*x,v+side*7,1.1,8.4,6.3,.68)
          fill(2,sign*x,v-side*9,2,3,7,.53)
        }
      }
    }
    for(let z=-s.span+8;z<s.span;z+=20){
      fill(3,0,z,7,3,13,.58)
      for(const side of [-1,1])fill(3,side*(s.half-18),z,9,6,11,.46)
    }
  }
  const texture=new DataTexture(pixels,width,height)
  texture.generateMipmaps=true
  texture.magFilter=LinearFilter
  texture.minFilter=LinearMipmapLinearFilter
  texture.needsUpdate=true
  return texture
}
