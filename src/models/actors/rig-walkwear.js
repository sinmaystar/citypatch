// Bind coordinates in metres with the origin at the centre of the hips.
// Open seams on rigid tubes were visible on the exposed elbow. Continuous
// cloth and skin now cross all four flexion joints of the lightweight suit.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {forearmShape,tintArm} from './rig-arm-skin.js'
import {palmGeometry} from './rig-palm.js'
import {spreadGrasp} from './rig-grasp.js'
import {gripMesh as handMesh} from '../../../art/sg-people-open-hand.js'
import {bronze,profileHead} from './rig-profile.js'
import {garment,drape,web,welting} from './gear-tailor.js'
import {canvas,alloy,leather,skin,enamel,loft,pipe} from './rig-surfaces.js'
import {sides,pi,half} from './actors-model.js'

const {sin,cos}=Math
const S=T.MathUtils.smoothstep
const petrol=canvas(0x2d696d),hem=canvas(0x193f44),thread=canvas(0x9ab6a6),cream=canvas(0xe7dcc2)
const sand=canvas(0x9b8a6b),seam=canvas(0x827359),edge=canvas(0xc4ae8c)
const rubber=leather(0x282826),stone=leather(0xbcb3a0),white=leather(0xd6d2c3),nylon=canvas(0x272d2c)
const brass=alloy(0x9d8668),silver=alloy(0xadb3a8),black=alloy(0x303738),skinTone=skin(bronze)
const terra=canvas(0xb66234),russet=canvas(0x9a4d2a),tan=leather(0x734125)
const solo=new T.Group()
function throat(){
   const n=38
   const g=loft([
      [.718,.046,.05,-.024,.655],[.706,.051,.054,-.021,.689],
      [.69,.052,.055,-.016,.731],[.683,.053,.055,-.014,.739],
      [.676,.054,.055,-.012,.741],[.669,.054,.056,-.01,.756],
      [.662,.055,.057,-.008,.847],[.655,.055,.058,-.008,.879],
      [.648,.055,.059,-.007,.937],[.642,.056,.061,-.007,.963],
      [.635,.057,.062,-.007,.992],[.627,.059,.063,-.006,.993],
      [.616,.061,.065,-.005,.98],[.605,.065,.069,-.005,.916],
      [.589,.071,.073,-.005,.762],[.55,.116,.096,0,.574],[.514,.129,.091,0,.53]
   ],n)
   const {position:p,occlusion:v}=g.attributes
   const G=x=>Math.exp(-x*x)
   for(let i=0;i<p.count;i++){
      const a=i%n*2*pi/n,y=p.getY(i),u=S(y,.596,.699)
      const f=S(y,.578,.619)*(1-S(y,.676,.708)),t=Math.acos(cos(a))
      // Sternomastoid ridges turn from the mastoid towards the sternum.
      const tendon=G((t-2.906+1.263*u)/.246)
      const hollow=G((t-2.47+1.296*u)/.249)
      const adam=G((t-pi)/.231)*G((y-.644)/.0117)
      const h=f*(.00324*tendon-.00178*hollow+.00311*adam)
      p.setXYZ(i,p.getX(i)+h*sin(a),y,p.getZ(i)+h*cos(a))
      v.setX(i,v.getX(i)*(1+f*(.041*tendon-.116*hollow-.037*adam)))
   }
   g.computeVertexNormals()
   return g
}
function henley({add,tube,box},kit){
   // Rib-knit neck, button placket and a curved lower hem.
   add(throat(),skinTone)
   const shirt=drape([
      [.596,.072,.081,0,.77],[.587,.122,.091],[.571,.164,.111],[.548,.192,.126],[.523,.204,.136],[.503,.21,.14],
      [.46,.213,.144,-.002,1,.002],[.395,.206,.143,-.007,1,.004],[.362,.202,.136,-.006,.98,.004],
      [.28,.183,.118,-.004,.97,.005],[.233,.172,.117,-.004,1,.007],[.178,.167,.117,.001,.97,.01],
      [.152,.173,.118,.002,.93,.009],[.144,.172,.118,.002,.96,.008],[.121,.182,.116,.003,1,.01],
      [.087,.185,.122,.004,.934,.008],[.046,.191,.126,.003,.97,.008],[.011,.193,.132,.006,.95,.006],
      [-.028,.192,.134,.006,.962,.007],[-.036,.19,.13,.006,.754,.006],[-.035,.174,.114,0,.57],[-.024,.145,.092]
   ],40,.328,[
     [.51,.021,.0048,.014,1.43],[.476,-.018,.005,.011,-1.29],[.421,.034,.005,.017,.11],
     [.324,-.081,.007,.014,2.166],[.299,-.083,.005,.011,2.19],[.26,.086,.009,.011,.6],
     [.237,.092,.006,.011,.45],[.193,.064,.009,.012,-2.67],[.174,-.068,.008,.009,-.72],
     [.113,.067,.008,.009,2.41],[.091,-.074,.007,.008,.47],[.041,.037,.005,.009,-1.61],
     [.006,-.028,.004,.011,3.12]
   ],.975)
   // Draw the waist in under the belt. Shape the armholes and darken
   // the cloth under the sling, where it sits away from the ribs.
   const {position:pos,occlusion:ao}=shirt.attributes
   for(let i=0;i<pos.count;i++){
      const y=pos.getY(i),t=kit?0:1-S(y,.052,.126)
      const x=pos.getX(i),z=pos.getZ(i)
      const armhole=kit?0:S(y,.231,.452)*S(Math.abs(x),.106,.214)
      pos.setXYZ(i,x*(1-.276*t-.07*armhole),y+(.031-.544*y)*t,z*(1-.346*t))
      if(!kit){
         const strap=1-S(Math.abs(x-.88*(y-.384)),.022,.066)
         const bag=1-S(Math.hypot((x+.016)/.196,(y-.299+.53*x)/.128),.68,1.29)
         const shade=z>0?Math.max(bag,strap):strap
         ao.setX(i,ao.getX(i)*(1-.29*shade*S(Math.abs(z),.013,.092)-.23*armhole))
      }
   }
   shirt.computeVertexNormals()
   add(shirt,kit?.panel||petrol)
   for(const s of sides)welting(add,shirt,40,s<0?30:10,kit?.piping||hem,-.009,.46,.0039)
   add(loft([[.606,.061,.065],[.615,.068,.069],[.61,.079,.086],[.596,.09,.094],[.589,.104,.104],[.585,.097,.094]],28),kit?.trim||hem)
   add(loft([[.601,.081,.089],[.599,.089,.094],[.596,.089,.095]],28),kit?.piping||thread)
   if(kit){kit.torso({add,tube,box},shirt);return}
   const seam=[[0,.434,-.153],[.002,.483,-.145],[0,.532,-.138],[0,.561,-.126],[0,.597,-.095]]
   web(add,hem,seam,.038,.006,[1,0,0],thread,14)
   for(const [y,z] of [[.455,-.154],[.506,-.146],[.554,-.134]]){
      tube(stone,0,y,z,.006,.003,half,0,.006,12)
      for(const s of sides)tube(rubber,s*.0016,y,z-.0019,.00075,.001,half,0,.00075,6)
   }
   add(loft([[.094,.154,.106],[.096,.177,.123],[.093,.187,.131],[.089,.188,.132],[.055,.188,.134],[.049,.186,.133],[.048,.172,.123]],40),tan)
   box(brass,0,.072,-.137,.068,.042,.012,.004)
   box(rubber,.003,.072,-.146,.047,.026,.007,.003)
   for(const k of [-2.75,-1.721,-1.03,-.378,.378,1.03,1.72,2.69]){
     const loop=[[.102,.169,.117],[.094,.189,.132],[.083,.19,.134],[.054,.19,.135],[.043,.173,.12]]
     web(add,sand,loop.map(([y,w,d])=>[w*sin(k),y,d*cos(k)]),.021,.005,[.19*cos(k),0,-.134*sin(k)],null,8)
   }
   // Back yoke and the concealed inset behind the fly. The two upper leg
   // panels share a centre seam at the fly and over the sacrum.
   add(loft([[.064,.171,.114],[.035,.174,.119,.004,.898],[-.008,.149,.104,.009,.885],
      [-.067,.117,.095,.014,.84],[-.098,.075,.061,.016,.69],[-.109,0]],26,.938),sand)
}
function sling({add,tube,box,bar}){
   // A single sliding shoulder strap, doubled back through an acetal
   // buckle. The diagonal pouch is cut from two rounded ripstop panels.
   const strap=[[-.167,.177,.049],[-.141,.203,.101],[-.067,.269,.144],[.047,.343,.165],
     [.133,.449,.127],[.146,.526,.102],[.143,.558,.061],[.139,.582,.009],[.133,.569,-.064],
     [.119,.537,-.115],[.081,.481,-.141],[.038,.425,-.158],[-.025,.357,-.148],
     [-.091,.289,-.119],[-.144,.224,-.078],[-.173,.194,-.022],[-.167,.177,.049]]
   // Roll the strap round the ribcage instead of keeping the buckle
   // axis fixed. Its surface normal also turns over the collarbone.
   const contour=({x,y,z},tangent)=>new T.Vector3(x*.525,.169*S(y,.507,.586),z).cross(tangent)
   web(add,nylon,strap,.044,.007,contour,canvas(0x515956),74)
   // Gate clip and adjustment ladder on the front webbing.
   for(const s of sides){
      box(black,.081+s*.022,.473-s*.017,-.153,.006,.052,.011,.002,0,.29,-.706)
      box(black,.081+s*.016,.473+s*.018,-.153,.055,.006,.011,.002,0,.29,-.706)
   }
   box(black,.081,.473,-.156,.049,.008,.014,.002,0,.29,-.706)
   web(add,nylon,[[.084,.489,-.157],[.059,.444,-.168],[.018,.397,-.174]],.037,.009,[.86,-.66,0],null,11)
   box(terra,.028,.406,-.182,.039,.012,.005,.002,0,.15,-.694)
}
function pouchShell({add,box,bar}){
   const a=-.49,c=cos(a),s=sin(a)
   const at=(x,y,z)=>[x*c-y*s-.007,.283+x*s+y*c,.156+z]
   const patch=(k,x,y,z,w,h,d,r=0)=>box(k,...at(x,y,z),w,h,d,r,0,0,a)
   patch(nylon,0,0,-.016,.345,.176,.089,.037)
   patch(russet,.003,.007,.014,.35,.179,.094,.041)
   patch(terra,.006,.014,.03,.341,.166,.095,.038)
   patch(nylon,.002,.013,.062,.314,.125,.049,.022)
   patch(russet,.003,.008,.069,.312,.123,.046,.021)
   patch(terra,.004,.002,.078,.301,.104,.034,.017)
   patch(nylon,-.012,.029,.097,.225,.008,.003,.001)
   for(let i=0;i<36;i++)patch(silver,-.123+.0063*i,.029+.00068*(i%2),.099,.0028,.0038,.001)
   patch(tan,.103,-.019,.098,.051,.029,.004,.002)
   for(const i of [-1,0,1])patch(cream,.103+.008*i,-.019,.101,.004,.014,.002,.001)
   patch(nylon,-.107,.031,.104,.019,.013,.005,.002)
   bar(black,at(-.107,.029,.109),at(-.091,.008,.121),.004,7)
   pipe(add,nylon,[at(-.092,.01,.119),at(-.087,-.009,.121),at(-.073,-.025,.121),at(-.058,-.01,.12),at(-.09,.01,.119)],.0021,14,5)
   for(const t of sides){
      patch(nylon,.157*t,.029,.063,.013,.095,.016,.004)
      patch(black,.169*t,.031,.063,.017,.032,.018,.003)
   }
}
function arm({add,tube,box},s,kit){
 const cap=kit?[[.083,.001,.001],[.079,.033,.034],[.069,.055,.051],[.054,.07,.07],
    [.033,.081,.079],[.011,.084,.082]]:[[.072,.012,.023,0,.92,0,-s*.111],[.057,.052,.051,0,.99,0,-s*.057],[.045,.061,.069,0,.978,0,-s*.036],[.03,.068,.078,0,.992,0,-s*.019],
    [.01,.076,.082,0,1,0,-s*.009]]
 const sleeve=drape([...cap,[-.022,.081,.082,0,.986,.001],[-.079,.078,.081,.003,.97,.002],
    [-.127,.075,.078,.002,1,.003],[-.158,.076,.078,.001,.991,.004],[-.163,.075,.079,.001,.76,.003],
    [-.168,.078,.079,0,.848,.003],[-.185,.078,.079,0,1,.002],[-.187,.074,.076,0,.54],[-.181,.054,.061,0,.42]],28,s*.878,[
      [-.038,.037,.006,.009,s*1.18],[-.116,-.029,.008,.011,s*.73],[-.132,.046,.007,.012,-s*.42]
    ])
 add(sleeve,kit?.panel||petrol)
 // The finished cuff follows its own slightly irregular knit edge.
 const cuff=[]
 const pr=sleeve.attributes.position
 for(let i=0;i<28;i++){
    let j=i
    while(j<pr.count-28&&pr.getY(j)>-.174)j+=28
    const f=(-.174-pr.getY(j-28))/(pr.getY(j)-pr.getY(j-28))
    const p=new T.Vector3().fromBufferAttribute(pr,j-28).lerp(new T.Vector3().fromBufferAttribute(pr,j),f)
    p.x*=1.008;p.z*=1.008;p.y+=.002*sin(i*pi/7+s)
    cuff.push(p.toArray())
 }
 cuff.push(cuff[0])
 web(add,kit?.trim||hem,cuff,kit?.021:.016,.002,()=>new T.Vector3(0,1,0),kit?.piping||thread,32)
 welting(add,sleeve,28,s>0?5:23,kit?.piping||hem,-.182,.078,.0041)
 const forearm=forearmShape(s)
 add(forearm,skinTone)
 if(kit){kit.wrist({add,tube,box},s);return}
 if(s<0){
   add(loft([[-.485,.032,.034],[-.488,.037,.041],[-.511,.034,.039],[-.514,.027,.032]],20),rubber)
   tube(black,-.038,-.501,.002,.024,.016,0,half,.023,24)
   tube(silver,-.046,-.501,.002,.023,.004,0,half,.022,24)
   tube(enamel(0x193032),-.049,-.501,.002,.021,.004,0,half,.021,24)
   for(let i=0;i<12;i++){
      const a=i*pi/6
      box(cream,-.0515,-.501+.017*cos(a),.002+.017*sin(a),.001,.003,.0008,0,a)
   }
   box(cream,-.0518,-.496,.005,.001,.014,.001,0,.47)
   box(terra,-.052,-.506,.008,.0008,.0015,.019,0,-.39)
 }
}
function pants({add,box},s){
 const panel=drape([[.071,0],[.02,.072,.09],[0,.081,.112,.003,.68],[-.051,.092,.112,.004,.84,.003],[-.087,.094,.112,.003,.976,.004],
   [-.126,.092,.109,.001,.97,.005],[-.157,.092,.103,.001,.98,.003],[-.221,.086,.097,.004,1,.004],[-.277,.08,.089,.001,.954,.004],
   [-.327,.073,.079,.001,.97,.003],[-.355,.069,.072,-.002,.987,.005],[-.378,.069,.073,-.004,.96,.005],
   [-.394,.068,.072,-.006,.981,.004],[-.417,.067,.071,-.003,.961,.006],[-.447,.067,.072,.004,.953,.006],[-.484,.069,.073,.008,.99,.003],
   [-.532,.069,.077,.011,1,.005],[-.588,.064,.071,.011,.99,.006],[-.632,.059,.067,.009,1,.004],
   [-.691,.055,.06,.006,.95,.006],[-.722,.054,.056,.001,.98,.006],[-.736,.055,.057,.001,.74,.004],
   [-.749,.055,.057,.001,.97,.004],[-.754,.055,.055,0,.85,.003],[-.755,.04,.04,0,.62]],27,s*.72,[
      [-.083,.021,.006,.01,pi],[-.106,-.033,.007,.008,.018],[-.204+s*.016,.041,.006,.014,-2.2*s],
      [-.328,.023,.006,.011,.07],[-.368,.034,.007,.01,.21],[-.415,-.037,.009,.011,.42],
      [-.461,-.071,.005,.012,2.81],[-.527,.061,.006,.013,-2.37],[-.661+.012*s,.042,.007,.012,3.01],
      [-.688,-.043,.007,.011,1.44*s],[-.703,.036,.005,.011,.019]
    ],.915)
 const p=panel.attributes.position
 for(let i=0;i<p.count;i++){
   const height=p.getY(i)
   if(height<-.179)continue
   const wave=1-S(-height,.016,.179)
   const a=2*pi*(i%27)/27
   const x=Math.max(-1,Math.min(1,s*sin(a)))
   const t=.5+.5*x
   const depth=.121+.011*S(-height,-.056,.063)-.014*S(height,.022,.068)
   const z=Math.sqrt(Math.max(0,1-t*t))*Math.sign(cos(a))*depth+.004
   const w=(.181+.006*S(-height,.001,.121)-.008*S(height,.022,.068))*t-.098
   p.setXYZ(i,T.MathUtils.lerp(p.getX(i),w*s,wave),height,T.MathUtils.lerp(p.getZ(i),z,wave))
 }
 panel.computeVertexNormals()
 add(panel,sand)
 welting(add,panel,27,s>0?7:20,seam,-.747,-.027,.004)
 welting(add,panel,27,s>0?8:19,edge,-.723,-.074,.0016)
 const pocket=[[-.059,-.023,.132],[-.028,-.019,.123],[.011,-.012,.109],[.042,-.013,.086]]
 web(add,seam,pocket.map(([x,y,z])=>[s*x,y,z]),.013,.004,[0,s,0],edge,16)
 box(tan,s*.022,.001,.101,.035,.014,.005,.001,0,s*.56,-.056*s)
 const opening=[[.022,.046,-.087],[.045,0,-.075],[.065,-.039,-.055],[.082,-.073,-.039],[.09,-.106,-.019]]
 web(add,seam,opening.map(([x,y,z])=>[s*x,y,z]),.007,.003,[s,.33,0],null,14)
 add(loft([[-.711,.046,.052],[-.745,.047,.049,0,.59],[-.763,.045,.047],[-.807,.046,.051],[-.837,.039,.043]],15),cream)
}
function runner({add,box,bar,ball},s,kit){
 const slate=canvas(0x39464a),grey=canvas(0x858b83),suede=leather(0x68716b)
 // Horizontal sections of a trail last, from heel cup to toe. Raise both
 // ends of the rocker so the tread rolls with the actual ankle target.
 const last=(rows,tint,w=.809)=>add(loft(rows.map(([z,x,top,floor,dx=0,ao=1])=>
    [z,x,.5*(top-floor),-.5*(top+floor),ao,0,s*dx]),24,w),tint,0,0,0,half)
 const sole=[[.079,0,.017],[.075,.033,.012],[.062,.049,.009],[.044,.059,.003],[.022,.061,.002],
    [-.032,.061,.008],[-.068,.062,.009],[-.099,.066,.005],[-.143,.068,.001],[-.168,.064,.002],
    [-.192,.056,.009],[-.209,.04,.016],[-.22,.022,.022],[-.225,0,.029]]
 // Keep the outsole rocker under the toes. Ease the top edge into a
 // rounded toe box and scale each overlay so its end sections close.
 const rim=sole.map(([z,w,r])=>[z,w,Math.min(r,.019),r])
 last(rim.map(([z,w,r,floor])=>[z,w,r-.057,floor-.114]),rubber,.538)
 last(rim.map(([z,w,r])=>[z*1.004,w*1.018,r-.063,r-(kit?.107:.102)]),kit?.sneaker||white,.26)
 last(rim.map(([z,w,r])=>[z*1.006,w*1.024,r-.065,r-.07]),kit?.panel||stone,.28)
 const mesh=[[.076,0,.017,-.038],[.07,.036,.045,-.063],[.051,.056,.048,-.078],
    [.026,.059,.049,-.081],[-.013,.061,.051,-.074],[-.042,.061,.047,-.072],[-.068,.059,.032,-.073],
    [-.09,.062,.018,-.074],[-.122,.065,-.001,-.074],[-.155,.065,-.011,-.072],[-.183,.056,-.014,-.062],
    [-.205,.042,-.016,-.068],[-.217,.024,-.018,-.05],[-.222,.013,-.02,-.045],[-.224,0,-.021,-.044]]
 last(mesh,kit?.sneaker||grey,.609)
 last(mesh.slice(-6).map(([z,w,a,b],i)=>[z*1.002,w*1.031,a+(i?.0021:.0003),b-.0009]),suede,.57)
 // Cut the heel counter and rolled collar from the same last as the
 // upper. Independent ellipses left slivers of mesh poking through.
 const counter=mesh.slice(0,6).map(([z,w,top,bottom],i)=>
    [z+.002,w*1.034,top+.002,bottom+.006*i])
 last(counter,slate,.609)
 last(counter.map(([z,w,top],i)=>[z+.001,w*1.017,top+.002,top-.017-.002*i]),kit?.trim||hem,.609)
 for(const k of sides){
   const outer=[[k*.05,-.044,.055],[k*.061,-.049,.012],[k*.06,-.055,-.043],[k*.061,-.054,-.106],[k*.064,-.049,-.145]]
   web(add,stone,outer,.009,.003,[0,1,0],null,14)
   const eye=[[k*.021,.063,-.024],[k*.034,.047,-.041],[k*.034,.03,-.067],[k*.032,.014,-.096],[k*.032,.001,-.118],[k*.031,-.006,-.135]]
   web(add,suede,eye,.016,.003,[1,0,0],null,13)
   const trim=[[k*.058,-.016,.027],[k*.063,-.031,-.033],[k*.064,-.028,-.066],[k*.056,-.017,-.106]]
   web(add,kit?.panel||cream,trim,.011,.004,[0,1,0],null,12)
   for(let i=1;i<=4;i++){
      const [x,y,z]=eye[i]
      ball(black,x,y+.001,z,.005,.002,.005,6)
      const [u,v,w]=eye[i+1]
      pipe(add,cream,[[x,y,z],[x*.64,y+.005,z-.006],[.002,.5*(v+y)+.009+k*.001,.5*(z+w)],[-u*.64,v+.009,w+.005],[-u,v+.002,w]],.0028,8,5)
   }
   const knot=[[.001,.051,-.047],[k*.024,.056,-.052],[k*.044,.034,-.073],[k*.034,.034,-.078],[.001,.053,-.055]]
   pipe(add,slate,knot,.0023,14,5)
   pipe(add,slate,[[0,.053,-.051],[k*.024,.049,-.066],[k*.038,.018,-.098]],.0022,7,5)
 }
 web(add,terra,[[0,-.044,.077],[0,.014,.079],[0,.056,.071],[0,.051,.052]],.017,.004,[1,0,0],null,9)
 if(kit){
    // A court outsole is broad under the forefoot, with a relieved
    // midfoot and low herringbone siping instead of deep trail lugs.
    const grip=leather(kit.away?0x835042:0x384b59)
    const tread=leather(kit.away?0xb67e52:0x536979)
    last(sole.map(([z,w,r])=>[z,w*1.017,r-.103,r-.115]),grip,.498)
    for(let i=0;i<27;i++){
       const z=.052-i*.0096
       if(z<-.038&&z>-.074)continue
       const m=sole.findIndex(row=>row[0]<z)
       const [a,width,bump]=sole[m-1],t=(a-z)/(a-sole[m][0])
       const y=(1-t)*bump+t*sole[m][2]
       const w=((1-t)*width+t*sole[m][1])*.434
       for(const k of sides)for(let q=0;q<2;q++){
         box(tread,k*w*(q+.5),y-.115,z,w*1.062,.0082,.0063,0,0,k*(q?-.343:.343))
       }
    }
    // Small lateral outrigger and sculpted heel cage.
    for(const k of sides){
       const edge=[[k*.052,-.057,.05],[k*.061,-.072,.02],[k*.062,-.087,-.016],[k*.062,-.091,-.043]]
       web(add,kit.trim,edge,.012,.003,[0,1,0],null,8)
       const lip=[[k*.062,-.096,-.078],[k*.066,-.085,-.117],[k*.069,-.089,-.142],[k*.065,-.099,-.168]]
       web(add,kit.panel,lip,.008,.003,[0,1,0],null,8)
    }
    return
 }
 for(let i=0;i<7;i++)for(const k of sides){
    const w=i===6?.039:i===0?.05:.056,z=.042-.0364*i
    box(rubber,.44*k*w,-.114,z,w,.011,.02,.001,0,k*.245)
 }
}
// The soldier and city walker use the same contact solver. Bake offsets
// once into a consistent rest frame. Blending the shoulder seam, elbow and
// kneecap keeps the silhouette continuous at every point of a long stride.
const cut=new Map(),openPalm=palmGeometry(handMesh)
function makeCut(mat,kit,grip){
 const pieces=[]
 const sew=(name,origin,bone,build,bend=null)=>{
    const part=garment(solo,(kit?.key||'Town')+' • '+name,mat,build)
    const g=part.geometry.clone(),p=g.attributes.position
    solo.remove(part)
    const index=new Uint8Array(4*p.count),weight=new Float32Array(4*p.count)
    for(let i=0;i<p.count;i++){
       const n=4*i
       const [next,w,parent=bone,tip=0,b=0]=bend?bend(p.getY(i),p.getX(i),p.getZ(i)):[bone,0]
       index[n]=parent;index[n+1]=next;weight[n]=1-w-b;weight[n+1]=w
       if(b){index[n+2]=tip;weight[n+2]=b}
    }
    if(name.startsWith('sleeve')){
       g.scale(.916,1,.931)
       if(!kit){
          // Narrow the cap towards the acromion. Leave the elbow and
          // full 32-point wrist loops on their original contact targets.
          const side=name.startsWith('sleeve-')?-1:1
          for(let i=0;i<p.count;i++){
             const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
             if(y<-.287)continue
             const cap=S(y,-.234,-.043)
             const point=S(y,-.141,.053)*S(x*side,-.043,.069)
             p.setXYZ(i,x*(1-.083*cap)-side*.0153*cap,y-.0238*point,z*(1-.053*cap))
          }
       }
    }
    if(name.startsWith('sleeve')||name.startsWith('palm'))tintArm(g,name.startsWith('palm'))
    if(kit?.away)kit.tone(g)
    g.translate(...origin)
    if(!g.hasAttribute('keratin'))g.setAttribute('keratin',new T.Uint8BufferAttribute(p.count,1))
    g.setAttribute('skinIndex',new T.Uint8BufferAttribute(index,4))
    g.setAttribute('skinWeight',new T.Float32BufferAttribute(weight,4))
    pieces.push(g)
 }
 sew('henley',[0,0,0],0,t=>kit?.customTorso?kit.customTorso(t):henley(t,kit),y=>y>.56?[12,S(y,.578,.694)*.66]:[1,1-S(y,.103,.228)])
 if(!kit){
    sew('sling',[0,0,0],0,sling)
    sew('pouch',[0,0,0],13,pouchShell)
 }
 for(let i=0;i<2;i++){
    const s=sides[i],k=2+i*5
    sew('trousers'+s,[.098*s,0,0],k,t=>kit?kit.legs(t,s):pants(t,s),y=>y>-.184?[1,S(y,-.148,.023)]:kit?.bareFeet&&y<-.681?[k+2,S(-y,.746,.824),k+1]:[k+1,S(-y,.351,.452)])
    if(kit)sew('deltoid'+s,[.206*s,.511,0],kit.fixedShoulders?0:18+i,({add})=>{
       add(loft([[.071,.013,.021,0,1,0,-s*.037],[.067,.047,.054,0,1,0,-s*.033],
         [.045,.069,.076,0,1,0,-s*.022],[.008,.078,.089,0,.973,0,-s*.019],
         [-.042,.065,.076,0,.934,0,-s*.017],[-.075,.037,.045,0,.766,0,-s*.024],
         [-.086,.001,.001,0,.65,0,-s*.039]],23),kit.panel)
    })
    if(!kit?.bareFeet)sew('sneaker'+s,[.098*s,-.804,0],k+2,t=>runner(t,s,kit))
    sew('sleeve'+s,[.206*s,.511,0],k+3,t=>arm(t,s,kit),(y,x)=>{
       if(y>-.147)return [0,kit?0:S(y,-.081,.057)*(1-.656*S(s*x,-.071,.057))]
       if(y>-.365)return [14+i,S(-y,.251,.357)]
       return [k+4,S(-y,.365,.511),14+i]
    })
    const palm=kit?.palm??grip?.shape??openPalm
    const weights=grip?.weights?((y,x,z)=>grip.weights(i,y,x,z)):
      kit?(y=>[16+i,S(-y,.246,.292)]):((y,_x,z)=>[18+i,S(-y,.289,.354)*S(z,-.064,-.039)])
    const variant=grip?' • '+cut.size:''
    sew('palm'+s+variant,[.206*s,.203,0],k+4,({add})=>add(palm(s),skinTone),weights)
 }
 const g=mergeGeometries(pieces)
 g.computeBoundingSphere()
 return g
}
function costume(mat,kit,grip){
 const key=kit?.key??grip??0
 if(!cut.has(key))cut.set(key,makeCut(mat,kit,grip))
 return cut.get(key)
}
export function cityWalker(root,mat,body,hips,head,arms,legs,kit){
 const anchors=[body,hips],offset=[new T.Matrix4(),new T.Matrix4()]
 for(let i=0;i<2;i++){
   const {thigh,shin,boot,side}=legs[i],{shoulder,elbow}=arms[i]
   anchors.push(thigh,shin,boot,shoulder,elbow)
   for(const [x,y] of [[.098,0],[.098,.398],[.098,.804],[.206,-.511],[.206,-.203]])
      offset.push(new T.Matrix4().makeTranslation(-side*x,y,0))
 }
 const pouch=new T.Group()
 body.add(pouch)
 anchors.push(head,pouch);offset.push(new T.Matrix4().makeTranslation(0,-.78,0),new T.Matrix4().makeTranslation(0,-.299,-.17))
 // The radius pronates around the ulna. Isolate that twist from the
 // elbow bend, then let the wrist deviate around the actual grip centre.
 const radius=[],wrist=[]
 for(const joints of [radius,wrist])for(const {elbow,side} of arms){
   const pivot=new T.Group()
   if(joints===wrist)pivot.position.y=-.319
   elbow.add(pivot);joints.push(pivot);anchors.push(pivot)
   offset.push(new T.Matrix4().makeTranslation(-.206*side,-.203-pivot.position.y,0))
 }
 const fingers=wrist.map((w,i)=>{
    const lever=new T.Group()
    if(kit){
       arms[i].collar=lever
       body.add(lever);anchors.push(lever);offset.push(offset[5+5*i]);return lever
    }
    w.add(lever);anchors.push(lever);offset.push(offset[16+i])
    return lever
 })
 const thumb=[],tip=[]
 if(!kit)for(const pair of [thumb,tip])for(let i=0;i<2;i++){
    const joint=new T.Group()
    const parent=pair===thumb?wrist:fingers
    parent[i].add(joint)
    anchors.push(joint);pair.push(joint);offset.push(offset[16+i])
 }
 const skin=new T.Skeleton(anchors,offset)
 const shell=new T.SkinnedMesh(costume(mat,kit),mat)
 shell.name='City • shaded walkwear';shell.frustumCulled=false
 shell.castShadow=shell.receiveShadow=true
 root.add(shell);shell.bind(skin,new T.Matrix4())
 const face=profileHead(head),features=head.children.at(-1)
 if(kit){shell.name=kit.key;return {shell,wrist,radius,face,features}}
 let bob=0,sway=0
 function dress(t,effort,look,hit,ride,crossing,cycle,bounce,stride,dt,outfit){
    const apparel=ride?.apparel,squeeze=ride?.contacts?.squeeze??0
    for(let i=0;i<2;i++){
       radius[i].rotation.y=-arms[i].twist
       if(arms[i].hold)wrist[i].quaternion.copy(arms[i].hold)
       else wrist[i].rotation.set(arms[i].cock,0,arms[i].barRoll||0)
       if(apparel?.openGrip){
          spreadGrasp(fingers[i],thumb[i],tip[i],sides[i],crossing?.handOpen?.(sides[i])??0)
          continue
       }
       thumb[i].rotation.z=tip[i].rotation.z=0
       thumb[i].position.set(0,0,0);tip[i].position.set(0,0,0)
       // Curl from the metacarpals, keeping the thumb apart. At speed
       // the loose fingers close naturally as the elbow drives forward.
       const curl=ride||outfit?0:T.MathUtils.lerp(-.34,.549-.049*sides[i]*cos(cycle),effort)
       fingers[i].rotation.z=-sides[i]*curl
       fingers[i].position.set(-sides[i]*(.0037*squeeze+.009*(1-cos(curl))+.012*sin(curl)),.0083*squeeze+.012*(1-cos(curl))-.009*sin(curl),0)
    }
    shell.geometry=costume(mat,outfit,apparel?.grip)
    // The case rides a little slower than the woven strap. Damping
    // secondary motion keeps it from reversing on a single braking tick.
    const drift=ride?.0018*sin(t*2.7):(.007+.011*effort)*stride
    bob=T.MathUtils.damp(bob,bounce*drift,18,dt)
    sway=T.MathUtils.damp(sway,cos(cycle+.24)*drift,16,dt)
    // The soft case tucks flat before the back meets the bolster. Keep
    // its zipper and welt attached, separate from the shoulder webbing.
    const tuck=apparel?.stowPouch?crossing?.bagFit??1:0
    pouch.scale.set(1-.622*tuck,1-.33*tuck,1-.89*tuck)
    pouch.position.set(sway,.299-bob,.17+Math.abs(bob)*.79-.117*tuck)
    pouch.rotation.set(.92*bob,2.14*sway,-1.766*sway)
    face(t,effort,look,hit)
 }
 return {shell,features,dress}
}

