import * as T from 'three'
import {joint,piece,half,sides} from '../../../src/models/actors/actors-model.js'

// A small shared relief map. Read in wheel space so moulded lettering,
// balance marks and scuffs stay fixed to the sidewall during rollout.
let stamp
function sidewall(){
 if(stamp)return stamp
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=384
 const c=canvas.getContext('2d')
 c.translate(192,192)
 c.fillStyle='#808080';c.fillRect(-192,-192,384,384)
 c.font='bold 18px Arial';c.textAlign='center'
 for(const [text,angle] of [['CITYPATCH',0],['TUBELESS',Math.PI]]){
   for(let i=0;i<text.length;i++){
     c.save();c.rotate(angle+(i-(text.length-1)*.5)*.116)
     c.fillStyle='#363636';c.fillText(text[i],0,-134)
     c.fillStyle='#b0b0b0';c.fillText(text[i],0,-135)
     c.restore()
   }
 }
 c.fillStyle='#dba460';c.fillRect(-122,23,17,5)
 c.fillStyle='#efefde';c.fillRect(-122,30,17,3)
 for(let i=0;i<144;i++){
   c.rotate(Math.PI/72)
   c.fillStyle=i%6?'#969696':'#707070'
   c.fillRect(0,167,1,i%6?5:11)
 }
 stamp=new T.CanvasTexture(canvas)
 stamp.name='Tyre • mould marks'
 return stamp
}

// Wheel-local dimensions are one tyre radius radially and one half-width
// axially. Keep the tread, hub and rotating hardware in a single draw.
function rollingMaterial(){
 const runner=new T.MeshStandardMaterial({vertexColors:true,roughness:.43,metalness:.25})
 const spin=runner.userData.blur={value:0}
 runner.customProgramCacheKey=()=>'flight • wheel'
 runner.onBeforeCompile=shader=>{
  shader.uniforms.spinFade=spin
  const varying='varying vec3 wheelP;\n'
  shader.uniforms.tyreStamp={value:sidewall()}
  shader.vertexShader=varying+shader.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     wheelP=position;`)
  shader.fragmentShader='uniform sampler2D tyreStamp; uniform float spinFade;\n'+varying+shader.fragmentShader.replace('#include <metalnessmap_fragment>',`
     #include <metalnessmap_fragment>
     float radius=length(wheelP.yz);
     float a=abs(fract(wheelP.x*.5+.5)*2.-1.);
     float w=max(.002,.55*fwidth(wheelP.x));
     float d=min(a,abs(a-.409));
     float grooves=1.-smoothstep(.034-w,.034+w,d);
     float tread=smoothstep(.924,.973,radius);
     float ring=abs(abs(radius-.78)-.086);
     float aa=max(.001,.55*fwidth(radius));
     vec2 uvSide=vec2(-wheelP.z*sign(wheelP.x),wheelP.y)*.475+.5;
     vec3 mould=mix(texture2D(tyreStamp,uvSide).rgb,vec3(.5),spinFade);
     float rim=1.-smoothstep(.45,.53,radius);
     float recess=1.-smoothstep(.035,.064,abs(radius-.35));
     float caps=1.-smoothstep(.018,.047,abs(radius-.242));
     // The rotating rows of apertures become circumferential bands.
     // Keep the flange and centre cap sharp when the tyre spins rapidly.
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.475,.503,.526)*(1.-.531*recess-.214*caps),spinFade*rim*smoothstep(.16,.201,radius));
     if(radius>.558){
       float rib=1.-smoothstep(.006-aa,.006+aa,ring);
       float cut=grooves*tread*(1.-smoothstep(.066,.24,w));
       float shoulder=1.-smoothstep(.938,.995,radius);
       diffuseColor.rgb*=(1.26-.27*shoulder)*(1.-.79*cut+.34*rib)*mould*mould*4.;
       diffuseColor.rgb+=max(vec3(0.),mould-.72)*.29;
       roughnessFactor=.82-.14*tread+.13*cut;
       metalnessFactor=.012;
     }`)
 }
 return runner
}

const ivory=0xdee1d9, dull=0x81939b, steel=0x596674, chrome=0xc0d0d6, boot=0x243039
const mount=new T.MeshStandardMaterial({vertexColors:true,roughness:.355,metalness:.3})
mount.onBeforeCompile=shader=>{
 const varying='varying vec3 hardware;\n'
 shader.vertexShader=varying+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   hardware=position;`)
 shader.fragmentShader=varying+shader.fragmentShader.replace('#include <opaque_fragment>',`
   if(abs(vColor.r-.527)<.002){
     // Polished ram and hinge caps reflect a narrow band of horizon.
     vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
     float stripe=1.-smoothstep(.03,.19,abs(ray.y));
     outgoingLight=outgoingLight*.54+vec3(.24,.31,.39)*smoothstep(-.06,.28,ray.y)+.27*stripe;
   }
   if(vColor.r>.93&&vColor.g>.63){
     vec2 lens=vec2(hardware.x,hardware.y+.434)/.06;
     float flutes=.12*sin(lens.x*31.)*sin(lens.y*31.);
     outgoingLight+=vec3(1.18,.91,.61)*(1.-.66*dot(lens,lens)+flutes);
   }
   #include <opaque_fragment>`)
}

