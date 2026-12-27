import * as T from 'three'
import {piece,half,sides,v} from '../../../src/models/actors/actors-model.js'
import {twill} from '../../../src/models/actors/gear-weave.js'

const {sin,cos,abs}=Math
const graphite=0x282f31,flock=0x242726,cloth=0x363a37,rubber=0x141718,
  anodized=0x3c4849,black=0x1a1e21,steel=0x727773,alloy=0x959684,
  chrome=0xa9a896,drab=0x4b5142,amber=0xc68b30
export function finishBow(m,pulse){
 m.customProgramCacheKey=()=>'Kestrel • cockpit finish'
 m.userData.pilotFinish=true
 m.onBeforeCompile=shader=>{
   const both='varying vec3 cabinPoint; varying float cockpitFinish;\n'
   shader.uniforms.pulse=pulse
   shader.uniforms.cabinGrain={value:twill()}
   shader.vertexShader=both+'attribute float finish;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      cabinPoint=position;
      cockpitFinish=finish;
   `)
   shader.fragmentShader=both+'uniform vec4 pulse; uniform sampler2D cabinGrain;\n'+shader.fragmentShader
     .replace('#include <color_fragment>',`
       #include <color_fragment>
       float fabric=1.-step(.5,abs(cockpitFinish-1.));
       float bright=1.-step(.5,abs(cockpitFinish-2.));
       float metal=1.-step(.5,abs(cockpitFinish-3.));
       vec2 tex=cabinPoint.xy+cabinPoint.z*vec2(.481,.735);
       vec4 wear=texture2D(cabinGrain,tex*3.1)-.5;
       vec4 dust=texture2D(cabinGrain,tex*.87+vec2(.391,.1))-.5;
       diffuseColor.rgb*=1.+dust.a*.48+wear.a*(.43+fabric*.86)+wear.b*(.18+fabric*.42);
     `).replace('#include <metalnessmap_fragment>',`
       #include <metalnessmap_fragment>
       roughnessFactor=.55+.24*fabric-.23*bright-.14*metal+.084*wear.b;
       metalnessFactor=.27-.21*fabric+.45*bright+.219*metal;
     `).replace('#include <opaque_fragment>',`
       vec3 source=normalize(pulse.xyz+vec3(0.,0.,-.0001));
       float side=clamp(.5-dot(vViewPosition.xy,source.xy),.09,1.);
       float incidence=max(0.,dot(source,normal));
       float rim=1.-abs(dot(normalize(vViewPosition),normal));
       outgoingLight+=pulse.w*vec3(1.,.242,.03)*(.038+incidence*.39+.17*rim*rim)*side;
       outgoingLight+=vec3(.027,.029,.03)*rim*(.37+bright+metal*.53);
       #include <opaque_fragment>
     `)
 }
}
const textile=c=>[c,1],polish=c=>[c,2],coated=c=>[c,3]
function bow({bar,tube,ring,add,box}){
 const arch=(a,d=0,z=0)=>v(sin(a)*(1.013+d),(.905+d)*cos(a)-.124,-1.063+.181*sin(a)**2+z)
 const curved=(radius,tint,d,z=0)=>{
    const a=new T.CatmullRomCurve3(Array.from({length:49},(_,i)=>arch((i/48-.5)*4.453,d,z)))
    add(new T.TubeGeometry(a,100,radius,8,false),tint)
 }
 curved(.038,coated(graphite),0)
 curved(.016,rubber,.027,.015)
 curved(.004,coated(anodized),.018,.031)
 curved(.016,flock,-.031,-.009)
 curved(.009,black,-.043,-.004)
 curved(.003,steel,-.044,-.003)
 curved(.005,rubber,-.031,.019)
 curved(.0027,anodized,-.014,.038)
 for(let i=-19;i<=19;i++){
   const a=i*.106
   const {x,y,z}=arch(a,.003,.039)
   if(i%5===0){
      box(coated(anodized),x,y,z-.021,.046,.047,.042,.009,0,0,-a)
      ring(black,x,y,z+.001,.012,.0028,0,0,12)
   }
   tube(polish(i%5?steel:alloy),x,y,z+.003,.0075,.009,half,0,.0086,6)
   box(black,x,y,z+.008,.007,.002,.001,0,0,.17+i*.941)
 }
 // Three exposed layers along the inner bow. The cable loops terminate in
 // clips and plugs. They remain outside the central sightline.
 for(const s of sides){
    const at=(a,d,z)=>arch(s*a,d,z).toArray()
    for(let j=0;j<3;j++){
      const d=-.05-.007*j
      const ribbon=new T.CatmullRomCurve3(Array.from({length:16},(_,k)=>arch(s*(1.153+k*.064),d,.041)))
      add(new T.TubeGeometry(ribbon,24,.004,5,false),j===1?drab:rubber)
    }
    for(let j=0;j<5;j++){
       const a=s*(1.174+j*.209)
       box(j%2?anodized:graphite,...arch(a,-.039,.042).toArray(),.019,.062,.017,.004,0,0,-a)
       tube(polish(steel),...arch(a,-.017,.053).toArray(),.005,.008,half,0,.005,6)
    }
    for(let j=0;j<2;j++){
       const a=1.183+j*.317
       bar(rubber,at(a,-.057,.043),at(a+.052,-.058,.043),.012,8)
       bar(coated(steel),at(a+.009,-.057,.043),at(a+.021,-.057,.043),.013,8)
    }
    // Side hinge and clamp. The lower edge blends into the coaming.
    bar(black,at(1.83,-.013,.023),[s*.609,-.438,-.807],.058,10)
    box(coated(graphite),s*.823,-.365,-.831,.151,.098,.113,.015,0,-s*.321,-s*.361)
    tube(polish(steel),s*.824,-.363,-.771,.034,.044,half,0,.034,14)
    tube(rubber,s*.824,-.363,-.742,.027,.016,half,0,.027,16)
    tube(coated(anodized),s*.824,-.363,-.731,.019,.009,half,0,.02,6)
    bar(rubber,[s*.553,-.405,-.76],[s*1.24,-.516,-.86],.045,10)
    bar(coated(anodized),[s*.558,-.416,-.732],[s*1.24,-.54,-.838],.027,10)
 }
}

function fairing({add,bar,box,ring,tube}){
 // Padded shroud. A continuous swept lip replaces the overlapping cuboids.
 const sample=(x,t)=>{
   const a=abs(x),k=T.MathUtils.smoothstep(a,.168,.33),tip=T.MathUtils.smoothstep(a,.517,.83)
   const offset=.052*k+.106*tip
   const z=-.641-.042*k-.105*tip
   const along=[[-.368,-.151],[-.29,-.075],[-.269,-.057],[-.26,-.033],[-.263,-.013],[-.275,.003],[-.294,.009],[-.306,.005],[-.316,-.006],[-.347,-.023],[-.44,-.068]][t]
   return [x,along[0]-offset,z+along[1]]
 }
 const points=[],idx=[],ao=[]
 for(let i=0;i<=40;i++)for(let j=0;j<11;j++){
    const k=points.length/3
    points.push(...sample((i/40-.5)*1.641,j))
    ao.push([.49,.78,.87,.96,1,.981,.899,.784,.688,.501,.332][j])
    if(i&&j)idx.push(k-12,k-1,k-11,k-1,k,k-11)
 }
 const shroud=new T.BufferGeometry()
 shroud.setAttribute('position',new T.Float32BufferAttribute(points,3))
 shroud.setAttribute('occlusion',new T.Float32BufferAttribute(ao,1))
 shroud.setIndex(idx);shroud.computeVertexNormals()
 add(shroud,textile(cloth))
 const welt=(j,r,c,d=0)=>{
   const path=new T.CatmullRomCurve3(Array.from({length:41},(_,i)=>{
      const [x,y,z]=sample((i/40-.5)*1.641,j)
      return v(x,y,z+d)
   }))
   add(new T.TubeGeometry(path,64,r,6,false),c)
 }
 welt(6,.0047,rubber,.001)
 welt(8,.008,black,.002)
 welt(7,.0016,textile(0x858271),.002)
 // Central instrument tray with a raised edge, survey screws and
 // recessed slide switches. Keep a low sightline above the gauges.
 box(black,0,-.508,-.737,.584,.428,.237,.021,-.12)
 box(graphite,0,-.405,-.66,.563,.186,.069,.012)
 box(rubber,0,-.404,-.624,.537,.163,.021,.007)
 box(anodized,0,-.322,-.607,.42,.008,.006)
 for(const s of sides){
    for(const j of [-1,0,1])bar(steel,[s*(.055+j*.034),-.324,-.606],[s*(.055+j*.034),-.337,-.606],.002,5)
    for(const y of [-.323,-.474]){
       tube(polish(steel),s*.258,y,-.61,.0072,.012,half,0,.0074,6)
       box(black,s*.258,y,-.603,.007,.002,.002,0,0,s*.764)
    }
    // The two independently shaped pods carry analog backup dials.
    box(graphite,s*.481,-.529,-.793,.483,.364,.211,.029,-.153,-s*.177)
    box(anodized,s*.451,-.453,-.684,.368,.217,.058,.016,-.134,-s*.104)
    box(black,s*.451,-.449,-.651,.356,.198,.037,.012,-.134,-s*.104)
    for(let j=0;j<7;j++){
       const x=s*(.369+j*.038)
       box(rubber,x,-.381,-.623,.035,.044,.024,.004)
       box(greyShade(j),x,-.381,-.61,.029,.038,.008,.003)
    }
    const x=.309*s
    ring(anodized,x,-.388,-.602,.028,.006,0,0,18)
    tube(rubber,x,-.388,-.601,.028,.027,half,0,.028,18)
    tube(coated(graphite),x,-.388,-.578,.022,.031,half,0,.023,14)
    for(let i=0;i<16;i++){
      const angle=i*Math.PI/8
      box(rubber,x+.022*sin(angle),-.388+.022*cos(angle),-.578,.002,.004,.024,0,0,-angle)
    }
    box(chrome,x,-.376,-.561,.003,.015,.003)
    // Switch guards and ribs slope with the dashboard.
    for(let i=0;i<4;i++){
       const u=s*(.342+i*.053)
       box(graphite,u,-.431,-.629,.048,.037,.021,.004)
       tube(rubber,u,-.428,-.609,.014,.027,half,0,.014,8)
       tube(steel,u,-.425,-.591,.006,.037,half+.277,0,.005,7)
       tube(i===0?amber:chrome,u,-.418,-.574,.008,.014,half+.277,0,.008,7)
    }
    for(const x0 of [.315,.541,.598]){
       tube(polish(steel),s*x0,-.443,-.611,.006,.021,half,0,.006,6)
    }
    for(const j of [-1,1]){
       const x=s*(.641+j*.046)
       bar(black,[x,-.365,-.713],[x,-.511,-.592],.013,7)
       bar(anodized,[x,-.35,-.733],[x,-.395,-.697],.011,8)
    }
    // Forward tapered arms support the combiner. Keep a reveal between
    // the coated glass and the clamps so the edge catches sunlight.
    bar(rubber,[s*.235,-.266,-.904],[s*.22,.151,-1.006],.009,8,.004)
    bar(coated(anodized),[s*.24,-.262,-.894],[s*.225,.149,-1.001],.008,7,.003)
    bar(polish(steel),[s*.231,-.219,-.887],[s*.225,-.141,-.91],.006,8)
    box(coated(graphite),s*.234,-.247,-.81,.061,.093,.234,.013,-.082)
    box(rubber,s*.234,-.227,-.822,.052,.063,.186,.007,-.094)
    for(let j=0;j<7;j++)box(steel,s*.234,-.197-j*.001,-.762-j*.019,.04,.003,.005)
    tube(black,s*.236,-.232,-.687,.024,.027,half,0,.023,14)
    tube(polish(alloy),s*.236,-.232,-.667,.015,.014,half,0,.015,8)
    box(rubber,s*.236,-.232,-.659,.014,.003,.002,0,0,.543)
 }
}
const greyShade=i=>i%3===0?0x454743:0x343939

export function windshield(root,panel,console){
 const frame=piece(root,'windshield',panel,bow)
 const shield=piece(console,'dashboard',panel,fairing)
 frame.castShadow=frame.receiveShadow=shield.castShadow=shield.receiveShadow=false
 return frame
}
