import * as T from 'three'
import {joint,distant,sides,v,pi,half} from '../../src/models/actors/actors-model.js'
import {part as piece,coach,tyre,field,cloth,mirror,metal,lamp,tail,hide} from '../../src/models/vehicles/gear-machine.js'
import {pipe,loft} from '../../src/models/actors/rig-surfaces.js'
import {web} from '../../src/models/actors/gear-tailor.js'
const {sin,cos}=Math
// Original fictional compact carrier. Keep the simulated collision hull,
// muzzle, driver anchor and recoil pivot independent of surface detail.
const hull=field(0x646653),skirt=field(0x45483b),chine=field(0x757560),top=field(0x88846d)
const latch=metal(0x7f806f),grille=0x222524,dull=0x373934,strap=cloth(0x534934),optic=mirror(0x324745)
const gun=metal(0x494d49),rubber=tyre(0x242526),bolt=metal(0x969485),orange=field(0xaa7842),cream=field(0xc4bfa4)
const trackX=1.214,radius=.482,length=3.936,loop=2*length+2*pi*radius
const cupola={x:.39,z:.292,opening:.344}
const grab={width:.192,base:[.353,-.193],top:[.736,-.236],sleeve:[.619,-.22],y:.67}
const seatTop=.108,footrestTop=-.407

// The track runs along a capsule. Each shoe and its grip are baked once,
// then instanced across both belts. Opposite motion enables neutral steering.
function tracks(rig,mat){
 const shoe=piece(rig,'tread plate',mat,({box,tube})=>{
   box(gun,0,0,0,.664,.085,.25)
   for(const s of sides){
      box(rubber,s*.122,-.05,0,.226,.056,.175)
      box(dull,s*.288,-.034,0,.061,.078,.203)
      tube(latch,s*.329,0,.067,.024,.047,0,half,.024,6)
   }
   box(grille,0,.061,0,.043,.068,.06)
 })
 const wheel=piece(rig,'bogie',mat,({tube,box})=>{
   tube(rubber,0,0,0,.387,.382,0,half,.387,24)
   for(const s of sides){
     tube(skirt,s*.207,0,0,.318,.073,0,half,.332,22)
     tube(hull,s*.251,0,0,.191,.044,0,half,.22,17)
     tube(gun,s*.282,0,0,.096,.041,0,half,.096,12)
     for(let j=0;j<8;j++)tube(latch,s*.277,.136*cos(j*pi/4),.136*sin(j*pi/4),.016,.027,0,half,.016,6)
     for(let j=0;j<6;j++)box(gun,s*.257,.248*cos(j*pi/3),.248*sin(j*pi/3),.023,.05,.077,0,j*pi/3)
   }
 })
 rig.remove(shoe,wheel)
 const n=42
 function batch(part,count){
   const mesh=new T.InstancedMesh(part.geometry,mat,count)
   mesh.castShadow=mesh.receiveShadow=true
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
   mesh.boundingSphere=new T.Sphere(v(0,.56,0),3.1)
   rig.add(mesh)
   return mesh
 }
 const links=batch(shoe,n*2),rims=batch(wheel,12),tmp=new T.Object3D()
 const travel=[0,0],angle=[0,0]
 function move(i,side,step){
   const x=side*trackX
   travel[i]=(travel[i]+step)%loop
   angle[i]=(angle[i]-step/.388)%(2*pi)
   for(let j=0;j<6;j++){
     tmp.position.set(x,.508,-length/2+length*j/5)
     tmp.rotation.x=angle[i]
     tmp.updateMatrix()
     rims.setMatrixAt(i*6+j,tmp.matrix)
   }
   for(let j=0;j<n;j++){
     const a=((j+.5)*loop/n+travel[i]+loop)%loop
     let z,y,rot
     if(a<length){
       z=a-length/2;y=-radius;rot=0
     }else if(a<length+pi*radius){
       rot=(length-a)/radius;z=length/2-radius*sin(rot);y=-radius*cos(rot)
     }else if(a<length*2+pi*radius){
       z=1.5*length+pi*radius-a;y=radius;rot=-pi
     }else {
       rot=(2*length-a)/radius;z=-length/2-radius*sin(rot);y=-radius*cos(rot)
     }
     tmp.position.set(x,.56+y,z)
     tmp.rotation.x=rot
     tmp.updateMatrix()
     links.setMatrixAt(i*n+j,tmp.matrix)
   }
 }
 let built=false
 return (dt,speed,rotation)=>{
   if(built&&Math.abs(speed)+Math.abs(rotation)<.01)return
   // Maintain the road wheel phase across the belt's wrap point.
   for(let i=0;i<2;i++)move(i,sides[i],dt*(speed-sides[i]*trackX*rotation))
   built=true
   rims.instanceMatrix.needsUpdate=links.instanceMatrix.needsUpdate=true
 }
}

