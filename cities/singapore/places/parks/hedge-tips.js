// A cut hedge is a loose shell of shoots. The permanent folded leaves
// are part of the Jewel survey. Additional close-up pairs emerge from
// the same sheared surface. Both use one physical midrib and vein model.
import * as T from 'three'
import {plate} from '../../../../src/models/materials/stone.js'
import {weatherUniforms} from '../../render/weather.js'
import attractions from '../../art/sg-resort/jewel-attractions.json' with {type:'json'}
const {cos,sin,sqrt,max,min,abs,floor,hypot,PI}=Math
const {maze}=attractions
const [mx,mz]=maze.center,c=cos(maze.rotation),s=sin(maze.rotation)
const y0=27.18
const {smoothstep:ease}=T.MathUtils
const height=(x,z)=>1.776+.022*sin(x*4.331+z*.931)+.018*cos(z*3.16-x*.441)+.012*sin(28*x-17*z)
const clear=maze.shootClearances
function skin(sg,instanced){
 const m=new T.MeshPhongMaterial({vertexColors:!instanced,side:T.DoubleSide,
    specular:0x111008,shininess:29})
 m.userData.disposable=true
 m.customProgramCacheKey=()=> 'Jewel / myrtle / '+instanced
 m.onBeforeCompile=program=>{
   const atmos=weatherUniforms(sg)
   program.uniforms.botany={value:plate('sand')}
   for(const k of ['sgDay','sgNight','sgLightDir','sgTime','sgDirect'])program.uniforms[k]=atmos[k]
   program.vertexShader=`
     uniform float sgTime;
     varying vec2 blade;
     varying float head;
   `+program.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     blade=uv;
     #ifdef USE_INSTANCING
        // Air under the glass shell is quiet. A passing shoulder bends
        // only the outer tips along their own local blade axes.
        vec3 base=(modelMatrix*instanceMatrix[3]).xyz;
        float d=distance(cameraPosition,base);
        float radius=1.-smoothstep(3.17,5.29,d);
        float push=1.-smoothstep(.172,.417,d);
        vec2 wave=instanceMatrix[3].xz;
        float gust=.028*cos(sgTime*2.04+wave.x*4.29-wave.y*6.72);
        float tremor=.045*sin(sgTime*4.38+wave.y*10.412+wave.x*3.093);
        transformed.z+=(tremor+gust-push*.61)*blade.y*blade.y;
        transformed*=radius;
        head=smoothstep(27.42,29.01,base.y);
     #else
        head=smoothstep(27.42,29.01,position.y);
     #endif
   `)
   program.fragmentShader=`
     varying vec2 blade;
     varying float head;
     uniform vec3 sgLightDir;
     uniform sampler2D botany;
     uniform float sgDay,sgNight,sgDirect;
   `+program.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 eye=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
      vec3 n=inverseTransformDirection(normal,viewMatrix);
      vec3 base=diffuseColor.rgb;
      float x=abs(blade.x);
      float t=blade.y;
      float arch=4.*t*(1.-t);
      float limit=pow(max(.0001,arch),.703)*(.787+.123*t-.156*t*t*t);
      float foot=max(fwidth(blade.x),fwidth(t));
      float softness=.018+min(.057,foot*.453);
      float detail=1.-smoothstep(.119,.457,foot);
      vec2 cell=texture2D(botany,blade*vec2(.281,1.033)+base.rg*2.548).rg-.5;
      vec2 wrinkle=texture2D(botany,blade*vec2(.049,.166)+base.rr*3.18).rg-.5;
      limit+=detail*(cell.r*.064+wrinkle.g*.062);
      if(x>limit+softness)discard;
      float vein=1.-smoothstep(0.,softness+.075-.05*t,x);
      float line=abs(fract(5.76*t-1.625*x+.61*x*x+blade.x*.193+wrinkle.g*.266)-.5);
      float veins=(1.-smoothstep(.025,.149+foot*.83,line))*(1.-x*.742);
      float edge=1.-smoothstep(0.,.068+softness,limit-x);
      vec3 young=mix(vec3(.758,.881,.799),vec3(1.037,1.086,1.127),head);
      float facing=mix(.879,1.067,smoothstep(-.03-softness,.041+softness,blade.x));
      vec3 pigment=base*young*vec3(.833,.909,1.123)*facing*(.648+.374*t+.035*arch);
      float rim=pow(max(0.,dot(n,eye)),2.64);
      float corrugation=sin((.48-line)*12.)*(1.-smoothstep(.0,.216,foot));
      float shade=.751+.39*t+.129*arch-.186*x;
      pigment*=shade*(1.+detail*(.242*veins+.13*edge+.086*corrugation+.716*cell.r+.799*wrinkle.g));
      pigment+=vec3(.014,.014,.013)*(1.-rim)*(.9+cell.g)*(.5+.5*sgDay);
      pigment=mix(base.g*vec3(.316,.247,.121),pigment,smoothstep(.012,.121,t));
      pigment+=base.g*vec3(.627,.535,.213)*vein*detail*(1.-.69*t);
      float backlit=max(-dot(n,sgLightDir),0.)*.463;
      float sun=max(dot(n,sgLightDir),0.);
      float gloss=pow(max(0.,dot(n,normalize(eye+sgLightDir+vec3(.0,.28,.0)))),19.);
      float variation=smoothstep(.017,.69,base.g)*.4+.811;
      vec3 sky=vec3(.726,.786,.842)*(.572+.227*n.y+.259*head);
      vec3 ray=vec3(1.,.92,.74)*(sun*.378+backlit)*sgDirect;
      vec3 bounce=sky*(.19+.79*sgDay)+ray+sgNight*vec3(.329,.27,.166);
      float surface=mix(.826,1.,smoothstep(.11,.91,t));
      outgoingLight=surface*(pigment*bounce+min(outgoingLight,base*2.)*.159);
      outgoingLight+=gloss*vec3(.069,.078,.073)*variation*sgDirect;
      #include <opaque_fragment>
   `)
 }
 return m
}
// The packed Blender quads in jewel_park.leaf() form two separate
// lanes along one vein. Use the index stream, not vertex order: coincident
// vertices may have been welded on export.
function veins(g){
 const a=g.index.array
 const uv=new Float32Array(g.attributes.position.count*2)
 const lane=[[0,0],[-.971,.372],[-.851,.683],[0,1],[0,0],[0,1],[.817,.697],[.977,.39]]
 for(let i=0;i<a.length;i+=12){
    for(let k=0;k<8;k++){
       const at=a[i+[0,1,2,5,6,7,8,11][k]]*2
       uv[at]=lane[k][0];uv[at+1]=lane[k][1]
    }
 }
 g.setAttribute('uv',new T.BufferAttribute(uv,2))
}
function bladeGeometry(){
 const g=new T.BufferGeometry()
 const coords=[],uv=[],tri=[]
 for(const t of [0,.241,.49,.758,1]){
   const width=t===0||t===1?.036:1.04*sqrt(4*t*(1.-t))
   const j=coords.length/3
   for(let i=-1;i<2;i++){
      const x=width*i
      coords.push(x+.241*t*(1.-t),t,1.176*t*(1.-t)-.203*abs(x)+x*t*.196)
      uv.push(x,t)
   }
   if(j)for(let k=j;k<j+2;k++)tri.push(k-3,k-2,k,k,k-2,k+1)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(coords,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(tri);g.computeVertexNormals()
 return g
}
function patches(){
 const bins=new Map()
 const span=maze.step*.5,d=maze.width*.5
 function wall(i,j){return maze.plan[j]?.[i]==='#'}
 function add(x,z,u,v){
    const key=floor((x+u)/6.25)+13*floor((z+v)/6.25)
    let bin=bins.get(key)
    if(!bin){
       bin={panes:[],n:0,x0:x,x1:x,z0:z,z1:z,id:bins.size+211}
       bins.set(key,bin)
    }
    const n=Math.round(hypot(u-x,v-z)*126)
    bin.panes.push({x,z,u,v,n})
    bin.n+=n
    bin.x0=min(bin.x0,x,u);bin.x1=max(bin.x1,x,u)
    bin.z0=min(bin.z0,z,v);bin.z1=max(bin.z1,z,v)
 }
 for(let j=0;j<17;j++){
   const oz=span*(j-8),rz=j%2?span-d:d,z=oz-rz,v=oz+rz
   for(let i=0;i<25;i++){
     if(!wall(i,j))continue
     const ox=span*(i-12),rx=i%2?span-d:d,x=ox-rx,u=ox+rx
     if(!wall(i,j-1))add(x,z,u,z)
     if(!wall(i+1,j))add(u,z,u,v)
     if(!wall(i,j+1))add(u,v,x,v)
     if(!wall(i-1,j))add(x,v,x,z)
   }
 }
 return Array.from(bins.values())
}
function shoots(bin,geometry,material){
 let seed=bin.id*1721447
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const mesh=new T.InstancedMesh(geometry,material,bin.n*3)
 const leaf=new T.Matrix4(),normal=new T.Vector3(),blade=new T.Vector3(),across=new T.Vector3()
 const green=new T.Color()
 mesh.name='Hedge tips / '+bin.id
 mesh.receiveShadow=true
 let count=0
 for(const {x,z,u,v,n} of bin.panes){
   const w=hypot(u-x,v-z),nx=(v-z)/w,nz=(x-u)/w
   const A=nx*c-nz*s,B=nx*s+nz*c
   for(let k=0;k<n;k++){
     const t=rand(),X=x+(u-x)*t,Z=z+(v-z)*t
     const Y=k%6===0?1.674+.106*rand():.266+1.435*sqrt(rand())
     const crest=height(X,Z)
     if(Y>.81&&Y<1.82&&clear.some(q=>(q[0]-X)**2+(q[1]-Z)**2<.433**2))continue
     const taper=ease(min(t,1.-t)*w,0,.136)
     const rough=.0065*sin(23.258*X+9.73*Z-21.137*Y)+.0091*cos(8.57*Z-11.61*X-Y*17)
     const off=(rough-.017*ease(Y,1.58,1.788)-.048*(1.-ease(Y,.113,.6)))*taper-.008
     const ax=mx+c*X-s*Z+A*off,az=mz+s*X+c*Z+B*off
     const ay=y0+Y+(crest-1.802)*(Y-.178)/1.624
     const phase=rand()*2*PI,branch=rand()
     const flush=ease(Y,1.31,1.83)
     const hue=.059+.147*rand()+.053*flush
     for(let j=rand()>.54?2:1;j>=0;j--){
        const q=phase+j*(2.471+.319*rand())
        const t0=cos(q),up=sin(q)+.276+flush*.449
        const out=.307+.691*rand()
        const len=.045+.047*rand(),r=len*(.151+.078*rand())
        blade.set(B*t0+out*A,up,-A*t0+out*B).normalize()
        across.set(B*up,-t0,-A*up).normalize().applyAxisAngle(blade,(rand()-.5)*1.33)
        normal.crossVectors(across,blade).normalize()
        across.multiplyScalar(r);blade.multiplyScalar(len);normal.multiplyScalar(len*.43)
        leaf.makeBasis(across,blade,normal)
        leaf.setPosition(ax,ay,az)
        mesh.setMatrixAt(count,leaf)
        const val=hue*(.74+.61*rand())
        green.setRGB(val*(.257+.198*branch+.163*flush),val,val*(.094+.13*rand()))
        if(branch>.985&&flush>.4)green.setRGB(val*.92,val*.769,val*.205)
        mesh.setColorAt(count++,green)
     }
   }
 }
 mesh.count=count;mesh.computeBoundingSphere()
 return mesh
}
export function hedgeShoots(root,sg){
 const folded=root.children.find(o=>o.name==='Hedge / lanceolate leaves')
 if(folded){
    veins(folded.geometry)
    folded.material=skin(sg,false)
 }
 const bins=patches()
 const geometry=bladeGeometry(),material=skin(sg,true)
 return local=>{
    const X=local.x-mx,Z=local.z-mz
    const x=X*c+Z*s,z=Z*c-X*s
    const dy=max(0,local.y-y0-1.92,y0-local.y)
    for(const bin of bins){
       const dx=max(0,bin.x0-x,x-bin.x1),dz=max(0,bin.z0-z,z-bin.z1)
       const d2=dx*dx+dz*dz+dy*dy
       if(d2<49&&!bin.mesh){
          bin.mesh=shoots(bin,geometry,material)
          root.add(bin.mesh)
       }
       if(bin.mesh)bin.mesh.visible=d2<36
    }
 }
}
