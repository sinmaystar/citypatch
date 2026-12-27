import * as T from 'three'
import {pi,sides,joint,piece} from '../../../src/models/actors/actors-model.js'
import {alloy,lamp,bezel,graphite,titanium,rubber,fair} from './falcon-shape.js'
import {pipe} from '../../../src/models/actors/rig-surfaces.js'
import {laminate,smoothGlass} from './falcon-glass.js'

const canopyRows=[
 [-3.88,2.058,.087,.076],[-3.74,2.071,.231,.196],[-3.458,2.068,.335,.415],
 [-3.227,2.062,.389,.589],[-2.948,2.058,.43,.764],[-2.636,2.054,.459,.868],
 [-2.383,2.056,.47,.886],[-2.047,2.056,.469,.843],[-1.749,2.07,.449,.77],
 [-1.399,2.095,.414,.634],[-1.144,2.164,.319,.424],[-.85,2.241,.216,.175],[-.668,2.261,.073,.019]
]
const hingeY=2.126,hingeZ=-1.076
export function cockpit(parent,mat,key,accent){
 const lid=joint(parent,0,hingeY,hingeZ)
 const arch=joint(lid,0,-hingeY,-hingeZ)
 const glass=laminate(false)
 for(const moving of [false,true]){
   const group=moving?arch:parent
   const rows=moving?canopyRows.slice(3):canopyRows.slice(0,4)
   const cover=new T.Mesh(fair(smoothGlass(rows),32,true),glass)
   cover.name=moving?'falcon-canopy':'falcon-windshield'
   cover.renderOrder=2
   group.add(cover)
   piece(group,moving?'falcon-frame':'falcon-bow',mat,({add,tube,bar})=>{
      const n=moving?28:12
      for(const s of sides){
        const rim=rows.map(([z,y,w])=>[s*w,y,z])
        pipe(add,graphite,rim,.036,n,8)
        pipe(add,bezel,rim.map(([x,y,z])=>[x+.012*s,y+.017,z]),.022,n,7)
        for(let j=1;j<rows.length;j++){
           const [z,y,w]=rows[j]
           tube(titanium,s*(w+.034),y+.017,z,.007,.009,0,pi*.5,.007,6)
        }
      }
      for(const j of moving?[3,10,12]:[0,3]){
        const [z,y,w,h]=canopyRows[j]
        const q=j===3?(moving?.016:-.017):0
        const section=Array.from({length:23},(_,i)=>[w*Math.cos(pi*i/22),y+h*Math.sin(pi*i/22),z+q])
        pipe(add,bezel,section,j===3?.019:.03,28,7)
        if(j===3){
           const outer=section.map(([x,y,z])=>[x*1.012,y+.005,z+(moving?.014:-.014)])
           pipe(add,moving?rubber:titanium,outer,.009,24,6)
           if(moving)for(let i=1;i<22;i+=2)bar(titanium,section[i],
             [section[i][0]*1.041,section[i][1]+.021*Math.sin(pi*i/22),section[i][2]],.0046,5)
        }
      }
   })
 }
 piece(parent,key+'tub',mat,({add,box,bar})=>{
   for(const s of sides){
     // The aft shelf closes the crescent between the seat and hinge.
     box(graphite,s*.171,2.081,-1.739,.347,.096,.342,.029,.036)
     for(let i=0;i<6;i++)bar(bezel,[s*.077,2.139,-1.883+.048*i],[s*.258,2.139,-1.883+.048*i],.013,5)
     const rail=canopyRows.map(([z,y,w])=>[s*(w+.012),y-.036,z])
     pipe(add,graphite,rail,.053,24,8)
     pipe(add,accent,rail.map(([x,y,z])=>[x+.049*s,y-.015,z]),.015,24,6)
   }
 })
 return lid
}

export function store(hardpoint,mat,key,accent){
 return piece(hardpoint,key+'store',mat,({bar,quad,ring})=>{
   bar(0xd8dad3,[0,0,-.86],[0,0,.883],.088,12)
   bar(bezel,[0,0,-1.041],[0,0,-.854],.033,12,.088)
   bar(titanium,[0,0,-1.152],[0,0,-1.04],.004,10,.033)
   bar(graphite,[0,0,.874],[0,0,.931],.077,12,.065)
   for(const [z,c] of [[-.687,accent],[.218,bezel],[.257,bezel],[.52,accent]])ring(c,0,0,z,.085,.009)
   for(const s of sides)for(const d of sides){
     const at=(n,z)=>[s*n,d*n,z]
     quad(0x98aab3,at(.047,.444),at(.177,.761),at(.177,.888),at(.047,.844))
     quad(bezel,at(.047,-.522),at(.109,-.282),at(.109,-.25),at(.047,-.27))
   }
 })
}

