import * as T from 'three'
import {sides,half,pi} from '../../../src/models/actors/actors-model.js'
import {garment} from '../../../src/models/actors/gear-tailor.js'
import {alloy,leather,canvas,lens,enamel} from '../../../src/models/actors/rig-surfaces.js'

// The two fictional survey tools share the pilot's right-hand anchor and
// colours, but have different silhouettes. Painted covers, recessed metal
// and the glass all use the same per-joint draw as the rest of the suit.
const matte=leather(0x262925),coal=leather(0x171a18),dark=0x0b0e0e
const iron=alloy(0x313531),nickel=alloy(0x595e5c)
const green=enamel(0x545847),sand=enamel(0x77634b),brown=canvas(0x594833)
const stripe=enamel(0xc18647),white=0xa9a992

function flank(add,tint,left,right,outline,r=.002){
 const shape=new T.Shape()
 for(const [index,[z,y]] of outline.entries()){
   if(!index)shape.moveTo(-z,y)
   else shape.lineTo(-z,y)
 }
 shape.closePath()
 const g=new T.ExtrudeGeometry(shape,{depth:right-left,bevelThickness:r,bevelSize:r,bevelSegments:1,bevelEnabled:r>0})
 add(g,tint,left,0,0,0,half)
}
function optic({box,tube,ring},long,guard){
 const y=long?.257:guard?.188:.247,z=long?-.087:-.061
 const ringAt=(tint,d,r,w,t=r)=>tube(tint,0,y,z+d,r,w,half,0,t,20)
 if(!long){
   box(iron,0,.159,z,.05,.029,.072,.006)
   if(!guard){
     box(matte,0,.191,z,.04,.061,.052,.004)
     box(iron,0,.216,z,.051,.011,.067,.003)
     for(const s of sides){
       box(coal,s*.02,.191,z,.004,.027,.034,.002)
       tube(nickel,s*.025,.199,z+.016,.004,.007,0,half,.004,8)
     }
   }
   ringAt(coal,0,.031,.073)
   ringAt(matte,-.008,.036,.052)
   ringAt(nickel,.027,.032,.004)
   ringAt(nickel,-.031,.032,.004)
   for(const a of sides){
     ringAt(dark,.037*a,.027,.005)
     ringAt(lens(0x264342),.04*a,.022,.001)
     ring(iron,0,y,z+.041*a,.025,.002)
   }
   tube(iron,.032,y,z,.012,.018,0,half,.012,14)
   return
 }
 for(const s of sides){
   const w=s*.068
   box(coal,0,.166,z+w,.061,.029,.026,.003)
   box(iron,0,.201,z+w,.038,.079,.017,.003)
   box(matte,0,.184,z+w,.048,.031,.021,.004)
   for(const k of sides)box(nickel,.019*k,.215,z+w,.003,.029,.011,.001)
   ringAt(matte,w,.026,.019)
   for(const k of sides)tube(nickel,.031*k,.167,z+w,.0068,.007,0,half,.0068,6)
 }
 ringAt(iron,0,.018,.193)
 ringAt(matte,.114,.027,.063)
 ringAt(coal,.148,.028,.018)
 ringAt(nickel,.137,.0278,.004)
 ringAt(stripe,.086,.022,.004)
 ringAt(iron,-.106,.021,.052,.036)
 ringAt(matte,-.143,.036,.048)
 ringAt(coal,-.169,.037,.012)
 ringAt(dark,-.177,.032,.006)
 ringAt(dark,.158,.026,.006)
 ringAt(lens(0x293f32),.162,.021,.001)
 ringAt(lens(0x1c2d22),-.181,.029,.001)
 for(const s of sides){
   const pos=s>0?.164:-.183
   ring(iron,0,y,z+pos,s>0?.023:.031,.0025)
   for(let i=0;i<15;i++){
     const a=i*pi*2/15,r=s>0?.0285:.037
     const x=r*Math.sin(a),h=y+r*Math.cos(a)
     box(coal,x,h,z+(s>0?.103:-.157),.004,.002,s>0?.024:.018,0,0,0,-a)
   }
 }
 box(iron,0,y,z,.044,.041,.041,.006)
 for(const r of [false,true]){
   const dial=(c,a,b,h)=>tube(c,r?a:0,r?y:y+a,z,b,h,0,r?half:0,b,14)
   dial(iron,.026,.017,.019)
   dial(dark,.039,.021,.013)
   dial(nickel,.046,.019,.002)
   dial(coal,.049,.016,.005)
 }
 for(let i=-3;i<=3;i++)box(white,i*.003,.245,z-.019,.001,i? .002:.004,.0012)
}