// Turn the rubber carcass and dished wheel halves from meridian sections.
// Each nose wheel is two half-widths from the centre of the steering fork.
function rollingStock({add,tube},nose,side,manta){
 for(const s of nose?sides:[side]){
   const cx=nose?2*s:0,n=nose?28:32
   const turn=(c,points,steps=n)=>{
     const section=points.map(([x,r])=>new T.Vector2(r,cx+s*x))
     if(s<0)section.reverse()
     add(new T.LatheGeometry(section,steps),c,0,0,0,0,0,-half)
   }
   const axle=(c,x,r,w,n=16,y=0,z=0)=>tube(c,cx+s*x,y,z,r,w,0,half,r,n)
   const wall=[[.695,.504],[1,.705],[.911,.872],[.748,.966],[.481,.997]]
   turn(0x282b30,[...wall.map(([x,r])=>[-x,r]),[0,1],...wall.reverse()])
   turn(manta?0xbcc7c5:ivory,[[-.753,.08],[-.753,.515],[.889,.543],
      [.958,.516],[.928,.471],[.636,.423],[.636,.162],[.818,.02]],nose?20:24)
   turn(dull,[[.912,.472],[.938,.479],[.95,.495],[.944,.51]],n)
   turn(steel,[[.681,.412],[.687,.417],[.693,.42]],n)
   turn(chrome,[[.826,.169],[.849,.184],[.865,.185]],nose?16:20)
   const count=nose?4:manta?8:10
   for(let i=0;i<count;i++){
     const angle=i*2*Math.PI/count,co=Math.cos(angle),si=Math.sin(angle)
     const recess=(c,d,r,x=.648)=>add(new T.CircleGeometry(r,10),c,cx+s*x,d*co,d*si,0,s*half)
     if(!nose){
       recess(steel,.35,.065)
       recess(0x252e32,.35,.053,.653)
     }
     recess(steel,.242,.043)
     axle(chrome,.69,.027,.109,6,.242*co,.242*si)
     recess(boot,.242,.013,.751)
     if(i%2===0)axle(boot,.685,.016,.039,6,.414*Math.cos(angle+.283),.414*Math.sin(angle+.283))
   }
   axle(boot,.835,.177,.167)
   axle(manta?dull:chrome,.975,.148,.14)
   add(new T.CircleGeometry(.085,12),0x4d5a61,cx+s*1.056,0,0,0,s*half)
   axle(0x222931,-.762,.408,.103)
   if(!nose){
     axle(steel,.742,.023,.211,8,.228,.233)
     axle(0x1b2226,.849,.027,.062,7,.228,.233)
   }
 }
}

