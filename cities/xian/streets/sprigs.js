import {planting} from './season.js'
import * as T from 'three'
import {random,tau} from '../../../src/models/structures/kit.js'
import {circle} from '../geo/roundabout.js'
import {bedHeight,servicePath} from '../geo/parterre.js'

const {sin,cos,PI}=Math
const {x:cx,z:cz}=circle
const cache=new WeakMap()

// Four plants share a linear mask. Red carries petals, green the foliage
// and blue the flower centres, so one print works for every flower colour.
function nursery(){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=512
  const g=canvas.getContext('2d'),rand=random(27165)
  function petal(x,y,w,d,a,r,l,b){
    g.fillStyle='rgb('+r+' '+l+' '+b+')'
    g.beginPath()
    g.ellipse(x,y,w,d,a,0,tau)
    g.fill()
  }
  for(let j=0;j<4;j++){
    g.save()
    g.translate(j%2*256,Math.floor(j/2)*256)
    g.beginPath();g.rect(3,3,250,250);g.clip()
    const leaf=j<2
    for(let i=0;i<66;i++){
      const dx=(rand()-.5)*213
      const v=25+rand()*150+dx*dx*.0022
      const x=128+dx
      g.lineWidth=2.3;g.strokeStyle='rgb(0 74 0)'
      g.beginPath();g.moveTo(128+dx*.6,256);g.lineTo(x,v);g.stroke()
      for(let k=0;k<9;k++){
        const s=k/10,z=v+(243-v)*s
        const a=rand()*.7-.8+k*PI,w=6+rand()*15
        const u=x-dx*.4*s+w*.62*cos(a)
        const l=(.45+rand()*.55)*(224-128*s)
        petal(u,z,w,w*.417,a,0,l*.69,0)
        petal(u,z-2,w*.93,w*.25,a,0,l,0)
      }
    }
    if(!leaf)for(let i=0;i<22;i++){
      const x=17+222*rand(),z=24+rand()*165,r=9+rand()*16,a=rand()*PI
      for(let k=0;k<11;k++){
        const b=a+k*tau/11,l=101+rand()*141
        const u=x+.47*r*cos(b),v=z+.47*r*sin(b)
        petal(u,v,r*.55,r*.33,b,l*.73,0,0)
        petal(u,v-1,r*.53,r*.21,b,l,0,0)
      }
      petal(x,z,.36*r,.28*r,a,134,0,171)
      petal(x-1,z-2,.17*r,.14*r,a,232,0,239)
    }
    g.restore()
  }
  const map=new T.CanvasTexture(canvas)
  map.anisotropy=2
  return map
}