export function fieldTool(parent,mat,weapon,guard=false){
 const long=weapon===1
 return garment(parent,'tool-'+weapon+(guard?'-bot':''),mat,b=>{
   const {add,box,tube,ring,bar}=b
   const tone=guard?enamel(0x4e5756):long?sand:green
   const side=(tint,w,pts,r)=>flank(add,tint,-w,w,pts,r)
   // Rounded grip and closed trigger loop at the pilot's anchor.
   side(coal,.022,[[.071,.041],[.014,.049],[-.022,.039],[-.007,-.005],[.018,-.079],[.069,-.069],[.043,.011]],.004)
   for(let j=0;j<4;j++)box(matte,.019,.009-j*.017,.024+j*.006,.009,.006,.042,.001,-.337)
   bar(iron,[-.014,.046,-.099],[-.014,.002,-.081],.005)
   bar(iron,[-.014,.002,-.081],[-.014,.002,-.007],.005)
   // Broad side plates over a narrow, stepped upper shell.
   side(matte,.037,[[.113,.139],[-.213,.139],[-.247,.099],[-.215,.041],
      [-.198,.016],[-.094,.016],[-.083,.041],[.042,.044],[.112,.089]],.005)
   side(tone,.038,[[.109,.139],[-.249,.14],[-.238,.107],[.087,.098],[.113,.118]],.003)
   for(const s of sides){
     box(coal,s*.039,.076,-.037,.006,.032,.156,.002)
     box(iron,s*.042,.076,-.027,.002,.014,.114)
     for(const [z,y] of [[.076,.122],[.042,.061],[-.092,.06],[-.202,.078],[-.222,.125]]){
       tube(nickel,.042*s,y,z,.006,.006,0,half,.006,6)
       tube(coal,.046*s,y,z,.003,.002,0,half,.003,7)
     }
     box(iron,s*.043,.054,.012,.011,.011,.045,.003,.32)
     box(coal,s*.041,.047,-.151,.005,.028,.077,.002)
     for(let j=0;j<9;j++)box(j===7?stripe:white,.044*s,.047,-.119-j*.007,.0013,j%3===0?.011:.007,.003)
   }
   if(guard){
     // Tapered shoulder support leaves an open triangular section below.
     box(iron,0,.114,.155,.045,.044,.156,.007)
     side(coal,.028,[[.189,.114],[.273,.132],[.316,.121],[.307,-.009],[.274,-.01],[.263,.012],[.162,.087],[.17,.104]],.003)
     const comb=.154
     side(tone,.031,[[.117,comb-.006],[.153,comb-.001],[.272,comb],[.302,comb-.017],[.29,.107],[.12,.107]],.004)
     box(matte,0,.064,.318,.061,.157,.025,.006,.052)
     side(brown,.022,[[.19,.086],[.267,.086],[.268,.028]],.001)
     for(const s of sides){
       box(iron,s*.029,.054,.269,.005,.031,.032,.002)
       tube(nickel,s*.031,.055,.27,.006,.005,0,half,.006,8)
       for(let k=0;k<5;k++)box(matte,s*.031,comb-.017,.153+k*.027,.002,.016,.005)
     }
  
   }else{
     // Offset the stock laterally around the pilot's hard jaw guard.
     // A shallow dog-leg joins the action to the shoulder pad. The dark
     // underside stays open, even when looking straight down the arm.
     const x=.098
     box(iron,0,.098,.106,.059,.053,.025,.005)
     for(const y of [.083,.112]){
       bar(iron,[.011,y,.113],[x,y,.172],.014,10)
       bar(iron,[x,y,.172],[x,y,.27],.014,10)
     }
     const blade=(tint,w,pts,r)=>flank(add,tint,x-w,x+w,pts,r)
     blade(coal,.022,[[.178,.113],[.255,.119],[.316,.107],[.307,-.007],[.279,-.007],
                      [.262,.026],[.25,.058],[.206,.08],[.169,.076]],.003)
     blade(tone,.025,[[.156,.121],[.209,.134],[.276,.132],[.307,.104],
                      [.284,.085],[.259,.075],[.149,.072]],.004)
     box(matte,x,.057,.318,.056,.141,.025,.008,.052)
     box(coal,x,.128,.228,.048,.018,.121,.007)
     for(const s of sides){
       box(iron,x+s*.024,.061,.272,.005,.027,.031,.003)
       tube(nickel,x+s*.028,.061,.273,.006,.005,0,half,.006,8)
       tube(nickel,x+s*.031,.101,.281,.006,.005,0,half,.006,8)
       for(let k=0;k<5;k++)box(matte,x+s*.03,.103,.179+k*.022,.003,.022,.005)
     }
   }
   // The skeleton reticle and visual muzzle remain at the original point.
   const end=long?-.977:-.551,shroud=long?.384:.203
   tube(iron,0,.118,(end-.235)/2,.0153,-end-.235,half,0,.016,18)
   box(coal,0,.101,-.217-shroud/2,.061,.085,shroud,.009)
   box(tone,0,.098,-.213-shroud/2,.067,.074,shroud-.019,.008)
   const n=long?11:6
   for(const s of sides){
     for(let i=0;i<n;i++){
       const z=-.239-i*.0317
       box(coal,s*.0337,.116,z,.003,.011,.024,.001)
       box(matte,s*.034,.088,z,.003,.018,.024,.002)
       box(iron,s*.035,.083,z,.001,.003,.022)
     }
     for(let i=0;i<(long?5:3);i++)box(matte,s*.028,.061,-.258-i*.062,.009,.016,.044,.002)
   }
   box(matte,0,.145,-.068,.04,.012,.367)
   for(let i=0;i<17;i++)box(iron,0,.153,.089-.0215*i,.044,.006,.011)
   for(const [f,d,r,h] of [[iron,.142,.019,.053],[matte,.082,.031,.109],[coal,.021,.032,.02],[nickel,.011,.027,.003]]){
      tube(f,0,.118,end+d,r,h,half,0,r,18)
   }
   tube(dark,0,.118,end+.005,.021,.012,half,0,.021,18)
   ring(iron,0,.118,end,.024,.0035,0,0,17)
   for(let j=0;j<4;j++)tube(coal,0,.118,end+.068+.014*j,.0316,.004,half,0,.0316,18)
   if(guard){
      box(matte,0,-.021,-.151,.047,.137,.074,.007,.142)
      box(iron,0,-.084,-.161,.053,.017,.082,.002,.142)
   }
   optic(b,long,guard)
 })
}