// Chamfered armour plates, specified from bottom to top.
function armour(add,rows,opening){
 for(let i=1;i<rows.length;i++){
   const [y,r,n,b,c,d]=rows[i],prev=rows[i-1]
   const outline=([y,r,n,b,c])=>[[-r+c,y,n],[r-c,y,n],[r,y,n+c],[r,y,b-c],[r-c,y,b],[-r+c,y,b],[-r,y,b-c],[-r,y,n+c]]
   const a=outline(prev),e=outline(rows[i]),positions=[]
   for(let j=0;j<8;j++){
     const k=(j+1)%8
     positions.push(...a[j],...e[j],...e[k],...a[j],...e[k],...a[k])
   }
   if(i===rows.length-1){
     if(opening){
       const contour=e.map(([x,,z])=>new T.Vector2(x,z))
       const hole=Array.from({length:28},(_,j)=>{
         const a=j*2*pi/28
         return new T.Vector2(opening.x+opening.opening*cos(a),opening.z+opening.opening*sin(a))
       })
       const points=[...contour,...hole]
       for(const indices of T.ShapeUtils.triangulateShape(contour,[hole])){
         for(const index of indices.reverse()){
           const point=points[index]
           positions.push(point.x,y,point.y)
         }
       }
     }else for(let j=0;j<8;j++)positions.push(0,y,(n+b)/2,...e[(j+1)%8],...e[j])
   }
   if(i===1)for(let j=0;j<8;j++)positions.push(0,prev[0],0,...a[j],...a[(j+1)%8])
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
   add(geo,d)
 }
}
function chassis(parent,mat){
 piece(parent,'marine tank chassis',mat,({add,box,tube,bar,ring})=>{
   armour(add,[[.29,.889,-1.82,1.992,.23],[.75,1.12,-2.462,2.41,.31,skirt],
     [1.078,1.331,-2.434,2.517,.31,hull],[1.536,1.259,-1.611,2.242,.31,chine]])
   tube(gun,0,1.56,-.148,1.087,.135,0,0,1.116,22)
   for(const s of sides){
     const x=trackX*s
     box(skirt,x,1.16,.024,.728,.138,4.72,.044)
     box(hull,x,1.256,.388,.67,.097,3.405)
     box(gun,x,1.202,-1.866,.572,.058,.71)
     box(skirt,x,1.24,-1.859,.371,.022,.704)
     for(let j=0;j<9;j++)box(hull,x,1.261,-2.155+j*.072,.351,.021,.03)
     box(dull,x,1.276,-2.182,.392,.217,.211,.041)
     pipe(add,gun,[[x-.21,1.201,-2.33],[x-.206,1.413,-2.333],[x+.206,1.413,-2.333],[x+.21,1.201,-2.33]],.012,11,6)
     for(let j=-3;j<=3;j++)bar(gun,[x+.055*j,1.204,-2.363],[x+.055*j,1.386,-2.363],.006,5)
     for(const t of sides)tube(bolt,x+t*.084,1.28,-2.299,.082,.068,half)
     box(gun,x,1.233,2.315,.414,.154,.108)
     box(tail(0x8f2119),x,1.24,2.385,.259,.093,.044)
     box(lamp(0xb46828),x+.157*s,1.24,2.385,.049,.093,.044)
     for(const k of sides)bar(gun,[x-.184,1.24+k*.043,2.421],[x+.184,1.24+k*.043,2.421],.008,5)
     // Segmented side skirts, hinged mud flaps and recessed towing eyes.
     for(let j=0;j<6;j++){
       const z=-1.825+j*.728
       box(j%3?hull:skirt,s*1.532,.993,z,.119,.527,.685,.017,-.045,0,.116*s)
       box(skirt,s*1.539,.791,z,.112,.074,.669,.006,-.045,0,.116*s)
       box(chine,s*1.564,1.051,z,.042,.218,.674,.006,-.045,0,.116*s)
       for(const k of sides){
         box(gun,s*1.598,1.171,z+k*.205,.051,.127,.083,.007)
         tube(latch,s*1.613,1.184,z+k*.205,.024,.117,half)
         tube(latch,s*1.626,1.125,z+k*.205,.013,.022,0,half,.013,6)
       }
       box(skirt,s*1.521,1.214,z,.143,.046,.461)
       for(const k of sides)tube(bolt,s*1.589,.832,z+k*.233,.024,.043,0,half,.024,6)
       box(dull,x,1.308,z,.236,.024,.24)
     }
     box(skirt,x,.889,2.359,.721,.589,.077,0,-.058)
     box(rubber,x,.686,2.371,.707,.341,.062,.006,-.061)
     for(let i=0;i<4;i++)box(dull,x-.255+i*.17,.641,2.406,.039,.253,.01)
     box(cream,x,.945,2.407,.239,.043,.019,0,0,0,s*.295)
     for(const z of [-1.864,-1.135,-.406,.323,1.052,1.781]){
       box(skirt,s*1.371,1.316,z,.199,.037,.24)
       tube(bolt,s*1.371,1.344,z,.037,.032,0,0,.037,6)
     }
     for(let j=0;j<4;j++){
       const x=s*(.139+.221*j)
       tube(bolt,x,1.544,2.19,.027,.025,0,0,.027,6)
       bar(skirt,[x,1.48,2.254],[x,1.258,2.418],.024)
     }
     bar(bolt,[s*.857,1.346,2.371],[s*.857,1.506,2.344],.033)
     bar(bolt,[s*.857,1.506,2.344],[s*.553,1.506,2.344],.033)
     bar(bolt,[s*.553,1.506,2.344],[s*.553,1.346,2.371],.033)
     ring(latch,s*.633,.876,-2.481,.107,.032,0,half,12)
     ring(bolt,s*.812,.824,2.523,.089,.024,0,half,12)
     // Twin engine louvers and exhaust shields.
     box(skirt,s*.492,1.54,1.819,.864,.052,.685,.019)
     for(let j=0;j<7;j++)box(gun,s*.492,1.595,1.552+.09*j,.78,.026,.068,0,-.33)
     box(gun,s*.477,1.073,2.508,.717,.202,.122,.027)
     for(let j=0;j<6;j++)box(rubber,s*(.209+j*.104),1.082,2.578,.067,.132,.023)
     bar(bolt,[s*1.281,1.392,.527],[s*1.281,1.392,1.294],.026)
     for(const z of [.527,1.294])bar(gun,[s*1.281,1.233,z],[s*1.281,1.401,z],.033)
   }
   // Sagging tow cable following the lower lip of the transom.
   for(let j=0;j<8;j++){
     const a=i=>[-.81+.2025*i,.813-.182*sin(i*pi/8),2.542]
     bar(j===0||j===7?latch:gun,a(j),a(j+1),.023)
   }
   // Welded front glazing, grab irons, raised road lights and spare pads.
   box(skirt,0,1.314,-2.033,.877,.043,.871,.013,-.505)
   box(hull,0,1.344,-2.044,.786,.052,.759,.013,-.505)
   for(const s of sides){
     for(let j=-1;j<=1;j++){
       const z=-2.056+.196*j
       tube(bolt,s*.322,1.37+j*.108,z,.017,.034,-.505,0,.017,6)
     }
     pipe(add,latch,[[s*.417,1.168,-2.315],[s*.674,1.097,-2.493],[s*.811,1.162,-2.389],[s*.964,1.344,-2.06]],.019,14,6)
     for(let j=0;j<3;j++){
       const x=s*(.54+.179*j)
       box(gun,x,1.416,-1.954,.154,.069,.456,.009,-.503)
       for(const k of sides)box(rubber,x,1.459+.041*k,-1.947+.09*k,.117,.039,.157,.008,-.503)
     }
     box(grille,s*.527,1.583,1.819,.812,.041,.636)
     for(let j=0;j<8;j++)bar(hull,[s*(.177+.092*j),1.624,1.487],[s*(.177+.092*j),1.624,2.154],.009,5)
     // Restrained service markings and fittings on the engine deck.
     for(let j=0;j<3;j++)box(dull,s*.524,1.412-j*.043,2.357+j*.028,.599,.03,.03,.005)
     pipe(add,gun,[[s*1.087,1.325,-1.234],[s*1.194,1.434,-1.145],[s*1.167,1.421,-.411],[s*1.096,1.345,-.284]],.021,11,5)
     for(const k of sides){
        const z=1.257+k*.412
        box(hull,s*1.229,1.413,z,.339,.199,.33,.023)
        box(chine,s*1.229,1.518,z,.356,.045,.352,.007)
        box(latch,s*1.411,1.489,z,.029,.111,.062,.004)
     }
   }
   for(const s of sides)for(const k of sides)tube(lamp(0xeadaab),trackX*s+k*.084,1.28,-2.34,.058,.024,half)
 })

}
function command(parent,mat){
 piece(parent,'marine tank command',mat,({add,box,tube,bar,ring,ball})=>{
   armour(add,[[-.463,.844,-.974,1.194,.193],[-.302,1.021,-1.136,1.393,.253,skirt],
     [.192,.973,-1.003,1.205,.258,hull],[.349,.844,-.858,1.031,.202,chine]],cupola)
   for(const side of sides){
     for(let j=0;j<3;j++){
       const z=-.716+.353*j
       tube(gun,side*.861,.173,z,.071,.221,.65,side*.66)
       box(skirt,side*1.019,-.031,z,.094,.384,.305,.011,.183,0,.068*side)
       box(chine,side*1.067,-.019,z,.041,.327,.283,.008,.182,0,.068*side)
       for(const k of sides)tube(latch,side*1.094,.084*k,z+.031*k,.018,.029,0,half,.018,6)
       tube(grille,side*.948,.279,z+.103,.061,.084,.65,side*.66)
     }
     box(skirt,side*1.032,-.007,.578,.227,.45,.812,.014)
     box(top,side*1.065,.182,.578,.254,.067,.817)
     for(const k of sides)box(strap,side*1.163,-.024,.578+.243*k,.039,.381,.057)
   }
   // Angular cheeks and raised weld beads along the sloped armour.
   for(const s of sides){
      const from=[s*.628,.161,-1.088],to=[s*.95,.122,-.781]
      bar(skirt,from,to,.054)
      bar(chine,[s*.623,.217,-1.086],[s*.952,.177,-.784],.014,6)
      for(let j=0;j<4;j++){
        const x=s*(.191+.133*j)
        box(skirt,x,-.068,-1.108,.127,.286,.081,.005,.238)
        box(hull,x,-.058,-1.151,.112,.26,.035,.004,.238)
      }
      for(const k of sides){
         const z=.578+.243*k
         box(bolt,s*1.19,.01,z,.017,.054,.075,.004)
         box(grille,s*1.201,.01,z,.008,.02,.036)
      }
      pipe(add,gun,[[s*.797,.336,.047],[s*.857,.39,.017],[s*.857,.397,.736],[s*.794,.339,.791]],.012,13,6)
   }
   // Glazed observation block and an open, padded cupola.
   box(skirt,-.451,.435,-.08,.477,.192,.548,.039)
   box(grille,-.451,.471,-.349,.423,.141,.089)
   box(optic,-.454,.481,-.396,.324,.058,.018)
   for(const s of sides){
      const x=-.451+s*.219
      bar(gun,[x,.568,-.347],[x,.568,.192],.021)
      for(const z of [-.304,.143])bar(gun,[x,.523,z],[x,.573,z],.019)
   }
   add(new T.CylinderGeometry(.387,.387,.048,28,1,true),grille,cupola.x,.366,cupola.z)
   ring(skirt,.39,.404,.292,.378,.039,half,0,30)
   ring(latch,.39,.417,.292,.352,.012,half,0,30)
   for(let j=-3;j<=3;j++){
     const a=j*pi/6
     const x=.39+.32*sin(a),z=.292-.32*cos(a)
     box(dull,x,.45,z,.112,.078,.067,.009,0,-a)
     box(optic,x+.034*sin(a),.461,z-.034*cos(a),.095,.038,.014,.002,0,-a)
   }
   for(let j=0;j<14;j++){
     const a=j*pi/7
     tube(latch,.39+.397*sin(a),.431,.292+.397*cos(a),.011,.015,0,0,.011,6)
   }
   tube(skirt,.39,.631,.873,.337,.082,.782,0,.337,30)
   tube(chine,.39,.653,.903,.305,.088,.782,0,.308,30)
   ring(gun,.39,.69,.933,.27,.012,half+.782,0,28)
   box(skirt,.39,.698,.946,.452,.054,.147,.008,.782)
   for(const s of sides){
     box(latch,.39+s*.169,.675,.947,.017,.032,.224,.004,.782)
     tube(bolt,.39+s*.162,.725,.923,.018,.043,.782,0,.018,6)
     tube(skirt,.39+s*.126,.409,.669,.053,.14,0,half)
   }
   pipe(add,latch,[[.294,.708,.956],[.299,.736,.995],[.481,.736,.995],[.486,.708,.956]],.012,9,6)
   for(const s of sides){
     const x=cupola.x+s*grab.width,[by,bz]=grab.base,[ty,tz]=grab.top
     tube(latch,x,.372,bz,.058,.037,0,0,.068,12)
     bar(gun,[x,by,bz],[x,ty,tz],.022)
     bar(rubber,[x,grab.sleeve[0],grab.sleeve[1]],[x,ty,tz],.04)
     ball(hide(0x40352d),x,.732,tz,.032)
     box(rubber,cupola.x+s*.132,footrestTop-.017,-.06,.213,.034,.32,.008)
   }
   box(hide(0x4c453b),cupola.x,seatTop-.044,cupola.z+.052,.461,.088,.418,.038)
   bar(gun,[-.709,.327,.876],[-.772,1.402,1.019],.014,8,.025)
   ball(dull,-.772,1.401,1.018,.019)
   for(let j=0;j<5;j++)tube(rubber,-.709,.369+.026*j,.878+.003*j,.03,.019,.137)
   tube(skirt,-.709,.349,.876,.081,.057,0,0,.084,8)
   for(let j=0;j<3;j++){
     box(cloth(0x514f3f),-.54+.278*j,.421,.513,.248,.169,.444,.046)
     for(const k of sides)box(strap,-.54+.278*j,.508,.513+.143*k,.237,.015,.034)
   }
   box(gun,0,-.004,1.394,1.515,.442,.302,.036)
   for(const s of sides)box(skirt,s*.539,.004,1.557,.131,.467,.038)
   // Stowage rack with rolled canvas, buckled webbing and knocked-back
   // service numbers. All remain part of the turret when it slews.
   for(const y of [-.208,.105,.246]){
     pipe(add,gun,[[-.858,y,1.079],[-.921,y,1.361],[-.83,y,1.641],[0,y,1.654],[.83,y,1.641],[.921,y,1.361],[.858,y,1.079]],.018,21,6)
   }
   for(let j=-5;j<=5;j++){
     const x=j*.161
     bar(dull,[x,-.21,1.648],[x,.246,1.648],.012,5)
   }
   for(const s of sides){
     for(const z of [1.191,1.356,1.523])bar(dull,[s*.892,-.209,z],[s*.892,.247,z],.013)
     box(skirt,s*.639,.014,1.667,.22,.213,.021,.004)
     for(let j=-1;j<=1;j++)box(cream,s*.639+j*.046,.018,1.681,.021,.14,.009,0,0,0,-.176)
     for(const k of sides)tube(latch,s*.639+.091*k,.092,1.681,.008,.012,half,0,.008,6)
   }
   // Slightly uneven folds along the long axis of the roll.
   const rows=[]
   for(let j=0;j<=24;j++){
     const u=j/24,r=j===0||j===24?.069:.127+.008*sin(j*1.24)
     rows.push([.754-1.508*u,r,r*.94,.011*cos(1.816*j),.94+.064*sin(j*1.47),.007])
   }
   add(loft(rows,17,.87,.09),cloth(0x776e55),0,.344,1.318,0,0,half)
   for(const s of sides){
     tube(cloth(0x554f3b),s*.751,.346,1.318,.074,.012,0,half,.071,12)
     tube(cloth(0x35382f),s*.761,.346,1.318,.041,.009,0,half,.04,10)
     for(const q of [.218,.583]){
       const x=s*q
       web(add,strap,[[x,.208,1.218],[x,.39,1.181],[x,.479,1.288],[x,.463,1.431],[x,.322,1.478],[x,.235,1.457]],.049,.012)
       box(latch,x,.327,1.487,.067,.052,.019,.006)
       box(dull,x,.331,1.496,.044,.018,.008)
     }
   }
   box(skirt,0,-.016,1.668,.344,.251,.033,.009)
   const point=(x,y)=>[x,y,1.689]
   for(const [x,y,a,b] of [[-.112,-.096,-.112,.07],[-.031,-.096,-.031,.07],[-.112,-.096,-.031,-.096],[-.112,.07,-.031,.07],[.017,.07,.115,.07],[.115,.07,.051,-.096]]){
      bar(cream,point(x,y),point(a,b),.012,5)
   }

   for(const s of sides)for(const j of sides)tube(bolt,.54*s,.142*j,1.59,.026,.031,half,0,.026,6)
 })
}
export function makeTank(){
 const model=new T.Group(),rig=joint(model),mat=coach()
 const sprung=joint(rig)
 chassis(sprung,mat)
 const roll=tracks(rig,mat)
 const turret=joint(sprung,0,2.066,-.148),pivot=joint(turret,0,0,-1.057),barrel=joint(pivot,0,0,1.057)
 command(turret,mat)
 piece(pivot,'mantlet',mat,({tube,box})=>{
   tube(skirt,0,0,0,.297,.627,0,half)
   box(gun,0,0,-.215,.478,.468,.361,.072)
 })
 piece(barrel,'tank launcher',mat,({tube,box,ring,bar})=>{
   for(const s of sides)bar(latch,[s*.088,.137,-2.175],[s*.072,.099,-3.502],.012)
   for(let j=0;j<6;j++)ring(gun,0,0,-2.332-j*.192,.151,.009,0,0,19)
   tube(gun,0,0,-2.58,.124,2.72,half,0,.109,18)
   tube(chine,0,0,-1.832,.19,.953,half,0,.214,20)
   for(let i=0;i<4;i++)ring(skirt,0,0,-1.56-i*.137,.191,.019,0,0,18)
   tube(skirt,0,0,-2.978,.148,.762,half)
   tube(skirt,0,0,-3.284,.153,.153,half)
   tube(cream,0,0,-3.17,.153,.018,half)
   box(gun,0,0,-3.784,.338,.328,.577,.021)
   for(const s of sides)for(let i=0;i<3;i++)box(rubber,s*.166,0,-3.61-.124*i,.02,.197,.062,0,-.22)
   tube(rubber,0,0,-4.082,.139,.03,half,0,.139,16)
   ring(bolt,0,0,-4.086,.151,.012,0,0,18)
 })
 const muzzle=joint(barrel,0,0,-4.135)
 const far=piece(model,'distant tank',mat,({box,tube})=>{
   box(hull,0,.992,0,3.064,.689,4.87)
   for(const s of sides)box(rubber,s*1.206,.515,0,.644,.99,4.735)
   box(chine,0,1.882,-.1,2.154,.988,2.248)
   tube(gun,0,2.061,-2.251,.142,3.738,half)
 })
 distant(model,rig,far,73)
 let elapsed=1,heading=0
 const returnStroke=()=>{
   if(elapsed>.717){
      barrel.position.z=1.057
      sprung.position.set(0,0,0);sprung.rotation.set(0,0,0)
      return
   }
   const t=elapsed
   // Fast compression then a restrained hydraulic return, followed by a
   // very small buffer movement at battery. Track shoes stay planted.
   const peak=.164+.183*Math.sin(Math.min(1,t/.043)*Math.PI*.5)
   const travel=peak*(1-T.MathUtils.smoothstep(t,.044,.334))
   const seat=.0096*Math.sin(Math.PI*T.MathUtils.smoothstep(t,.309,.461))
   barrel.position.z=1.057+travel-seat
   const sway=Math.sin(t*22.48)*Math.exp(-t*6.77)*(1-T.MathUtils.smoothstep(t,.494,.711))
   const right=Math.sin(heading),back=Math.cos(heading)
   sprung.position.set(.065*right*sway,-.032*Math.abs(sway),.065*back*sway)
   sprung.rotation.set(.032*back*sway,0,-.026*right*sway)
 }
 const seat=joint(turret,cupola.x,-.69,cupola.z)
 const gripZ=T.MathUtils.lerp(grab.sleeve[1],grab.top[1],(grab.y-grab.sleeve[0])/(grab.top[0]-grab.sleeve[0]))
 const hands=sides.map(s=>v(s*grab.width,grab.y-seat.position.y,gripZ-seat.position.z))
 const feet=sides.map(s=>v(s*.132,footrestTop+.121-seat.position.y,.022-seat.position.z))
 const axes=sides.map(()=>v(0,grab.sleeve[0]-grab.top[0],grab.sleeve[1]-grab.top[1]).normalize())
 seat.userData.rider={
   contacts:{hands,feet,axes,angles:[0,0]},equipment:{boostOnCrossing:true},
   posture({body,head}){
     body.rotation.x=-.065
     head.rotation.x=-body.rotation.x*.82
   }
 }
 model.userData={seat,muzzle,turret,pivot,barrel,
   recoil(){elapsed=0;heading=turret.rotation.y;returnStroke()},
   pose({dt=0,speed=0,rotation=0}={}){
     roll(dt,speed,rotation)
     elapsed+=dt
     returnStroke()
   }}
 model.userData.pose()
 return model
}
