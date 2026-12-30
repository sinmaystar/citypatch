import {ShapeUtils,Vector2,BufferGeometry,Float32BufferAttribute} from 'three'
import {hash,mesh,rgb} from '../../../src/models/structures/kit.js'
import {surveyNormals,surveyBounds} from '../../../src/models/structures/buffer.js'
import {plantedPlots} from '../render/finishes.js'
import {pondMaterial} from '../terrain/banks.js'

const {max}=Math
const colour={
  walk:0xada495,parvis:0xbeb5a6,court:0x968c7d,bridge:0xbbb0a0,
  forest:0x51502d,grass:0x718144,garden:0x68723a,flowerbed:0x516133,
  scrub:0x4b562a,sand:0xa08a71,basin:0x615d50,shingle:0x928875,hedge:0x5c662c
}

const cover={forest:1,grass:1,garden:1,flowerbed:1,scrub:1,sand:2,shingle:2,hedge:1}

function points({pts}){
  const ring=[]
  for(let i=0;i<pts.length;i+=2)ring.push(new Vector2(pts[i],pts[i+1]))
  return ring
}

// A hidden courtyard or island is an inner ring. Bisecting long edges
// consistently on both sides keeps the stone seams on the walking grade.
export class Patches{
  constructor(data,level){
    this.data=data
    this.stride=level<0?28:level===0?11:7.6
    this.floor=[]
    this.pond=[]
  }
  plot(f){
    const rings=[points(f),...(f.innerRings??[]).map(points)]
    const faces=ShapeUtils.triangulateShape(rings[0],rings.slice(1))
    const wet=f.kind==='pond'
    const y=wet?this.data.cien.pondLevel(f):0
    const level=this.data.cien.top
    const top=wet?()=>y:f.kind==='flowerbed'?(x,z)=>level(x,z)+.091:level
    const tint=rgb(colour[f.kind])
    const verts=rings.flat(),indices=[]
    // Keep both knees of the forecourt slope below the kerb even when
    // the far tile would otherwise span the whole approach in one face.
    const approach=f.right>1472&&f.left<1554&&f.top<4885&&f.bottom>4652
    const step=(approach?Math.min(6.25,this.stride):this.stride)**2
    const splits=new Map()
    const midpoint=(a,b)=>{
      const key=a<b?a*1048576+b:b*1048576+a
      const index=splits.get(key)
      if(index!==undefined)return index
      const v=verts.length
      verts.push(verts[a].clone().lerp(verts[b],.5))
      splits.set(key,v)
      return v
    }
    const cut=(a,b,c)=>{
      const ab=verts[a].distanceToSquared(verts[b])
      const bc=verts[b].distanceToSquared(verts[c])
      const ca=verts[c].distanceToSquared(verts[a])
      const d=max(ab,bc,ca)
      if(d<=step){
        indices.push(a,c,b)
        return
      }
      if(d===bc)[a,b,c]=[b,c,a]
      else if(d===ca)[a,b,c]=[c,a,b]
      const mid=midpoint(a,b)
      cut(a,mid,c)
      cut(mid,b,c)
    }
    for(const [a,b,c] of faces)cut(a,b,c)
    if(indices.length)(wet?this.pond:this.floor).push({verts,indices,top,tint,soil:cover[f.kind]??0})
  }
  put(root,u){
    const put=(group,wet)=>{
      if(!group.length)return
      const xyz=[],values=[],index=[],bedding=[]
      for(const {verts,indices,top,tint,depth,soil} of group){
        const offset=xyz.length/3
        for(const {x,y:z} of verts){
          xyz.push(x,top(x,z),z)
          if(wet)values.push(depth??.45+.57*hash(x,z))
          else{
            const k=.91+.16*hash(x,z)
            bedding.push(soil)
            values.push(k*tint.r,k*tint.g,k*tint.b)
          }
        }
        for(const i of indices)index.push(offset+i)
      }
      const g=new BufferGeometry()
      g.setAttribute('position',new Float32BufferAttribute(xyz,3))
      g.setAttribute(wet?'depthToBed':'color',new Float32BufferAttribute(values,wet?1:3))
      g.setIndex(index)
      if(!wet){
        g.setAttribute('bedding',new Float32BufferAttribute(bedding,1))
        surveyNormals(g)
      }
      surveyBounds(g)
      const mat=wet?pondMaterial(this.data,u):plantedPlots(u)
      mesh(root,wet?'South Square pond':'Ci’en walks and yards',g,mat,false,!wet)
    }
    put(this.floor,false)
    put(this.pond,true)
  }
}
