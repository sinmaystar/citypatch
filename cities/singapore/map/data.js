// East/south metre grid with its origin in the strait. No renderer or DOM dependency.
import {installPalawanShore} from './palawan-shore.js'
import {installLakes,lakeBank} from './street-lakes.js'
import quays from '../geo/quays.json' with {type:'json'}
import {Survey,index,key} from '../../../src/engine/survey/data.js'
import {coordinates} from '../../../src/engine/survey/projection.js'
import description from '../survey.json' with {type:'json'}
export {closest,contains} from '../../../src/engine/survey/data.js'
export const {x:X,z:Z,width:W,height:H}=description.grid
export const {bounds:limits,project,toGeo}=coordinates(description.grid,description.projection)
const {min,max,floor,round,abs}=Math
export class Singapore extends Survey{
 quays=quays.map(a=>new Float32Array(a))
 constructor(bytes,config=description){
  super(bytes,config)
  this.shore=new Map()
  for(const a of this.quays){
   let nearX=Infinity,nearZ=Infinity
   for(let i=2;i<a.length;i+=2){
    const x=a[i-2],z=a[i-1],dx=a[i]-x,dz=a[i+1]-z
    const len=Math.hypot(dx,dz)
    if(len<.05)continue
    for(let j=0;j<=len/14;j++){
     const u=x+dx*j*14/len,v=z+dz*j*14/len
     if(u< -4420||u> -1690||v< -2050)continue
     if(Math.hypot(u-nearX,v-nearZ)<8)continue
     nearX=u;nearZ=v
     const I=floor(u/32),J=floor(v/32)
     for(let r=I-1;r<=I+1;r++)for(let t=J-1;t<=J+1;t++){
      const shadow=key(r,t)
      if(!this.shore.has(shadow))this.shore.set(shadow,new Uint8Array(32*32))
     }
    }
   }
  }
  for(const [stamp,grid] of this.shore){
   const j=round(stamp/4096),i=stamp-j*4096
   for(let z=j*32;z<j*32+32;z++){
    const crossings=[]
    for(const a of this.quays)for(let k=2;k<a.length;k+=2){
     const dz=a[k+1]-a[k-1]
     if((a[k+1]>z)!==(a[k-1]>z))crossings.push(a[k-2]+(a[k]-a[k-2])*(z-a[k-1])/dz)
    }
    crossings.sort((a,b)=>a-b)
    let n=0
    for(let x=i*32;x<i*32+32;x++){
     while(n<crossings.length&&crossings[n]<=x)n++
     grid[(z&31)*32+(x&31)]=n&1
    }
   }
  }
  // The Rain Oculus is a suspended water feature on the mall plaza.
  // The hydrography includes the bowl but its base is a dry street.
  for(let i=-2612;i<=-2575;i++)for(let j=-1005;j<=-968;j++){
   if((i+2593.226)**2+(j+986.873)**2>18**2)continue
   const grid=this.shore.get(key(i>>5,j>>5))
   if(grid)grid[(j&31)*32+(i&31)]=0
  }
  // The pool in the lawn at Empress Place is a raised shallow basin.
  // Avoid an inlet or hole under it when the eight metre mask is sampled.
  installLakes(this)
  installPalawanShore(this)
  for(let j=-1464;j<=-1432;j++)for(let i=-3360;i<=-3320;i++){
   if((i+3342)**2+(j+1449)**2>18**2)continue
   const grid=this.shore.get(key(i>>5,j>>5))
   if(grid)grid[(j&31)*32+(i&31)]=0
   if((i&7)||(j&7))continue
   const a=((j-Z)>>3)*W+((i-X)>>3)
   if(!this.classes[a]){this.classes[a]=3;this.dem[a]=3}
  }
  this.readVectors(bytes)
 }
 omitFeature(f){
   const {type,flags,pts,x,z,left,right,top,bottom}=f
   // Closed pontoons in front of the Shoppes carry floodlights, pipes
   // and a glass prism. Keep their survey, never route walkers over them.
   if(type===20&&flags===33&&left>-2739&&right< -2617&&top> -1091&&bottom< -964&&pts[0]===pts.at(-2)&&pts[1]===pts.at(-1)){
     f.pontoon=true;f.flags|=2
     this.ways.push(f) // retain the indexing used by the lane survey
     ;(this.pontoons??=[]).push(f)
     return true
   }
   if(type===20&&flags&32&&pts[0]===pts.at(-2)&&pts[1]===pts.at(-1)&&abs(x-6649)<150&&abs(z+3536)<250)return true
   return false
 }
 amendFeature(f){
   if(f.type>=16&&['Cavenagh Bridge','Jubilee Bridge'].includes(f.name)){
    f.h=f.name==='Cavenagh Bridge'?9.45:6
    index(this.lines,f,f.h/2+.3)
   }
   if(f.type>=16&&f.name==='Bedok Jetty'){
    f.h=f.flags&32?1.25:5.5;f.flags|=33;index(this.lines,f,3)
   }
 }
 cover(x,z){
  if(abs(x+2593.226)<18&&(x+2593.226)**2+(z+986.873)**2<324)return 2
  if(abs(x+11753)<19&&((x+11753)/19)**2+((z+8807)/14)**2<1)return 3
  return super.cover(x,z)
 }
 water(x,z){
  if(x< -27800||x>6160||z< -17600||z> -6260)return 0
  const i=round((x-X)/8)+W*round((z-Z)/8)
  return this.waterHeights[this.waterPages[i>>8]+(i&255)]*.5
 }
 sample(i){
  if(this.classes[i])return super.sample(i)
  // The sea is at zero but reservoirs have independent stage elevations.
  return this.waterHeights[this.waterPages[i>>8]+(i&255)]*.5-.86-this.dem[i]*.1
 }
 bankPatch(x,z){
  const page=this.bankCells[((x-X)>>8)+((z-Z)>>8)*(W>>5)]
  return page?.[(((x-X)>>5)&7)+((((z-Z)>>5)&7)<<3)]
 }
 land(x,z){
  if(z< -15804&&z> -16018&&x> -13888&&x< -13682&&this.memorial)return this.memorial.grade(x,z,this.bare(x,z))
  if((z<640||z>=2784&&z<3104&&x>=-6912&&x< -6528)&&x<12080&&x> -27800&&z> -21200){
   const patch=this.bankPatch(x,z)
   if(patch)return lakeBank(this,patch,x,z)
  }
  return this.bare(x,z)
 }
 bare(x,z){
  if(x>-4550&&x<-1500&&z>-2200&&z<-420){
   const i=floor(x),j=floor(z),grid=this.shore.get(key(i>>5,j>>5))
   if(grid){
    const a=x-i,b=z-j
    const A=this.bank(i,j),B=this.bank(i+1,j),C=this.bank(i,j+1),D=this.bank(i+1,j+1)
    return a+b<=1?A*(1-a-b)+B*a+C*b:D*(a+b-1)+B*(1-b)+C*(1-a)
   }
  }
  let y=this.raw(x,z)
  // Rasau Walk crosses a shallow freshwater swamp, not an eight metre
  // hump in the canopy DEM. Blend the shelf into the adjacent upland.
  if(z> -6490&&z< -6209&&x> -17235&&x< -16980&&y>0){
    const d=Math.hypot(max(0,abs(x+17076+(z+6430)*.399)-24),max(0,abs(z+6349)-87))
    const t=max(0,min(1,(d-3)/29))
    y=min(y,(.328+.116*Math.sin(x*.136+z*.068)+.059*Math.cos(z*.192)+y*.071)*(1-t*t*(3-2*t))+t*t*(3-2*t)*y)
  }
  // Correct the rounded terrain tile at the surveyed summit, retaining the
  // trail's local shape and matching the coarse DEM at the rim of the patch.
  if(abs(x+11755)<120&&abs(z+8810.677)<120){
   const f=max(0,1-((x+11755)**2+(z+8810.677)**2)/(120*120))
   return min(163.63,y+10.963333333*f*f)
  }
  return y
 }
 bank(x,z){
  const grid=this.shore.get(key(x>>5,z>>5))
  if(!grid)return this.raw(x,z)
  const y=this.raw(x,z)
  return grid[(z&31)*32+(x&31)]?min(-.72,y):max(2,y)
 }
 roadY(f,x,z){
  if(f.civicY)return f.civicY(x,z)
  const y=this.land(x,z)
  // T1 Arrival and Departure Crescent cross the pedestrian link to Jewel.
  // Both are split at the kerbs in OSM. A shared profile keeps the deck
  // continuous and leaves clear headroom for the L1 entrances at 4.18 m.
  if(f.flags&1&&(f.name==='T1 Arrival Crescent'||f.name==='T1 Departure Crescent')){
    const u=abs(.91964*(x-11986.86)+.39276*(z+9412.20))
    const gain=max(0,min(1,(119.2-u)/58.6))
    return max(y+.065,4.065+6.035*gain)
  }
  if(f.name==='Jubilee Bridge')return 2.065+3.52*max(0,min(1,(z+1534)/62,(-1326-z)/62))
  // All OSM fragments of Esplanade Drive span one continuous deck.
  if(f.flags&1&&x> -3160&&x< -3050&&z> -1596&&z< -1270)return 2.065+3.52*max(0,min(1,(z+1576)/62,(-1295-z)/62))
  if(f.name==='Cavenagh Bridge')return 2.065+1.3*Math.sin(Math.PI*max(0,min(1,(z+1306.5)/54)))
  if(f.name==='OCBC Skyway')return 24
  if(f.name==='The Helix')return 2.065+6.135*max(0,min(1,(z+1540)/30,(-1248-z)/50))
  if(f.name==='Bedok Jetty')return max(2.54,y+.065)
  return super.roadY(f,x,z)
 }
 surface(x,z,upTo=Infinity){
  if(x>11870&&x<12105&&z< -9280&&z> -9540){
    const level=this.jewelFloor?.(x,z,upTo)
    if(level!=null)return level
  }
  if(x>11000&&x<12190&&z< -6770&&z> -9650){
    const plane=this.airportY?.(x,z,upTo)
    if(plane!=null)return plane
  }
  if(x> -2745&&x< -2591&&z> -1092&&z< -963){
     const stage=this.bayY?.(x,z,upTo)
     if(stage!=null)return stage
  }
  const rail=this.railY?.(x,z,upTo)
  if(rail!=null)return rail
  const steps=this.heritageY?.(x,z,upTo)
  if(steps!=null)return steps
  const court=this.courts?.at(x,z,0,upTo)
  if(court)return court.y
  let y=this.land(x,z)
  if(this.parking?.inside(x,z))y+=.024
  y=max(y,this.stopY?.(x,z)??-Infinity)
  const lionSq=(x+3060)**2+(z+1303)**2
  if(lionSq<64&&upTo>=2.08){
    // Nosings, identical to the four granite rings in the render batch.
    const t=lionSq<2.69**2?4:lionSq<2.94**2?3:lionSq<3.19**2?2:lionSq<3.44**2?1:0
    // Beyond the last ring, the apron descends toward the water.
    if(!t)return this.plazaY?.(x,z,upTo)??2.08
    return 2.08+.136*min(t,max(0,floor((upTo-2.079)/.136)))
  }
  const plaza=this.plazaY?.(x,z,upTo)
  if(plaza!=null)return plaza
  return this.roadSurface(x,z,upTo,y)
 }
}
