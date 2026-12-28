
// The Padang is level at 2 m in the central DEM. Use the mapped pitch
// rings, including the corners occupied by the two clubs. Preserve the
// pedestrian cut through the field near its mid-point.
import * as T from 'three'
import {textureSource} from '../../../src/models/materials/source.js'
import earcut from 'three/src/extras/lib/earcut.js'
import {mesh} from './kit.js'
import {pitches} from './layout.js'
import {canopyShade} from '../places/plants/flora-shade.js'
import turfURL from '../art/sg-ground/leafy_grass.jpg?texture'
const {cos,sin,atan2,hypot}=Math
const angle=atan2(58,103),c=cos(angle),s=sin(angle)
const p=(u,h,t)=>[-3353+u*c+t*s,2.022+h,-1623+u*s-t*c]
let grass
function turf(){
 if(grass)return grass
 const map=new T.TextureLoader().load(textureSource(turfURL))
 map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4
 const m=new T.MeshLambertMaterial({map,side:T.DoubleSide})
 m.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 pitchPt;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
     pitchPt=position;
   `)
   shader.fragmentShader=`varying vec3 pitchPt;
    float chalkMark(float x,float d){
      float w=max(.014,fwidth(x)*.687);
      return (1.-smoothstep(max(0.,d-w),d+w,abs(x)))*min(1.,d/w);
    }
    float boundary(vec2 q,vec2 h){
      vec2 r=abs(q)-h;
      return chalkMark(max(r.x,r.y),.061);
    }
   `+shader.fragmentShader.replace('#include <map_fragment>',`
     vec2 p=vMapUv;
     float cover=dot(texture2D(map,p*.452).rgb,vec3(.284,.682,.034));
     vec2 alternate=mat2(.912,.409,-.409,.912)*p;
     float ground=texture2D(map,alternate*.173).g;
     float edge=texture2D(map,p*.019).g;
     float mow=sin(p.x*.957+p.y*.0012);
     float roller=sin(p.y*.731+p.x*.004);
     vec3 green=mix(vec3(.036,.083,.015),vec3(.168,.262,.086),smoothstep(.054,.467,cover));
     green*=.834+.337*ground+.177*edge+.039*smoothstep(-.13,.12,mow)+.023*roller;
     vec2 cricket=abs(p-vec2(58.,78.));
     float chalk=chalkMark(length(cricket*vec2(1.,.825))-51.3,.055);
     vec2 wicket=cricket-vec2(1.688,11.359);
     float clay=1.-smoothstep(-.1,.17,max(wicket.x,wicket.y));
     green=mix(green,vec3(.264,.211,.115)*(.76+.478*edge+.307*cover),clay*.971);
     if(cricket.x<1.715)chalk+=chalkMark(cricket.y-10.058,.059)+chalkMark(cricket.y-8.844,.061);
     if(abs(cricket.y-9.577)<1.464)chalk+=chalkMark(cricket.x-1.329,.054);
     vec2 yard=abs(p-vec2(58.,234.127));
     chalk=max(chalk,boundary(yard,vec2(34.987,59.884)));
     if(yard.x<35.047){
       chalk+=chalkMark(yard.y-49.991,.06)+chalkMark(yard.y,.063)+chalkMark(yard.y-28.,.054);
       if(mod(yard.x,6.)<3.)chalk+=chalkMark(yard.y-10.,.041);
     }
     if(yard.y<49.996&&mod(yard.y,6.)<3.1)chalk+=chalkMark(yard.x-30.,.043);
     float chalkFade=1.-smoothstep(195.,479.,length(cameraPosition-pitchPt));
     diffuseColor.rgb=mix(green,vec3(.641,.626,.542),min(1.,chalk)*.733*chalkFade);
   `)
 }
 canopyShade(m,'pitchPt')
 return grass=m
}
export function padang(kit,root,sg,tile,level){
 if(tile.id!==-13-7*4096)return
 const vertices=[],indices=[],uv=[]
 for(const ring of pitches){
   const offset=vertices.length/3,j=earcut(ring)
   for(const n of j)indices.push(n+offset)
   for(let i=0;i<ring.length;i+=2){
     const x=ring[i],z=ring[i+1]
     vertices.push(x,2.021,z)
     uv.push((x+3353)*c+(z+1623)*s,(x+3353)*s-(z+1623)*c)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(indices);g.computeVertexNormals()
 mesh(root,'Padang • cricket and rugby pitches',g,turf())
 if(!level)return
 for(const sign of [-1,1]){
   const t=234.127+49.991*sign
   for(const u of [58-2.802,58+2.802]){
     kit.rod(0xe6e3d9,p(u,-.034,t),p(u,10.147,t),.094,.051,7)
     kit.rod(0xf2ede4,p(u,10.147,t),p(u,10.267,t),.052,.019,7)
     kit.rod(0x184c3b,p(u,-.026,t),p(u,1.674,t),.218,.211,8)
     for(const h of [.247,.587,1.316])kit.rod(0xe3ddc6,p(u,h,t),p(u,h+.084,t),.222,.223,8)
   }
   kit.rod(0xdedbd1,p(55.19,3.076,t),p(60.81,3.076,t),.057,.057,7)
   if(level<2)continue
   const v=78+sign*10.058
   for(const u of [57.901,58,58.099])kit.rod(0xd0b278,p(u,-.016,v),p(u,.709,v),.019,.019,7)
   kit.rod(0xa6926f,p(57.888,.715,v),p(58.112,.715,v),.019,.019,6)
   for(let j=0;j<17;j++){
     const a=(j+.5)*Math.PI/17
     const x=58+51.52*cos(a),z=78+62.433*sign*sin(a)
     kit.box(0xe4e5d8,...p(x,.035,z),.318,.072,.187,angle+a)
   }
 }
}