export function walkingSole(side,mat){
 const shoe=garment(solo,'Town • sneaker'+side,mat,parts=>runner(parts,side))
 return shoe.removeFromParent()
}

const downward=new T.Vector3(0,-1,0),axis=new T.Vector3()
// A relaxed arm travels in the sagittal plane. Its forearm lags the
// clavicle and approaches the centre line when the hand comes forward.
export function swingArm({shoulder,elbow,side:s},phase,g,low,breath){
 const {pulse,run,fast}=g
 const push=cos(phase-.269)*s*pulse
 const fore=cos(phase-.459)*s*pulse
 // An easy jog takes the pendulum forward from the shoulder while the
 // wrist hangs below the elbow. Reserve the tight arm drive for sprinting.
 const swing=.306+.211*run+.229*fast
 const angle=-.104-.142*run-.15*fast+.083*fast*push+.027*breath-.052*low+swing*push
 const open=.219+.089*pulse+.741*run+.417*fast+.278*low
 const curl=open+.113*fore+run*(.083+.148*fore)+.073*run*sin(phase-.14)*s
 const yaw=.151+.029*breath+.091*low+.031*run-.068*push
 axis.set(s*yaw,-cos(angle),-sin(angle)).normalize()
 shoulder.quaternion.setFromUnitVectors(downward,axis)
 elbow.position.copy(shoulder.position).addScaledVector(axis,.308)
 const across=.083+.041*low-.144*run-.152*fore-.004*breath
 axis.set(across*s,-cos(angle+curl),-sin(angle+curl)).normalize()
 elbow.quaternion.setFromUnitVectors(downward,axis)
 elbow.rotateY(-s*(.093+.175*push+.235*run))
 shoulder.scale.y=elbow.scale.y=1
}