// Main brakes and hydraulic lines are fixed to the axle, independent of spin.
function suspension({bar,tube,box},side,x,h,manta){
 const nose=!side,k=side||1
 const enamel=manta?0xb4c2c5:ivory,mark=manta?0x176a73:0xbf3926
 const radius=nose?.062:.079
 const axis=t=>[x*t,h*t,-.134*t]
 const sleeve=(a,b,c,r)=>bar(c,axis(a),axis(b),radius*r,10)
 const pin=(p,length,r)=>{
   const [u,v,z]=p
   tube(steel,u,v,z,r,length,0,half)
   tube(chrome,u,v,z,r*.63,length+.016,0,half,r*.63,6)
 }
 // Shock strut, dust seals, polished ram and transverse trunnion.
 sleeve(-.255,.62,enamel,1)
 sleeve(.28,.317,steel,1.04)
 sleeve(.538,.62,enamel,1.18)
 sleeve(.62,.658,boot,1.08)
 sleeve(.658,.857,chrome,.696)
 sleeve(.82,.925,enamel,.944)
 const elbow=axis(.897)
 bar(enamel,elbow,[x,h,0],radius*.98,10)
 pin(elbow,nose?.119:.191,.047)
 const axle=nose?.22:.226
 tube(steel,x+(nose?0:side*.055),h,0,.054,axle,0,half)
 // Aft stay and paired torque links carry braking loads back to the oleo.
 const upper=[0,.142,.458],hinge=axis(.569)
 bar(enamel,upper,hinge,.033,8)
 bar(dull,upper,[x*.314,h*.329,.151],.046,8)
 pin(hinge,.213,.041)
 const knee=[.756*x,.752*h,.055]
 for(const s of sides){
   const offset=nose?.038:.064
   const link=p=>[p[0]+offset*s,p[1],p[2]]
   bar(enamel,link(hinge),link(knee),.023,6)
   bar(dull,link(knee),link(elbow),.02,6)
 }
 pin(knee,.198,.032)
 const line=[[0,.05,.13],[x*.26,h*.31,.026],[x*.56,h*.554,.018],
   [x*.68,h*.687,.093],[x*.857,h*.877,.11],[x,h,.067]]
 for(const p of line)p[0]-=k*.052
 for(let i=1;i<line.length;i++)bar(boot,line[i-1],line[i],.012,6)
 // Inner door, reinforcing lip and safety stripe. Keep its edge clear of
 // the tread and attach the lower edge with a short actuator.
 const doorX=-k*(manta?.173:.161),z=nose?.128:.085
 const width=nose?.326:.43,angle=-k*(manta?.18:.116)
 box(manta?0x8899a4:0xb5c2c8,doorX,-.347,z,.05,.646,width,.012,0,0,angle)
 box(steel,doorX+k*.023,-.341,z,.019,.502,width*.754,0,0,0,angle)
 box(mark,doorX-k*.029,-.636,z,.058,.023,width,0,0,0,angle)
 for(const a of [-1,1]){
    box(enamel,doorX+k*.032,-.346,z+a*width*.346,.021,.465,.017,0,0,0,angle)
    bar(steel,[doorX,-.142,z+a*width*.41],[doorX,-.142,z+a*width*.24],.023,6)
    for(let j=0;j<3;j++)tube(steel,doorX-k*.03+Math.sin(angle)*(-.109+.136*j),-.238-.136*j,z+a*width*.416,.008,.016,0,half,.008,6)
 }
 box(steel,doorX-k*.03+.19*Math.sin(angle),-.537,z,.012,.067,.143,0,0,0,angle)
 for(let j=0;j<4;j++)box(enamel,doorX-k*.038+Math.sin(angle)*(.177+.009*j),-.524-.009*j,z,.005,.004,j?.09:.12,0,0,0,angle)
 bar(dull,[doorX,-.508,z],axis(.393),.021)
 const label=axis(.43),slant=Math.atan2(x,-h)
 box(boot,label[0]+k*radius,label[1],label[2],.008,.067,.089,0,0,0,slant)
 for(let i=0;i<3;i++)box(dull,label[0]+k*(radius+.005),label[1]+.014*(i-1),label[2],.004,.005,.064-i*.009,0,0,0,slant)
 if(nose){
   // Landing lamp, steering cylinder, tow fittings and a folded launch bar.
   tube(steel,0,-.434,-.128,.086,.092,half,0,.086,18)
   tube(chrome,0,-.434,-.177,.077,.021,half,0,.077,18)
   tube(0xffe6ba,0,-.434,-.19,.06,.01,half,0,.06,18)
   box(enamel,.111,-.418,-.095,.06,.162,.072)
   for(const [i,c] of [0x388d72,0xe7a529,0xa12b24].entries())tube(c,.111,-.374-i*.045,-.135,.017,.017,half,0,.017,8)
   bar(steel,[0,.215,-.431],axis(.307),.032)
   bar(enamel,[0,.215,-.431],[0,-.12,-.19],.05)
   bar(enamel,elbow,[0,h+.339,-.411],.034,8)
   pin([0,h+.339,-.411],.135,.03)
   bar(boot,[.043,-.22,-.059],[.057,-.356,-.127],.011,6)
   bar(steel,[.057,-.356,-.127],[.054,-.558,-.101],.015,7)
   for(let i=-1;i<=1;i++)tube(chrome,.111,-.374-i*.045,-.127,.022,.012,half,0,.022,8)
   bar(mark,[0,h+.246,-.313],[0,h+.281,-.35],.036,8)
 }else{
   const brake=(c,d,r,w)=>tube(c,x+k*d,h,0,r,w,0,half,r,16)
   brake(boot,.049,.117,.042)
   brake(0x907c67,.038,.104,.051)
   brake(steel,.022,.089,.062)
   for(let j=0;j<4;j++)brake(j%2?boot:dull,.029+j*.008,.114,.006)
   const hose=[[x*.295,h*.401,-.089],[x*.586,h*.614,-.116],[x*.701,h*.827,-.154],[x*.928,h*.981,-.141],[x,h,-.084]]
   for(let i=1;i<hose.length;i++){
     bar(boot,hose[i-1],hose[i],.01,6)
     bar(dull,hose[i-1],hose[i-1].map((a,j)=>a+.17*(hose[i][j]-a)),.012,6)
   }
   box(dull,x,h+.046,.081,.098,.088,.062)
   bar(dull,[0,.185,-.439],axis(.341),.029)
   bar(enamel,[0,.185,-.439],[x*.185,h*.133,-.204],.042)
 }
}

