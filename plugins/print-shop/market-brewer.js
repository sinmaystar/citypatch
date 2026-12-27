// A twin-valve counter extractor, with two separate outlet tubes. The
// contents of the glass keep changing after the valve is released.
import * as T from 'three'
import {hold} from './market-grip.js'
const {sin,cos,PI,min,max,exp}=Math
export function teaTap(shop,root,add,part){
 const {Fit,brass,bronze,teak,cane,metal,china,grain,screen,opal}=shop.fittings
 const green=china(0x1e4b3e),iron=china(0x282c28),cream=0xecd8bd,gold=0xca9453,walnut=grain(0x683f25)
 const tones=[0x9f4a1e,0x55210e,0xb2641c],finish=[0xecba78,0xd09853,0xdc993a]
 // A single closed cross section along the bends of the steam wand. The
 // wand is seen at life size above the counter in the valve camera.
 function wand(k){
  const A=new T.CatmullRomCurve3([[.233,.362,-.127],[.229,.324,-.137],[.222,.304,-.141],
    [.205,.286,-.144],[.159,.253,-.141],[.15,.242,-.14],[.145,.223,-.138],
    [.143,.171,-.137]].map(v=>new T.Vector3(...v)))
  const ring=14,N=26
  const {normals,binormals}=A.computeFrenetFrames(N)
  let a
  for(let j=0;j<=N;j++){
    const p=A.getPointAt(j/N),b=[]
    for(let i=0;i<ring;i++){
      const t=i*2*PI/ring
      b.push(p.clone().addScaledVector(normals[j],.006*cos(t)).addScaledVector(binormals[j],.006*sin(t)).toArray())
    }
    if(a)for(let i=0;i<ring;i++){
       const n=(i+1)%ring
       k.face(metal,a[i],a[n],b[n],b[i])
    }
    a=b
  }
  k.lathe(iron,.23,.319,-.137,[[0,.007],[.004,.012],[.021,.014],[.027,.013]],18)
  k.lathe(brass,.23,.324,-.137,[[0,.012],[.003,.013],[.005,.012]],18)
  k.lathe(metal,.143,.152,-.137,[[0,.005],[.004,.009],[.012,.01],[.016,.008],[.023,.007]],17)
  k.lathe(iron,.143,.159,-.137,[[0,.0103],[.003,.0103]],17)
  k.lathe(brass,.143,.168,-.137,[[0,.0084],[.002,.0084]],17)
 }
 const smooth=t=>(t=min(1,max(0,t)),t*t*(3-2*t))
 function extractor(k,ink){
  const wrap=(c,x,y,z,w,d,h,r=.031)=>k.wrap(c,x,y,z,w,d,h,r,7)
  wrap(iron,0,.016,.035,.611,.418,.032)
  wrap(brass,0,.031,.036,.597,.412,.015)
  wrap(green,0,.049,.036,.601,.408,.032)
  wrap(metal,0,.066,-.063,.561,.185,.012,.019)
  wrap(iron,0,.071,-.063,.538,.17,.009,.017)
  // Drain grate and recessed brass cup stop.
  for(let j=-19;j<=19;j++){
     k.box(metal,.01333*j,.079,-.064,.008,.007,.158)
     k.box(bronze,.01333*j,.081,-.064,.003,.005,.157)
  }
  for(let j=-1;j<=1;j++){
     k.rod(brass,[-.266,.083,-.062+j*.074],[.266,.083,-.062+j*.074],.0015,.0015,7)
  }
  wrap(green,0,.279,.145,.556,.178,.465)
  wrap(iron,0,.224,.052,.486,.035,.267,.013)
  for(let j=-13;j<=13;j++)k.box(j%2?bronze:metal,j*.017,.217,.037,.006,.225,.018)
  wrap(metal,0,.407,.021,.579,.376,.145)
  wrap(green,0,.412,.007,.589,.376,.117)
  wrap(brass,0,.472,.01,.597,.388,.017)
  wrap(walnut,0,.486,.007,.599,.394,.019)
  wrap(green,0,.498,.008,.582,.376,.009)
  for(let j=0;j<3;j++)k.box(brass,0,.362+.009*j,-.184,.518,.003,.004)
  wrap(iron,0,.424,-.185,.218,.012,.061,.005)
  ink.plaque('reader',0,.424,-.192,.206,.051)
  const pt=(x,y,z)=>[x,y,z]
  // Fitted pressure dials behind curved stainless bezels.
  for(const s of [-1,1]){
    const c=s*.194,h=.419
    const disc=(color,r,z,t)=>k.rod(color,pt(c,h,z),pt(c,h,z-t),r,r,28)
    disc(bronze,.039,-.177,.018);disc(brass,.037,-.198,.014)
    k.lathe(metal,c,.489,.026,[[0,.057],[.021,.058],[.028,.061]],21)
    k.lathe(green,c,.517,.026,[[0,.053],[.139,.061],[.153,.069]],23)
    k.lathe(brass,c,.665,.026,[[0,.069],[.016,.065],[.019,.054]],23)
    k.lathe(walnut,c,.682,.026,[[0,.013],[.021,.014],[.026,.009]],14)
    ink.plaque('tag'+(s>0?2:4),c,.59,-.035,.067,.041)
    const q=(a,r,z)=>[c+r*cos(a),h+r*sin(a),z]
    for(let i=0;i<36;i++){
      const f=i*PI/18,r=f+PI/18
      k.face(screen(0xe9d5ad),q(f,.033,-.2127),q(r,.033,-.2127),pt(c,h,-.2127))
      k.face(brass,q(f,.037,-.212),q(r,.037,-.212),q(r,.032,-.213),q(f,.032,-.213))
      if(i%2===0&&sin(f)>-.61)k.rod(i<5?0x9d3b2c:0x282828,q(f,i%4?.024:.021,-.214),q(f,.03,-.214),.001)
    }
    k.rod(iron,pt(c,h,-.213),q(-PI/2,.012,-.216),.0015)
    const x=.013*s
    k.lathe(metal,x,.266,-.117,[[0,.008],[.016,.008],[.021,.012],[.029,.012]],15)
    k.lathe(brass,x,.272,-.117,[[0,.009],[.004,.009]],15)
  }
  k.lathe(metal,0,.288,-.106,[[0,.025],[.011,.041],[.037,.054],[.046,.058],[.055,.059]],42)
  k.lathe(brass,0,.294,-.106,[[0,.032],[.003,.036],[.011,.044],[.014,.046]],42)
  k.lathe(iron,0,.309,-.106,[[0,.047],[.003,.05],[.007,.05]],42)
  k.lathe(metal,0,.315,-.106,[[0,.05],[.006,.053],[.009,.052]],42)
  k.lathe(brass,0,.327,-.106,[[0,.056],[.003,.058],[.009,.057]],42)
  k.rod(iron,[-.031,.318,-.124],[-.137,.314,-.157],.011,.012,14)
  // Turned profile on one common axis. Adjacent rings share their
  // sections with the brass collars instead of overlapping a wooden core.
  const at=u=>[-.125-u,.314-.079*u,-.153-.319*u]
  let prev=0,r=.0114
  for(const [color,a,radius] of [
     [walnut,.003,.0158],[walnut,.007,.016],[brass,.008,.0167],
     [brass,.013,.0167],[brass,.014,.016],[walnut,.021,.0155],
     [walnut,.048,.0164],[walnut,.078,.019],[brass,.079,.0197],
     [brass,.088,.0197],[brass,.09,.0176],[iron,.091,.0001]
  ]){
     k.rod(color,at(prev),at(a),r,radius,24);r=radius;prev=a
  }
  wand(k)
  for(const j of [-1,1]){
     const x=j*.301
     k.rod(brass,[x*.939,.36,.068],[x,.36,.068],.018,.019,14)
     k.rod(iron,[x*.994,.36,.068],[x*1.033,.36,.068],.016,.012,12)
  }
  for(let i=0;i<4;i++){
    const x=(i-1.5)*.054
    k.lathe(cream,x,.502,.076,[[0,.023],[.046,.018],[.058,.018]],14)
    k.lathe(brass,x,.55,.076,[[0,.019],[.004,.019]],12)
  }
 }
 function swirlMaterial(){
  const mat=new T.MeshStandardMaterial({roughness:.217,metalness:.026,side:T.DoubleSide})
  mat.customProgramCacheKey=()=> 'pagoda-hot-latte'
  const params={leafTone:{value:new T.Color()},foamTone:{value:new T.Color()},liquid:{value:new T.Vector4()}}
  mat.userData.batch=params
  mat.onBeforeCompile=s=>{
    Object.assign(s.uniforms,params)
    const varying='varying vec3 localCup;\n'
    s.vertexShader=varying+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
       localCup=position;
    `)
    s.fragmentShader=varying+'uniform vec3 leafTone,foamTone;\nuniform vec4 liquid;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
       float t=liquid.x;
       float y=localCup.y*6.66667;
       float z=localCup.z*23.8;
       float x=localCup.x*23.8;
       float m=liquid.y;
       float w=liquid.z;
       float R=sqrt(x*x+z*z);
       float a=atan(z,x+.00001);
       float curls=sin(y*8.153+w*t*1.947+x*1.133+z*.622);
       float ring=sin(y*19.76+4.*curls+sin(3.*a+w*t*3.))*.316;
       float cloud=sin(a*4.+curls*5.09+ring*3.07+w*t*.622)*.418+ring;
       float wet=smoothstep(.028,.98,m);
       float tex=clamp(m*(.387+(.99-wet*.661)*y+.337*w*cloud),0.,1.);
       vec3 base=mix(leafTone,foamTone,tex);
       float cream=smoothstep(.881,1.,y-.029*cloud)*m;
       base=mix(base,foamTone*1.16,cream);
       diffuseColor.rgb=base*(.774+.276*y+.064*cloud+.097*(1.-R));
       diffuseColor.rgb+=pow(max(0.,cos(a-1.71)),144.)*.362*step(.78,R);
       diffuseColor.rgb+=pow(max(0.,cos(a+1.58)),23.)*.183*step(.798,R);
    `).replace('#include <opaque_fragment>',`
       outgoingLight+=diffuseColor.rgb*vec3(.41,.291,.191);
       // Narrow strips of reflected ceiling light on the near edge, contiguous
       // at the liquid meniscus. Keep the rotational flow in the tea only.
       float gleam=pow(max(0.,cos(a+1.142)),251.)*.20+pow(max(0.,cos(a+2.16)),1119.)*.42;
       float rim=smoothstep(.954,.999,y);
       outgoingLight+=vec3(1.,.867,.694)*(gleam*(.54+rim*.365)+rim*.159)*smoothstep(.782,.944,R);
       #include <opaque_fragment>`)
  }
  return mat
 }
 function vessel(shop,base,add,part){
  const mug=add(base,0,.086,-.101,'tea beaker')
  const hand=hold(shop,base,.045),seal=hold(shop,base,.051,1)
  part(shop,base,'drip coaster',k=>{
     k.lathe(walnut,0,0,-.352,[[0,.094],[.003,.099],[.008,.098],[.011,.091]],29)
     k.lathe(brass,0,0,-.352,[[.009,.08],[.012,.079]],29)
     k.lathe(china(0xb58b53),0,0,-.352,[[.01,.075],[.013,.074]],29)
  })
  const clear=new Fit()
  clear.lathe(0xbebdb0,0,0,0,[[.003,.041],[.007,.043],[.148,.047],[.151,.048],[.154,.048],[.155,.045],[.153,.044],[.014,.041]],36,false)
  clear.build(mug,shop.clear,'Pagoda House • glass wall')
  part(shop,mug,'beaker markings',(k,ink)=>{
    k.lathe(china(0xd8c5a4),0,0,0,[[0,.038],[.002,.04],[.006,.043],[.01,.042]],29)
    k.lathe(brass,0,0,0,[[.007,.043],[.011,.043]],30,false)
    k.lathe(cream,0,0,0,[[.151,.0486],[.153,.049],[.155,.046],[.155,.044]],31,false)
    k.lathe(brass,0,0,0,[[.144,.0477],[.147,.048]],31,false)
    // Graduation ticks on one side of the beaker.
    for(let j=0;j<=10;j++){
       const x=.033,z=-.029-.00051*j
       k.rod(cream,[x,.011+.0135*j,z],[x-(j%2?.003:.007),.011+.0135*j,z-(j%2?.003:.006)],.00072,.00069,5)
    }
  })
  const marks=[]
  for(let j=0;j<3;j++){
    const ink=shop.folio()
    const point=(a,h)=>{
      const r=.04368+(h-.007)*(.004/.141)
      return [-r*cos(a),h,-r*sin(a)]
    }
    for(let i=0;i<6;i++){
       const u=i/6,v=u+1/6,a=.381+u*.775,b=.381+v*.775
       ink.polygon('label'+j,[point(b,.035),point(a,.035),point(a,.109),point(b,.109)],[[1-v,0],[1-u,0],[1-u,1],[1-v,1]])
    }
    marks.push(ink.put(mug,'order '+j))
  }
  const lid=add(mug,0,.155,0,'cup lid')
  part(shop,lid,'fitted lid',(k,ink)=>{
     k.lathe(china(0xe2cba1),0,0,0,[[-.005,.051],[.002,.051],[.006,.047],[.011,.041],[.012,.039]],34)
     k.lathe(0x473124,0,.008,-.034,[[0,.006],[.007,.006]],9)
     ink.plaque('tag1',0,.0129,0,.047,.023,PI,PI/2)
  })
  const body=new Fit(),foam=new Fit()
  body.lathe(cream,0,0,0,[[.001,.039],[.004,.041],[.143,.045],[.149,.045],[.15,.043]],40)
  const mat=swirlMaterial()
  // Unlike the two lattes, osmanthus is diluted with plain water. Keep
  // the dark ribs of the machine slightly visible behind the amber cup.
  mat.transparent=true;mat.forceSinglePass=true
  const glass=body.build(mug,mat,'Pagoda House • layered tea')
  // Clumps of bubbles break into progressively smaller flecks at the rim.
  for(let i=0;i<37;i++){
     const a=.97747*i,r=i%3?.036:.017+.008*sin(a),R=.0013+.000963*sin(7.6*a)
     foam.lathe(china(i%3?0xefdcba:0xd9a265),r*cos(a),0,r*sin(a),[[0,R],[R*.586,R*.93],[R,R*.4]],6)
  }
  const bubbles=foam.build(mug,shop.material,'Pagoda House • foam')
  const {leafTone,foamTone,liquid}=mat.userData.batch
  return function adjust(v){
     const vol=v?.volume||0,h=v?.hand||0,l=v?.close??0
     const w=v?.swirl||0,t=v?.time??0
     const index=v?.index||0,mix=v?min(1,max(0,(v.volume-v.water)*4)):0
     for(let i=0;i<3;i++)marks[i].visible=i===index
     glass.visible=vol>.002
     const rate=vol*(1.087-.167*vol)
     const top=rate*.15+.011
     mug.position.z=-.101-h*.251
     mug.position.y=.086-.073*smooth((h-.397)/.603)+.019*sin(h*PI)
     const grip=v?.stage==='serve'?smooth(v.age/.363)*(1-smooth((v.age-1.239)/.353)):0
     hand(0,mug.position.y+.072,mug.position.z,grip,.029*h,.03,-.042,.153)
     glass.position.y=.011
     glass.scale.set(.95+.045*vol,rate,.95+.045*vol)
     mat.opacity=index===2?1-.26*mix:1
     leafTone.value.setHex(tones[index])
     foamTone.value.setHex(finish[index])
     liquid.value.set(t,mix,w,vol)
     bubbles.position.y=top-.0003
     bubbles.visible=vol>.02&&l<.99
     bubbles.rotation.y=.417*t*w
     bubbles.scale.setScalar(.914+.076*vol)
     lid.visible=l>.0001
     lid.position.set(.521*(1-l)**2,.155+.158*(1-l),-.116*(1-l))
     lid.rotation.z=-.294*(1-l)
     const aim=v?.stage==='serve'&&l>.0001?1-smooth((v.age-1.414)/.248):0
     seal(lid.position.x,mug.position.y+lid.position.y+.022,mug.position.z+lid.position.z,aim,0,0,lid.rotation.z,.23)
     return top
  }
 }
 const base=add(root,15.782,1.003,9.559,'tea bar')
 part(shop,base,'extractor',extractor)
 const gauges=[],levers=[],pours=[]
 for(const s of [-1,1]){
    const x=.194*s,h=.419
    const gauge=add(base,x,h,-.215,'manometer')
    part(shop,gauge,'pressure needle',k=>{
       k.rod(0x9b271e,[-.005,0,0],[.025,0,0],.002,.0007,6)
       k.rod(brass,[0,0,0],[0,0,-.002],.0036,.0036,10)
    })
    const lever=add(base,s*.303,.36,.068,'valve '+s)
    part(shop,lever,'valve handle',k=>{
       k.rod(metal,[0,0,0],[0,.082,-.09],.007,.008,12)
       k.rod(walnut,[0,.081,-.089],[0,.117,-.121],.013,.016,12)
       k.rod(brass,[0,.111,-.116],[0,.121,-.125],.016,.017,20)
       k.rod(brass,[0,.121,-.125],[0,.122,-.1259],.017,.014,20)
       k.rod(iron,[0,.122,-.1259],[0,.1225,-.12635],.014,.0001,20)
    })
    const flow=part(shop,base,'tea stream',k=>{
       k.lathe(china(s>0?0xeedcc1:0x97451a),0,0,0,[[0,.006],[.042,.003],[.144,.004],[.154,.005]],11)
    })
    gauges.push(gauge);levers.push(lever);pours.push(flow)
 }
 const water=new T.MeshBasicMaterial({color:0xdef6fd,transparent:true,opacity:.38,depthWrite:false})
 const adjust=vessel(shop,base,add,part)
 return v=>{
   const surface=adjust(v)+.086
   for(let i=0;i<2;i++){
     const q=v&&v.source===i?v.tap:0,t=v?.time||0
     const jet=v&&v.source===i?v.flow:0
     const pour=pours[i]
     pour.visible=jet>.032
     const d=.272-surface
     pour.position.set((i*2-1)*.013,surface,-.117)
     pour.scale.set(jet,max(.001,d/.154),jet)
     if(i===1)pour.material=v?.index===2?water:shop.material
     gauges[i].rotation.z=2.831-q*(2.416+.077*cos(t*24.01))
     levers[i].rotation.x=-q*1.024
   }
 }
}