export function movingParts(gun,mat,i){
 const magazine=garment(gun,'feed'+i,mat,({box})=>{
    box(matte,0,0,0,.047,i?.123:.159,.073,.005)
    box(coal,0,i?-.061:-.079,0,.052,.018,.079,.004)
    for(const s of sides)for(const k of [-1,0,1]){
       box(coal,s*.023,i?-.009:-.012,.021*k,.004,i?.071:.104,.009,.001)
       box(iron,s*.025,i?-.009:-.012,.021*k,.002,i?.069:.101,.002)
    }
 })
 const bolt=garment(gun,'slide'+i,mat,({box,tube})=>{
   box(iron,.043,.116,-.043,.008,.033,.124,.003)
   box(nickel,.048,.116,-.043,.003,.026,.092,.001)
   box(matte,.05,.116,-.051,.001,.017,.075)
   tube(iron,-.053,.113,-.02,.008,.041,0,half,.008,9)
   box(coal,-.074,.112,-.02,.012,.019,.023,.003)
 })
 return {magazine,bolt}
}

// Hollow-ground satin flats with a separate swept edge. The blade's
// central ridge passes through the exact parry socket at .465 m.
export function cutter(parent,mat){
 return garment(parent,'tool-2',mat,({add,bar,tube,ring,box,quad})=>{
   const grip=leather(0x352e26),brass=alloy(0x957044)
   tube(coal,0,0,.04,.026,.319,half,0,.027,14)
   for(let j=0;j<14;j++){
      tube(grip,0,0,.16-.0189*j,.029,.017,half,0,.028,14)
   }
   for(const z of [.167,-.093]){
     tube(iron,0,0,z,.031,.018,half)
     ring(brass,0,0,z,.031,.002)
   }
   tube(iron,0,0,.193,.044,.031,half,0,.033,12)
   tube(brass,0,0,.208,.033,.008,half,0,.037,12)
   tube(coal,0,0,.214,.027,.006,half)
   for(const s of sides){
      box(iron,0,s*.047,-.123,.048,.091,.031,.007,-.14*s)
      bar(nickel,[0,s*.083,-.115],[0,s*.109,-.093],.012,8,.017)
      tube(brass,s*.029,0,-.126,.011,.007,0,half,.011,10)
      tube(coal,s*.034,0,-.126,.005,.003,0,half,.005,6)
   }
   box(iron,0,0,-.125,.058,.092,.048,.01)
   box(brass,0,0,-.154,.042,.078,.014,.004)
   // Cross sections run from the guard to the tip. Narrow darker
   // groove below the spine; edges terminate on the visual sweep.
   const stations=[
     [-.153,.038,-.036,.018],[-.203,.043,-.042,.021],[-.242,.037,-.043,.021],
     [-.465,.037,-.045,.022],[-.691,.042,-.044,.018],[-.79,.047,-.038,.014],
     [-.883,.052,-.015,.009],[-.953,.053,.023,.004],[-.994,.051,.051,0]
   ]
   const steel=alloy(0x878b85),edge=alloy(0xb6bab2),glint=alloy(0xd6dad1)
   const surfaces=[steel,alloy(0x656965),nickel,steel,alloy(0x99a09b),glint]
   const profile=[[.59,1],[.89,.88],[.75,.806],[.983,.776],[1,.686],[.698,.219],[0,0]]
   const point=([z,top,bottom,r],j,s)=>[s*profile[j][0]*r,bottom+(top-bottom)*profile[j][1],z]
   for(let j=1;j<stations.length;j++){
     const a=stations[j-1],b=stations[j]
     for(const s of sides)for(let k=0;k<profile.length-1;k++){
       const strip=[point(a,k,s),point(a,k+1,s),point(b,k+1,s),point(b,k,s)]
       quad(surfaces[k],...s<0?strip.reverse():strip)
     }
     quad(edge,point(a,0,1),point(b,0,1),point(b,0,-1),point(a,0,-1))
   }
   for(const s of sides){
     box(brass,.0213*s,.011,-.194,.001,.024,.005)
     box(iron,.0214*s,.008,-.206,.001,.013,.004)
   }
 })
}
