import * as T from 'three'
import {plate} from '../../../src/models/materials/stone.js'
import {CityKit} from '../../../src/models/structures/kit.js'

const materials=new WeakMap()
function setts(u){
  if(materials.has(u))return materials.get(u)
  // Match the roadbed depth bias. Otherwise its markings reappear
  // through the unmarked stone at low viewing angles.
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,
    polygonOffset:true,polygonOffsetFactor:-.47,polygonOffsetUnits:-.8})
  mat.customProgramCacheKey=()=> 'quarter-setts'
  mat.onBeforeCompile=s=>{
    const {sgNight,sgWet,sgLightDir,compact}=u
    Object.assign(s.uniforms,{sgNight,sgWet,sgLightDir,compact,
      mineral:{value:plate('rock')},wear:{value:plate('asphalt')}})
    const varying='varying vec3 floorPos,cell;\n'
    s.vertexShader=varying+'attribute vec3 joint;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      floorPos=position;
      cell=joint;
    `)
    s.fragmentShader=varying+`
      uniform float sgNight,sgWet,compact;
      uniform vec3 sgLightDir;
      uniform sampler2D mineral,wear;
      float tileNoise(vec2 p){
        vec3 v=fract(p.xyx*vec3(.1131,.103,.093));
        v+=dot(v,v.zxy+19.);
        return fract((v.x+v.y)*v.z);
      }
    `+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 p=floorPos.xz;
      vec3 grain=texture2D(mineral,p*.366).rgb-.501;
      float dust=texture2D(wear,p*.228).b-.502;
      float stain=texture2D(wear,p*.084).b-.502;
      vec2 uv=cell.xy/vec2(.965,.482);
      uv.x+=mod(floor(uv.y),2.)*.5;
      float tone=tileNoise(floor(uv));
      if(cell.z<0.)tone=mix(.49,tone,.39);
      vec2 edge=abs(fract(uv)-.5);
      float gap=min(.5-edge.x,.2499-edge.y*.5)+dust*.017;
      float aa=length(fwidth(p));
      float width=clamp(.004+aa*.3,.003,.017);
      float blend=1.-smoothstep(.014,.154,aa);
      float bevel=(1.-smoothstep(.004,width+.008,gap))*blend;
      float split=(1.-smoothstep(.003,width+.004,gap))*blend;
      vec3 rock=diffuseColor.rgb*mix(vec3(.613,.649,.747),vec3(1.23,1.146,1.051),tone);
      rock*=clamp(.968+grain.z*1.209+dust*.61+stain*.79,.356,1.48);
      float kerb=1.-smoothstep(.03,.291,abs(abs(cell.x)-abs(cell.z)));
      float waterline=clamp(.075+.38*kerb+.24*stain+.2*sgWet,0.,1.);
      rock*=1.-waterline*.382;
      rock*=mix(vec3(1.),vec3(1.,.917,.843),sgWet);
      rock*=1.+.34*bevel-.641*split;
      rock+=vec3(.116,.105,.093)*split*(.66+sgWet*1.22);
      diffuseColor.rgb=rock*(1.-sgWet*.38);
      float row=cell.y+floor(cell.x*.64)*.219;
      float lit=.6+.23*sin(row*.92)+.177*sin(row*2.1);
      float side=smoothstep(.0,.89,abs(cell.x)/abs(cell.z));
      vec3 smoke=vec3(1.,.536,.235);
      totalEmissiveRadiance+=smoke*rock*sgNight*(.1+compact*lit*(.54+side*1.13));
    `).replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      normal=normalize(normal+mat3(viewMatrix)*vec3(grain.x,.0,grain.y)*.47);
    `).replace('#include <opaque_fragment>',`
      vec3 eye=normalize(vViewPosition);
      vec3 light=mat3(viewMatrix)*sgLightDir;
      float rim=pow(1.-max(0.,dot(normal,eye)),3.81);
      float gloss=(.81+.14*tone+dust)*(1.-.72*bevel);
      float spec=pow(max(0.,dot(normal,normalize(eye+light))),48.+32.*sgWet);
      outgoingLight+=gloss*(.036+.21*sgWet)*(rim*vec3(.43,.57,.63)+spec)*(1.-.84*sgNight);
      #include <opaque_fragment>
      #ifndef TONE_MAPPING
        gl_FragColor.a=.125;
      #endif
    `)
  }
  materials.set(u,mat)
  return mat
}

export function paving(root,data,lanes,u){
  const kit=new CityKit(),uv=[]
  for(const lane of lanes){
    const {length,inner,outer,id}=lane
    const count=Math.ceil(length/2.8)
    const cuts=lane.cuts??Array.from({length:count+1},(_,i)=>i*length/count)
    const restrained=id==='xiaopi'||id==='xuexi'||id==='northCourt'||id==='dapi'||id==='yard'
    const grey=id==='guangji'||restrained
    const stone=grey?0x747472:id==='lane'?0x999389:0x81776f
    // Smaller grey setts in the lane and lighter flags at shop doors.
    const scale=restrained?1.191:grey?1.57:1
    function p(t,v,lift=0){
      if(lane.apron&&v===outer)v+=lane.apron(t)
      // At the right-angle turns of Xiaoxuexi a mitre can be
      // longer than the first flagstone. Distribute the skew over
      // the whole run so the inside edge never doubles back.
      const inset=id==='xuexi'?lane.enter+(lane.exit-lane.enter)*t/length:
        t===0?lane.enter:t>=length-.0001?lane.exit:0
      const [x,z]=lane.at(t+v*(inset??0),v)
      // A negative third coordinate selects the quieter colour
      // range of the residential flagstones without a separate batch.
      uv.push(v*scale,(t+lane.offset)*scale,(restrained?-inner:inner)*scale)
      return [x,data.land(x,z)+lane.base+lift,z]
    }
    for(let i=1;i<cuts.length;i++){
      const t=cuts[i-1],a=cuts[i]
      const y=lane.kerb(t),h=lane.kerb(a)
      kit.face(stone,p(t,-inner),p(t,inner),p(a,inner),p(a,-inner))
      for(const side of [-1,1]){
        const v=inner*side,b=v+.2*side,w=outer*side
        kit.face(0x81766c,p(t,v,y),p(a,v,h),p(a,b,h),p(t,b,y))
        if(y+h)kit.face(0x645949,p(t,v),p(a,v),p(a,v,h),p(t,v,y))
        kit.face(restrained?0x7c7a74:grey?0x86827c:0x968674,p(t,b,y),p(a,b,h),p(a,w,h),p(t,w,y))
        kit.face(0x776d64,p(t,w,y),p(a,w,h),p(a,w,-.04),p(t,w,-.04))
      }
    }
  }
  const mesh=kit.put(root,'Hui quarter stone setts',false,setts(u))
  if(mesh)mesh.geometry.setAttribute('joint',new T.Float32BufferAttribute(uv,3))
}
