import * as T from 'three'
import {joint,piece,sides} from '../../../src/models/actors/actors-model.js'
import {plate} from '../../../src/models/materials/stone.js'

const materials=[]
export function laminate(warm){
 const i=+!!warm
 if(materials[i])return materials[i]
 const sky=plate('sky')
 const glass=new T.MeshStandardMaterial({color:warm?0x757768:0x526777,roughness:.106,
   metalness:.313,transparent:true,opacity:.254,depthWrite:false,envMapIntensity:1.42})
 glass.customProgramCacheKey=()=>'canopy • '+i
 glass.onBeforeCompile=s=>{
    if(sky)s.uniforms.canopySky={value:sky}
    s.fragmentShader=(sky?'uniform sampler2D canopySky;\n':'')+s.fragmentShader
       .replace('#include <opaque_fragment>',`
         vec3 v=normalize(vViewPosition);
         float glancing=pow(1.-clamp(dot(v,normal),0.,1.),2.94);
         vec3 ray=inverseTransformDirection(reflect(-v,normal),viewMatrix);
         float height=asin(clamp(ray.y,0.,1.))*.63661977;
         float u=atan(ray.x,-ray.z)*.159154943+.95216;
         vec3 cloud=${sky?'texture2D(canopySky,vec2(u,height-.0293*sin(height*3.14159))).rgb':'vec3(.421,.548,.763)'};
         vec3 tint=mix(vec3(.084,.102,.103),cloud,smoothstep(-.06,.069,ray.y));
         vec3 film=${warm?'vec3(.159,.121,.038)':'vec3(.064,.113,.136)'};
         float line=1.-smoothstep(.012,.082,abs(ray.y));
         outgoingLight+=film*(.38+glancing*.71)+tint*(.286+.293*glancing)+line*vec3(.17,.164,.153);
         diffuseColor.a+=glancing*.581+.079*line;
         #include <opaque_fragment>
       `)
 }
 return materials[i]=glass
}

// Interpolate cross-sections in the direction of flight. Keep exact
// rows at the fixed windscreen, bow and hinge so their shadows coincide.
export function smoothGlass(rows){
 const result=[]
 for(let i=0;i<rows.length-1;i++)for(let j=0;j<3;j++){
   const t=j/3
   result.push(rows[i].map((b,k)=>{
      const a=rows[Math.max(0,i-1)][k],c=rows[i+1][k],d=rows[Math.min(i+2,rows.length-1)][k]
      return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*b-a-3*c+d)))
   }))
 }
 result.push(rows.at(-1))
 return result
}

const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.31,metalness:.58})
export function hingeRams(parent,manta,hood){
 const y=manta?2.031:2.126,z=manta?-1.5:-1.076
 const width=manta?.438:.418
 // The bare cylinder is hidden behind the seat when the canopy is down.
 const aft=[manta?1.951:2.002,manta?-1.755:-1.681]
 const roof=[manta?1.997:2.056,manta?-2.083:-2.047]
 const ram=joint(parent,0,...aft),rod=joint(parent)
 const key='Flight • actuator '+!!manta
 piece(hood,key+' clevis',mat,({tube,box})=>{
    const u=roof[0]-y,w=roof[1]-z
    for(const s of sides){
       box(0x303738,s*(width+.036),u,w,.081,.061,.104,.009)
       tube(0x50575b,width*s,u,w,.023,.052,0,Math.PI*.5,.023,9)
       tube(0xb8b8b2,width*s,u,w,.012,.065,0,Math.PI*.5,.012,8)
    }
 })
 piece(ram,key,mat,({tube})=>{
    for(const s of sides){
       tube(0x2b343a,width*s,.128,0,.02,.276,0,0,.021,9)
       tube(0xb3b2a9,width*s,.261,0,.022,.021,0,0,.022,9)
       tube(0x292d30,width*s,.274,0,.019,.008,0,0,.019,9)
       tube(0xab9b67,width*s,.053,0,.022,.023,0,0,.022,9)
       tube(0x555e5d,width*s,.009,0,.028,.048,0,Math.PI*.5,.028,9)
    }
 })
 piece(rod,key+' stem',mat,({tube})=>{
    for(const s of sides){
       tube(0xb7bdbb,width*s,-.5,0,.013,1,0,0,.013,9)
    }
 })
 return open=>{
    const a=open*(manta?.912:.761),c=Math.cos(a),s=Math.sin(a)
    const dy=y+(roof[0]-y)*c-(roof[1]-z)*s-aft[0]
    const dz=z+(roof[0]-y)*s+(roof[1]-z)*c-aft[1]
    rod.rotation.x=ram.rotation.x=Math.atan2(dz,dy)
    rod.position.set(0,dy+aft[0],dz+aft[1])
    rod.scale.y=Math.max(.003,Math.hypot(dy,dz)-.235)
 }
}