export function landingGear(parent,side,manta=false){
 const nose=!side
 const radius=manta?(nose?.184:.248):(nose?.221:.305)
 const halfWidth=manta?(nose?.047:.081):(nose?.056:.099)
 const y=manta?(nose?1.196:1.278):1.323
 const x=side*(manta?.701:.962),z=nose?(manta?-2.823:-2.643):(manta?1.026:1.163)
 const leg=joint(parent,x,y,z),fork=side*(manta?.211:.141)
 const key=manta?'manta-':'falcon-'
 const strut=piece(leg,key+'strut'+side,mount,tools=>suspension(tools,side,fork,radius-y,manta))
 const wheel=joint(leg,fork+side*(halfWidth+.058),radius-y,0)
 const tyre=piece(wheel,key+'wheel'+side,rollingMaterial(),tools=>rollingStock(tools,nose,side,manta))
 tyre.scale.set(halfWidth,radius,radius)
 const offsets=nose?[-2*halfWidth,2*halfWidth]:[0]
 const setStroke=oleo(strut,y-radius)
 leg.userData={strut,wheel,offsets,radius,halfWidth,y,spin:0,setStroke,blur:tyre.material.userData.blur}
 return leg
}

// Split the weight between the fixed sleeve, polished ram, scissor
// linkage and lower yoke. Only the position buffer is local to a leg.
// Updating it also deforms the depth pass, preserving contact shadows.
function oleo(strut,travel){
 const base=strut.geometry,p=base.attributes.position
 const y=new Float32Array(p.count),z=new Float32Array(p.count)
 for(let i=0;i<p.count;i++){
   const t=-p.getY(i)/travel
   y[i]=T.MathUtils.smoothstep(t,.641,.858)
   const knee=T.MathUtils.smoothstep(t,.578,.74)*(1-T.MathUtils.smoothstep(t,.757,.901))
   z[i]=knee*T.MathUtils.smoothstep(p.getZ(i),-.029,.037)*.536
 }
 const g=new T.BufferGeometry(),pos=p.clone()
 pos.setUsage(T.DynamicDrawUsage)
 for(const key in base.attributes)g.setAttribute(key,key==='position'?pos:base.attributes[key])
 g.boundingSphere=base.boundingSphere.clone();g.boundingSphere.radius+=.198
 strut.geometry=g
 let last=0
 return value=>{
    if(Math.abs(value-last)<.00004)return
    last=value
    for(let i=0;i<p.count;i++){
       pos.setY(i,p.getY(i)+y[i]*value)
       pos.setZ(i,p.getZ(i)+z[i]*value)
    }
    pos.needsUpdate=true
 }
}

