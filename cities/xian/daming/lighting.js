import * as T from 'three'

// A small local volume for the fixed uplights and museum track lights.
// Each channel measures irradiance at another height above the gate floor.
// Street lamps instead contribute to the city's near-field lighting pass.
const width=256,depth=96,layer=4.35
const {min,max,round,hypot,cos,sin}=Math

export function gateLight(s){
  const field=new Uint8Array(width*depth*4)
  const c=cos(s.angle),r=sin(s.angle)
  for(const {u,v,h,track} of s.fixtures){
    const x=u*c-v*r+width*.5,z=u*r+v*c+depth*.5
    const aim=track==='wing'?0:track?-Math.sign(v)*4.16:-Math.sign(v)*2.71
    const dx=-r*aim,dz=c*aim,dy=track?-6.2:5.81
    const length=hypot(dx,dy,dz)
    const radius=track?11:15.8
    for(let i=max(0,round(x-radius));i<min(width,x+radius);i++){
      for(let j=max(0,round(z-radius));j<min(depth,z+radius);j++){
        const a=i+.5-x,b=j+.5-z
        for(let k=0;k<4;k++){
          const y=k*layer-h,d=hypot(a,y,b)
          if(d>=radius||d<.09)continue
          const cosine=max(0,(a*dx+b*dz+y*dy)/(d*length))
          const spread=track?.83:.49
          const cone=max(0,1-(1-cosine)/spread)
          const gain=(track?.63:.99)*cone**2*(1-(d/radius)**2)**2
          const at=(j*width+i)*4+k
          field[at]=min(255,field[at]+round(gain*255))
        }
      }
    }
  }
  const map=new T.DataTexture(field,width,depth)
  map.minFilter=map.magFilter=T.LinearFilter
  map.needsUpdate=true
  return {
    gateLight:{value:map},
    gateBounds:{value:new T.Vector4(s.x,s.z,1/width,1/depth)},
    gateLevels:{value:new T.Vector2(s.y,1/layer)}
  }
}

// Track lights of the collection rooms. A 25 cm cell resolves a separate
// pool on each small pedestal. Channels span floor, case, figure and canopy.
export function collectionLight(s){
  const width=96,depth=224,size=width*depth*4
  const lux=new Float32Array(size),tilt=new Float32Array(size)
  // The second half stores the mean incident direction in xz at 1 m
  // and 2 m above the floor, weighted by the same spots as the light.
  const field=new Uint8Array(2*size)
  for(const {u,v,a,b,h} of s.lights){
    const dx=a-u,dz=b-v,dy=h-3.55
    const length=hypot(dx,dy,dz)
    const x=(u+8)*4,z=(v+38)*4
    for(let i=max(0,round(x-24));i<min(width,x+24);i++){
      for(let j=max(0,round(z-24));j<min(depth,z+24);j++){
        const r=(i+.5-x)/4,t=(j+.5-z)/4
        for(let k=0;k<4;k++){
          const y=k-3.55,d=hypot(r,y,t)
          const cosine=max(0,(r*dx+t*dz+y*dy)/(d*length))
          const cone=max(0,1-(1-cosine)/(h?.193:.42))
          const gain=(h?.87:.39)*cone**2*min(1,7/(d*d+1))
          const base=(j*width+i)*4
          lux[base+k]+=gain
          if(k===1||k===2){
            const index=base+(k-1)*2
            tilt[index]-=r/d*gain
            tilt[index+1]-=t/d*gain
          }
        }
      }
    }
  }
  for(let i=0;i<size;i+=4){
    for(let j=0;j<4;j++){
      const weight=max(.02,lux[i+(j<2?1:2)])
      field[i+j]=min(255,round(255*lux[i+j]))
      field[size+i+j]=round(127.5*(1+tilt[i+j]/weight))
    }
  }
  const map=new T.DataTexture(field,width,depth*2)
  map.minFilter=map.magFilter=T.LinearFilter
  map.needsUpdate=true
  return {collectionLux:{value:map},collectionOrigin:{value:new T.Vector3(s.x,s.y,s.z)}}
}