export function engine(parent,mat,s,thrust){
 const axis=joint(parent,s*.637,1.661,4.775)
 piece(axis,'falcon-engine',mat,({bar,ring,quad})=>{
   bar(graphite,[0,0,-.069],[0,0,.268],.471,24,.442)
   ring(alloy(0x978573),0,0,.112,.457,.021,0,0,30)
   ring(bezel,0,0,.201,.451,.026,0,0,30)
   const n=18,step=pi*2/n
   for(let j=0;j<n;j++){
     const p=(u,r,z)=>[Math.cos((j+u)*step)*r,Math.sin((j+u)*step)*r,z]
     const shade=alloy([0x7f837c,0x676d72,0x948f82][j%3])
     quad(bezel,p(-.54,.441,.196),p(.54,.441,.196),p(.55,.386,.628),p(-.55,.386,.628))
     quad(shade,p(-.44,.465,.176),p(.44,.465,.176),p(.38,.399,.668),p(-.38,.399,.668))
     quad(alloy(0x30353b),p(-.54,.369,.65),p(.54,.369,.65),p(.59,.284,.26),p(-.59,.284,.26))
     bar(titanium,p(-.37,.4,.666),p(.37,.4,.666),.009,5)
     bar(alloy(0x72634f),p(-.29,.469,.186),p(.29,.469,.186),.017,6)
     bar(alloy(0xa4a593),p(-.386,.451,.298),p(-.37,.403,.618),.006,5)
   }
   ring(bezel,0,0,.652,.377,.019,0,0,28)
   ring(alloy(0x934527),0,0,.342,.284,.027)
   ring(bezel,0,0,.351,.177,.026)
   bar(graphite,[0,0,.26],[0,0,.401],.145,16,.068)
 })
 const plume=new T.Mesh(new T.BoxGeometry(.87,.87,1).translate(0,0,.5),thrust)
 plume.frustumCulled=false
 plume.position.z=.568
 plume.renderOrder=1
 const throat=new T.Mesh(new T.CircleGeometry(.309,28).translate(0,0,-1),thrust)
 throat.position.z=1.406
 throat.renderOrder=1
 axis.add(plume,throat)
 return {axis,plume,throat}
}
export function exhaust(){
 const material=new T.ShaderMaterial({
  uniforms:{fire:{value:new T.Vector3()}},
  transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
  vertexShader:`varying vec3 p;varying vec3 eye;
    void main(){
      p=position;
      eye=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
  fragmentShader:`
    uniform vec3 fire;
    varying vec3 p;
    varying vec3 eye;
    void main(){
      float strength=fire.x,boost=fire.y,t=fire.z;
      vec3 warm=vec3(1.,.21,.037),hot=vec3(.156,.411,1.);
      vec3 color=mix(warm,hot,boost);
      float opacity;
      if(p.z<-.5){
        float radius=length(p.xy);
        float jet=1.-smoothstep(.04,.32,radius);
        float halo=exp(-abs(.26-radius)*41.);
        color=mix(color,vec3(1.,.85,.54),.74*jet+.13*halo);
        opacity=strength*(.48+jet*.69+halo*.45);
      }else{
        if(!gl_FrontFacing)discard;
        // Analytic ray interval through a small volume. Summing across the
        // plume keeps the edge soft even when viewed straight down the jet.
        vec3 d=normalize(p-eye);
        vec3 hit=(mix(vec3(-.435,-.435,0.),vec3(.435,.435,1.),step(vec3(0.),d))-p)/d;
        float len=max(0.,min(hit.x,min(hit.y,hit.z)));
        float density=0.,core=0.;
        for(int j=0;j<12;j++){
          vec3 q=p+d*(float(j)+.5)*len/12.;
          float u=q.z;
          float w=.233-.099*u+.023*cos(21.*u-2.5*t);
          float radial=dot(q.xy,q.xy)/(w*w);
          float f=(1.-u)*(1.-u)*(.82+.18*cos(22.*u-3.2*t));
          density+=exp(-radial)*f;
          core+=exp(-radial*3.8)*f;
        }
        color=mix(color,vec3(.71,.89,1.),min(core*len,.69)*boost);
        opacity=strength*len*(.12+.111*boost)*(density+core*.47);
      }
      gl_FragColor=vec4(color,opacity);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
 })
 material.forceSinglePass=true
 return material
}
