import * as T from 'three'
import {beacons,fittings} from '../../art/sg-resort/airside.js'
import {weatherUniforms} from '../../render/weather.js'

// Four repeated aircraft service props and 4,660 small lamps are
// represented once per model, instead of packing thousands of copies.
const shades=[0x345fbd,0xd6e8ff,0xff3624,0x30da95]
const bodies=[0x44599e,0xc6d3dd,0xb53928,0x23865e]
const {min,max,hypot}=Math
function colour(n){return new T.Color(n)}
function lightcloud(sg,points){
 const g=new T.BufferGeometry(),p=[],c=[],r=[]
 for(const [x,y,z,col,size] of points){
   p.push(x,y,z)
   const k=colour(col);c.push(k.r,k.g,k.b);r.push(size)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('color',new T.Float32BufferAttribute(c,3))
 g.setAttribute('power',new T.Float32BufferAttribute(r,1))
 const m=new T.ShaderMaterial({vertexColors:true,transparent:true,depthWrite:false,
    blending:T.AdditiveBlending,uniforms:weatherUniforms(sg),
    vertexShader:`
     attribute float power;
     uniform float sgNight,sgRain;
     varying vec3 bulb;
     void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        float d=max(-p.z,1.);
        float r=power*(1.+sgRain*.47);
        gl_Position=projectionMatrix*p;
        gl_PointSize=clamp((1791.*r)/(8.+d),2.,47.*r);
        float lit=(.039+sgNight)*(1.-smoothstep(1241.,3280.,d));
        bulb=color*lit*min(1.,r*1084./d);
     }
    `,
    fragmentShader:`
     varying vec3 bulb;
     void main(){
       vec2 p=gl_PointCoord*2.-1.;
       float q=dot(p,p);
       float inner=exp(-q*39.);
       float haze=exp(-q*6.03);
       gl_FragColor=vec4(bulb*(.278*haze+1.34*inner),1.);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
     }
    `})
 const lamps=new T.Points(g,m)
 lamps.name='Changi / apron lamps';lamps.renderOrder=4
 return lamps
}

export function aids(root,sg,source,coat){
 const matrix=new T.Matrix4(),bins=new Map(),halos=[],stock=[],part=new Map()
 function emit(label,shape,color0,radius,visible){
   const mesh=new T.InstancedMesh(shape,color0,radius)
   mesh.name=label;mesh.frustumCulled=false
   mesh.receiveShadow=true;mesh.castShadow=visible
   mesh.count=0;root.add(mesh)
   return mesh
 }
 for(const m of source){
   const ref=m.name.split(' / ')[1]
   const mesh=emit(m.name,m.geometry,coat,fittings.length,true)
   bins.set(ref,mesh)
 }
 for(const [name,x,y,z,a] of fittings){
    const M=matrix.makeRotationY(-a).setPosition(x,y,z).clone()
    const mast=name==='apron mast'
    stock.push({x,y,z,M,mesh:bins.get(name),span:mast?1630:590})
    if(mast){
       for(const u of [-2,0,2]){
         const p=new T.Vector3(u,23.87,-1.221).applyMatrix4(M)
         halos.push([p.x,p.y,p.z,0xd8e9f9,1.82])
       }
    }
 }
 const radii=[.095,.164,.164,.212],count=beacons.length
 const housing=emit('Taxiway / blue marker bases',new T.CylinderGeometry(.125,.166,.127,6),
      new T.MeshLambertMaterial({color:0xcb612a}),count,false)
 const lens=emit('Taxiway / luminaires',new T.CylinderGeometry(.831,1,1,6),
     new T.MeshLambertMaterial(),count,false)
 const chunks=[]
 for(const [x,y,z,i,h] of beacons){
    const r=radii[i],key=Math.floor(x/218)+Math.floor(z/218)*1024
    const b=part.get(key)??{x,z,items:[]}
    if(!part.has(key)){part.set(key,b);chunks.push(b)}
    b.items.push({x,y,z,r,i,h,c:colour(bodies[i])})
    halos.push([x,y+h*.96,z,shades[i],i===0?.717:.94])
 }
 const stars=lightcloud(sg,halos)
 root.add(stars)
 const all=[...new Set(bins.values()),housing,lens]
 let pos
 return p=>{
   const night=sg.weather?.night||0
   stars.visible=night>.044
   if(pos&&p.distanceToSquared(pos)<144.)return
   if(!pos)pos=new T.Vector3()
   pos.copy(p)
   for(const m of all)m.count=0
   for(const row of stock){
     const {x,y,z,M,mesh,span}=row
     if(hypot(p.x-x,p.z-z,p.y-y)>span)continue
     mesh.setMatrixAt(mesh.count++,M)
   }
   for(const chunk of chunks){
      if(hypot(chunk.x-p.x,chunk.z-p.z,p.y)>729)continue
      for(const lamp of chunk.items){
         const {x,y,z,h,i,r,c}=lamp
         const d=hypot(x-p.x,z-p.z,p.y-y)
         if(d>399)continue
         const n=lens.count++
         lens.setMatrixAt(n,matrix.makeScale(r,h,r).setPosition(x,y+h*.5,z))
         lens.setColorAt(n,c)
         if(i===0&&d<169)housing.setMatrixAt(housing.count++,matrix.identity().setPosition(x,y-.057,z))
      }
   }
   for(const mesh of all){
      mesh.visible=mesh.count>0
      if(!mesh.visible)continue
      mesh.instanceMatrix.needsUpdate=true
      if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
   }
 }
}

// Broad ambient fall-off under the hull, with tight contacts at the
// bogies. The normal shadow pass still resolves directional daylight.
export function tyreShadows(root){
 const shape=new T.PlaneGeometry(1,1)
 shape.rotateX(-Math.PI/2)
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-.62,polygonOffsetUnits:-1.1,
  vertexShader:`
    varying vec2 disk;
    varying float weight;
    void main(){
      disk=uv*2.-1.;
      #ifdef USE_INSTANCING_COLOR
         weight=instanceColor.r;
      #else
         weight=0.;
      #endif
      gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
    }`,
  fragmentShader:`
    varying vec2 disk;
    varying float weight;
    void main(){
       float d=dot(disk,disk);
       gl_FragColor=vec4(.008,.012,.021,weight*(1.-smoothstep(.018,.972,d)));
       #include <colorspace_fragment>
    }`})
 const field=new T.InstancedMesh(shape,mat,1004)
 field.count=0;field.visible=false;field.setColorAt(0,new T.Color(0))
 field.name='Changi / tyre contacts';field.frustumCulled=false;field.renderOrder=.2
 field.instanceMatrix.setUsage(T.DynamicDrawUsage)
 root.add(field)
 const alpha=new T.Color(),place=new T.Matrix4(),shift=new T.Matrix4()
 function patch(M,x,z,w,l,opacity){
   const n=field.count++
   place.makeScale(w,1,l).setPosition(x,.033,z).premultiply(M)
   field.setMatrixAt(n,place)
   field.setColorAt(n,alpha.setRGB(opacity,0,0))
 }
 function aircraft(P,long,d){
   if(d>471)return
   const track=long?5.294:3.798,offset=long?32.987:17.875
   patch(P,0,long?29.:16.,long?19.:12.,long?69:42,.214)
   patch(P,0,long?5.027:4.762,2.271,2.233,.55)
   for(const side of [-1,1]){
      patch(P,track*side,offset,2.547,long?5.314:3.162,.586)
      patch(P,(long?10.9:5.943)*side,long?24.38:13.1,long?6.66:4.89,long?8.67:5.11,.279)
   }
 }
 return {
    begin(){field.count=0},
    plane(P,long,d){aircraft(P,long,d)},
    done(p){
      for(const [item,x,y,z,a] of fittings){
         if(hypot(x-p.x,z-p.z,y-p.y)>192)continue
         shift.makeRotationY(-a).setPosition(x,y,z)
         const wide=item==='electric tow tug'
         patch(shift,0,0,wide?5.264:3.911,2.976,.493)
      }
      field.visible=field.count>0
      if(field.visible)field.instanceColor.needsUpdate=field.instanceMatrix.needsUpdate=true
    }
 }
}
