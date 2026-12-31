import * as T from 'three'
import {key} from '../../../src/engine/survey/data.js'
import {lampRow} from '../streets/lamp-rows.js'

const {floor,ceil,min,max,abs,hypot,round}=Math
const step=4,span=512,side=span/step
// A street can run the length of a district. Reuse the collision bins,
// including neighbours so trees and verges continue across page edges.
function streets(data,i,j){
  const paths=new Set()
  for(let z=j*8-1;z<=j*8+8;z++)for(let x=i*8-1;x<=i*8+8;x++){
    const ways=data.lines.get(key(x,z))
    if(ways)for(const f of ways)paths.add(f)
  }
  if(data.junctions?.tracks)for(const f of data.junctions.tracks(i*span-64,j*span-64,span+128))paths.add(f)
  return paths
}

function stroke(pixels,stride,base,left,top,f,k,offset){
  const p=f.pts
  const a=(p[k-2]-left)/step-.5,b=(p[k-1]-top)/step-.5
  const dx=(p[k]-p[k-2])/step,dz=(p[k+1]-p[k-1])/step
  const pad=f.h/(2*step)+3
  if(max(a,a+dx)< -pad||min(a,a+dx)>side+pad||max(b,b+dz)< -pad||min(b,b+dz)>side+pad)return
  const length=hypot(dx,dz)
  if(!length)return
  const lane=max(.37,f.h/(2*step))
  const border=lane+(f.type<=17?1.74:f.type===18?1.26:.311)
  const dark=f.type===19||f.type===20?152:255
  const row=lampRow(f,p[k-2],p[k-1])
  const ux=dx/length,uz=dz/length
  const major=abs(dx)>abs(dz)
  const x=major?a:b,y=major?b:a,u=major?dx:dz,v=major?dz:dx
  const radius=border+.5
  const start=max(0,ceil(x+min(0,u)-radius)),end=min(side-1,floor(x+max(0,u)+radius))
  for(let i=start;i<=end;i++){
    const m=y+min(1,max(0,(i-x)/u))*v
    const lower=max(0,ceil(m-radius*1.415)),upper=min(side-1,floor(m+radius*1.415))
    for(let j=lower;j<=upper;j++){
      const x=major?i:j,z=major?j:i
      const t=min(length,max(0,(x-a)*ux+(z-b)*uz))
      const dist=Math.sqrt((x-a-t*ux)**2+(z-b-t*uz)**2)
      if(dist>radius)continue
      const n=base+(z*stride+x)*4
      pixels[n]=max(pixels[n],dark*min(1,lane+.5-dist))
      pixels[n+1]=max(pixels[n+1],255*min(1,radius-dist))
      if(row){
        const phase=(offset+t*step-row.phase)/row.step
        const atPost=max(0,1-2.7*abs(phase-round(phase)))
        const verge=min(1,dist/lane)
        const power=.154+.774*atPost*atPost*(.37+.63*verge)+.072*verge
        pixels[n+3]=max(pixels[n+3],255*row.strength*power*min(1,max(0,lane+1-dist)))
      }
    }
  }
}

function roofs(pixels,stride,base,left,top,rows){
  const cuts=[]
  for(const f of rows){
    if(f.h<1.5||f.type===5||f.right<=left||f.left>=left+span||f.bottom<=top||f.top>=top+span)continue
    const p=f.pts
    const low=max(0,ceil((f.top-top)/step-.5)),high=min(side-1,floor((f.bottom-top)/step-.5))
    const height=min(255,round(f.h*2))
    for(let j=low;j<=high;j++){
      const z=top+(j+.5)*step
      cuts.length=0
      for(let a=p.length-2,b=0;b<p.length;a=b,b+=2){
        if((p[a+1]>z)===(p[b+1]>z))continue
        const x=p[a]+(z-p[a+1])*(p[b]-p[a])/(p[b+1]-p[a+1])
        cuts.push(ceil((x-left)/step-.5))
      }
      cuts.sort((u,v)=>u-v)
      const pos=base+j*stride*4
      for(let k=1;k<cuts.length;k+=2){
        const end=min(side,cuts[k])
        for(let x=max(0,cuts[k-1]);x<end;x++){
          const n=pos+x*4
          if(height<=pixels[n+2])continue
          pixels[n+2]=height
        }
      }
    }
  }
}

// World-aligned toroidal pages carry lane, verge, height and street lighting.
// Only exposed strips change when the view moves across a page boundary.
export function flightSheet(data,compact){
  const count=compact?12:16,wide=count*side
  const page=n=>((n%count)+count)%count
  const map=new T.DataTexture(new Uint8Array(4),1,1)
  map.magFilter=T.LinearFilter
  map.minFilter=T.LinearMipmapLinearFilter
  map.generateMipmaps=true
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.needsUpdate=true
  const area=new T.Vector4(0,0,1,0)
  let pixels,cx,cz,ready=false,fade=0
  const last=[],queue=[]
  function draw(i,j){
    const u=page(i),v=page(j),id=key(i,j)
    last[u+v*count]=id
    const base=(u+v*wide)*side*4
    for(let n=base;n<base+side*wide*4;n+=wide*4)pixels.fill(0,n,n+side*4)
    const left=i*span,top=j*span
    for(const f of streets(data,i,j)){
      const p=f.pts
      let offset=0
      for(let k=2;k<p.length;k+=2){
        stroke(pixels,wide,base,left,top,f,k,offset)
        offset+=hypot(p[k]-p[k-2],p[k+1]-p[k-1])
      }
    }
    for(let z=top-256;z<=top+span;z+=256)for(let x=left-256;x<=left+span;x+=256){
      const tile=data.tile(x,z)
      if(tile.buildings.length)roofs(pixels,wide,base,left,top,tile.buildings)
    }
  }
  function schedule(i,j){
    cx=i;cz=j
    queue.length=0
    const half=count/2
    for(let z=j-half;z<j+half;z++)for(let x=i-half;x<i+half;x++){
      if(last[page(x)+page(z)*count]!==key(x,z))queue.push({x,z})
    }
  }
  function move(p,force=false){
    const above=p.y-data.land(p.x,p.z)
    if(above<20){
      area.w=0
      return
    }
    const i=round(p.x/span),j=round(p.z/span)
    if(!pixels){
      pixels=new Uint8Array(wide*wide*4)
      map.dispose()
      map.image={data:pixels,width:wide,height:wide}
    }
    if(cx!==i||cz!==j)schedule(i,j)
    const start=performance.now()
    while(queue.length){
      const next=queue.pop()
      draw(next.x,next.z)
      if(!queue.length){
        area.set(i*span,j*span,count*span,area.w)
        map.needsUpdate=true
        ready=true
      }
      if(!force&&performance.now()-start>1.9)break
    }
    const offset=max(abs(area.x-p.x),abs(area.y-p.z))
    if(!ready||offset>span*1.43)fade=0
    else fade=force?1:min(1,fade+.083)
    area.w=fade*T.MathUtils.smoothstep(above,36,109)
  }
  return {uniforms:{xaStreets:{value:map},xaFrame:{value:area}},move}
}