// The Manta mains fold forward clear of the hover ducts. Kestrel mains
// rotate inboard. Lift the last part of the stroke into the wheel wells.
export function poseGear(plane,legs,gear,dt,speed,compression=0,manta=false){
 const travel=1-gear
 const fold=T.MathUtils.smoothstep(travel,.69,.984)
 const stow=T.MathUtils.smoothstep(travel,.42,1)
 const deck=plane.userData.deckHeight
 const pitch=plane.rotation.x
 for(let i=0;i<legs.length;i++){
   const leg=legs[i],side=i?sides[i-1]:0
   const {strut,wheel,radius,y,setStroke,blur}=leg.userData
   leg.visible=gear>.002
   // Swing the Kestrel trucks aft as they fold inboard. A simple
   // rotation around Z would send both tyres through the centreline.
   // On the Manta the wheel wells sit forward, beside the lift ducts.
   const tilt=travel*(side?(manta?1.551:-1.051):(manta?-1.72:-1.593))
   leg.rotation.set(tilt,0,-side*travel*(manta?.629:1.539),'ZXY')
   leg.position.y=y+stow*(manta?(side?.244:.313):side?.458:.244)
   // Approximate the fore/aft braces closing inside the narrow bay.
   // Only the support assembly folds. The wheel remains round throughout.
   if(!side||manta)strut.scale.z=1-.59*fold
   // During the flare the mains touch before the nose. The strut moves
   // into its sleeve as the fuselage settles, preserving wheel diameter.
   let stroke=compression
   if(deck!==undefined&&gear>.999){
     const up=Math.cos(pitch)
     const gap=plane.position.y+(compression+radius)*up-deck-radius-Math.sin(pitch)*leg.position.z
     if(gap<0)stroke-=gap/Math.max(.8,up)
     if(gap<.02)leg.userData.spin=speed/radius
     else leg.userData.spin*=Math.exp(-dt*1.92)
   }else leg.userData.spin*=Math.exp(-dt*4)
   wheel.position.y=radius-y+stroke
   setStroke(stroke)
   // Fade repeated details as their angular travel exceeds one fastener
   // per frame, retaining the tyre silhouette through a high-speed flare.
   const angular=Math.abs(leg.userData.spin)*Math.max(1/90,dt)
   blur.value=T.MathUtils.smoothstep(angular,.16,.68)
   if(leg.visible)wheel.rotation.x-=leg.userData.spin*dt
 }
}