function cuttings(u){
  if(cache.has(u))return cache.get(u)
  const m=new T.MeshLambertMaterial({alphaTest:.46,vertexColors:true,side:T.DoubleSide})
  let atlas
  m.onBeforeCompile=s=>{
    atlas??=nursery()
    Object.assign(s.uniforms,{xaMonth:u.xaMonth,xaNursery:{value:atlas},sgWet:u.sgWet,sgTime:u.sgTime,sgNight:u.sgNight})
    s.vertexShader='attribute float tip;varying vec2 plant;varying vec3 cluster;uniform float sgTime;\n'+s.vertexShader
      .replace('#include <begin_vertex>',`
        #include <begin_vertex>
        plant=uv;
        cluster=position;
        float retreat=smoothstep(13.,25.,distance(position,cameraPosition));
        transformed.y-=retreat*.17;
        transformed.x+=tip*.012*sin(position.z*.86+position.x*.73+sgTime*1.67);
      `)
    s.fragmentShader=planting+'varying vec3 cluster;varying vec2 plant;uniform float sgNight,sgWet;uniform sampler2D xaNursery;\n'+s.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        vec4 leaf=texture2D(xaNursery,plant);
        diffuseColor.a*=leaf.a;
        vec3 tint=diffuseColor.rgb;
        vec3 green=mix(tint,vec3(.076,.104,.023),step(.22,tint.r));
        diffuseColor.rgb=(inflorescence(tint)*(.53*leaf.r+.79*leaf.r*leaf.r)+green*leaf.g*1.49+
          vec3(.48,.24,.03)*leaf.b)*(1.-sgWet*.16);
        totalEmissiveRadiance+=diffuseColor.rgb*(.055+.57*sgNight*bedLamps(cluster));
      `)
  }
  cache.set(u,m)
  return m
}

export function cutFlowerBed(rand){
  const positions=[],tints=[],uv=[],tips=[],indices=[]
  const tone=new T.Color()
  function plant(a,x,z,y,h,w,bend,flower,tint,edge=0){
    const count=tips.length
    const angle=a+(rand()-.5)*(flower?PI:edge?.11:.96)
    const u=rand()<.5?0:.5,v=flower?0:.5
    const top=y+h+(.035+rand()*.093)*(flower?.83:1)
    tone.setHex(tint).multiplyScalar(.8+.35*rand())
    function vertex(t,s,py,detail){
      const l=t*w*.5
      const d=edge?edge*(s===-1?-.247:s===1?.031:.017):bend*(1-Math.abs(s))+s*w*.45
      const depth=edge&&s===1? .62 : 1
      if(edge)py=s===1?y+.161+rand()*.031:s===-1?top:top-.135
      positions.push(x-l*sin(angle)+d*cos(angle),py,z+l*cos(angle)+d*sin(angle))
      uv.push(u+.25+.245*t,v+.25-.245*s)
      tints.push(tone.r*depth,tone.g*depth,tone.b*depth)
      tips.push(detail)
    }
    if(edge){
      vertex(-1,-1,top,.8);vertex(1,-1,top,1)
      vertex(-1,0,top,.51);vertex(1,0,top,.46)
      vertex(-1,1,top,0);vertex(1,1,top,0)
      for(const i of [0,2])indices.push(count+i,count+i+1,count+i+2,count+i+2,count+i+1,count+i+3)
      return
    }
    const left=-.41+rand()*.82
    vertex(left,-.13,top,1)
    for(let i=0;i<4;i++){
      vertex(i===1||i===2?1:-1,i>1?1:-1,
        top-.063-.07*rand(),.12)
      indices.push(count,count+1+i,count+1+(i+1)%4)
    }
  }
  function put(root,u,name){
    if(!tips.length)return
    const m=cuttings(u)
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    g.setAttribute('color',new T.Float32BufferAttribute(tints,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setAttribute('tip',new T.Float32BufferAttribute(tips,1))
    g.setIndex(indices)
    g.computeVertexNormals()
    const normals=g.attributes.normal
    for(let i=0;i<normals.count;i++){
      const x=normals.getX(i)*.51,z=normals.getZ(i)*.51
      normals.setXYZ(i,x,Math.sqrt(1-x*x-z*z)*Math.sign(normals.getY(i)||1),z)
    }
    const branches=new T.Mesh(g,m)
    branches.name=name
    branches.receiveShadow=true
    root.add(branches)
  }
  return {plant,put}
}

function patch(root,sector,y,profile,colors,u){
  const rand=random(4016+sector)
  const bed=cutFlowerBed(rand)
  const sprig=(a,r,...params)=>bed.plant(a,cx+cos(a)*r,cz+sin(a)*r,y,...params)
  const cells=52
  for(let i=0;i<cells;i++){
    const a=-PI/2+(sector+(i+.5)/cells)*tau/16
    if(servicePath(a))continue
    for(const [r,h,color] of [[40.57,.676,0x516824],[44.01,.443,0x567429]]){
      for(let j=0;j<7;j++){
        const d=j===6?(r<43?1.56:1.443):.235*j
        sprig(a,r+d,h,.417+rand()*.16,(j-3)*.028,false,color,j===0?-1:j===6?1:0)
      }
    }
    const radii=profile(a)
    for(let j=0;j<5;j++){
      const count=Math.round((radii[j+1]-radii[j])/.45)
      for(let k=0;k<count;k++){
        const r=radii[j]+(radii[j+1]-radii[j])*(k+.2+.6*rand())/count
        sprig(a+rand()*.005,r,bedHeight(r),.38+rand()*.21,rand()*.084-.042,true,colors[j])
      }
    }
  }
  bed.put(root,u,'Roundabout planting')
}

export function raisedBeds(root,y,profile,colors,u){
  for(let j=0;j<16;j++){
    const a=-PI/2+(j+.5)*tau/16
    const lod=new T.LOD(),near=new T.Group()
    lod.position.set(cx+cos(a)*34,y,cz+sin(a)*34)
    near.position.copy(lod.position).negate()
    lod.addLevel(near,0)
    lod.addLevel(new T.Object3D(),43,.06)
    lod.update=camera=>{
      T.LOD.prototype.update.call(lod,camera)
      if(near.visible&&!near.children.length)patch(near,j,y,profile,colors,u)
    }
    root.add(lod)
  }
}
