import * as T from 'three'
import {sides,pi,half} from '../../../src/models/actors/actors-model.js'
import {garment,drape,web,welting} from '../../../src/models/actors/gear-tailor.js'
import {canvas,leather,enamel,alloy,loft,pipe} from '../../../src/models/actors/rig-surfaces.js'
import {glove} from '../../../src/models/actors/gear-glove.js'

const {sin,cos}=Math
const {lerp}=T.MathUtils
const asphalt=canvas(0x333634),rubber=leather(0x191c1c),sole=leather(0x282c2b)
const paint=enamel(0x494e4d),iron=alloy(0x3a4141),steel=alloy(0x69706f),brass=alloy(0x9b8664)
const night=canvas(0x1f2728),tape=canvas(0x383f3f),webbing=canvas(0x444b49)
const welt=canvas(0x646b62),snap=leather(0x2d3331)
const paper=canvas(0xbab4a4),black=0x081010
const field=k=>[k==='brute'?0x57584d:0x566361,8]
const stripe=k=>canvas(k==='brute'?0xa63e27:0xc55b2b)
const plate=k=>enamel(k==='brute'?0x44483e:0x344044)

// Close-fitting woven hood, raised seam under the brow and separate curved
// ballistic shield. The brow is a little higher at the temples, with a cut
// behind each ear cup so the shell does not read as a sphere.
function helmetShell({add},heavy){
 const rows=[
   [.173,0,0,.009],[.17,.026,.038,.009],[.16,.058,.067,.011],
   [.143,.083,.089,.01],[.12,.099,.114,.008],[.096,.109,.125,.006],
   [.066,.114,.131,.002],[.045,.115,.132,.002],[.024,.112,.129,.002]
 ]
 const edge=a=>.015*cos(a)-.024*cos(a)**2+.014*sin(a)**4
 const top=loft(rows,28,.894)
 const p=top.attributes.position
 for(let i=0;i<p.count;i++){
   const u=i%28/28*2*pi,j=Math.floor(i/28)
   p.setY(i,p.getY(i)+(edge(u)+.012)*(j/8)**3+.032*T.MathUtils.smoothstep(-cos(u),.24,.95)*(j/8)**3)
 }
 top.computeVertexNormals()
 add(top,heavy?enamel(0x353b36):field('gunner'))
 const border=loft([[.034,.115,.134,.002],[.027,.116,.134,.002],[.019,.114,.132,.002],[.016,.103,.122,.002]],28,.894)
 const b=border.attributes.position
 for(let i=0;i<b.count;i++){
   const u=i%28/28*2*pi
   b.setY(i,b.getY(i)+edge(u)+.012+.032*T.MathUtils.smoothstep(-cos(u),.24,.95))
 }
 border.computeVertexNormals()
 add(border,rubber)
}
function goggles({add},heavy){
 const shield=(material,u0,u1,v0,v1,r,lip)=>{
   const pos=[],ix=[],n=32
   for(let j=0;j<=7;j++)for(let i=0;i<=n;i++){
     const u=lerp(u0,u1,i/n),v=lerp(v0,v1,j/7)
     const a=u*1.39,x=sin(a),c=cos(a),bridge=Math.exp(-u*u*62)
     const y=lerp(.033-.017*u*u,heavy?-.064:-.041,v)+v*(bridge*.023+.017*u*u)
     const radius=r+.0051*sin(pi*v)
     pos.push((.097+radius)*x,y+lip*(v*2-1),-(.113+radius)*c-.008)
     const k=pos.length/3-1
     if(i&&j)ix.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix)
   g.computeVertexNormals();add(g,material)
 }
 shield(rubber,-1.065,1.065,-.101,1.069,.004,-.002)
 shield(rubber,-1.044,1.044,-.078,1.043,.009,-.001)
 shield(iron,-1.003,1.003,-.006,.985,.011,0)
 shield([heavy?0x5e341c:0x2f3b35,9],-.949,.949,.094,.902,.0125,0)
}
function mask(parts,kind){
 const {box,tube,bar,add}=parts,heavy=kind==='brute'
 add(loft([[.116,.057,.061],[.067,.082,.101],[.025,.085,.104],[-.014,.087,.101],
  [-.052,.084,.101,-.002],[-.084,.078,.094,-.006],[-.11,.063,.068,-.019],
  [-.127,.042,.041,-.041],[-.135,0,0,-.045]],22,.906),asphalt)
 add(loft([[-.052,.067,.072,.002],[-.108,.071,.071,.007,.81,.003],
   [-.14,.069,.067,.002,.91,.005],[-.175,.073,.072,.009,.72,.002],[-.221,.089,.082,.013,.63]],20),night)
 // A folded respirator follows the jaw from the nasal bridge to the chin.
 const respirator=loft([[.006,.018,.01,-.091],[-.014,.06,.045,-.068],[-.036,.081,.069,-.051],
   [-.049,.086,.084,-.036],[-.055,.086,.079,-.035],[-.062,.085,.078,-.036,.7],[-.069,.084,.08,-.036,1.05,.002],
   [-.083,.081,.076,-.034,.87,.001],[-.091,.078,.074,-.034,1,.001],
   [-.108,.071,.064,-.039,.93],[-.124,.056,.054,-.045,.782],[-.14,.028,.032,-.056,.72],[-.147,0,0,-.056]],24,.776)
 add(respirator,heavy?rubber:night)
 welting(add,respirator,24,12,asphalt,-.133,-.028,.004)
 for(const s of sides){
    for(const j of [8,10])welting(add,respirator,24,s>0?j:24-j,webbing,-.116,-.032,.002)
    const ear=(t,x,r,h,n=14)=>tube(t,x*s,-.012,.012,r,h,0,half,r,n)
    ear(rubber,.091,.05,.02);ear(tape,.105,.049,.021);ear(paint,.119,.042,.012)
    ear(iron,.124,.031,.006);ear(black,.128,.017,.004);ear(steel,.13,.011,.004,8)
    for(let i=-1;i<=1;i++)box(rubber,.132*s,-.012+i*.006,.011,.003,.003,.018)
    // Rigid rail above the ear and a folded retention strap.
    box(rubber,.106*s,.068,.005,.018,.029,.134,.005,0,0,-s*.131)
    box(paint,.117*s,.068,.005,.011,.018,.129,.002,0,0,-s*.131)
    for(const z of [-.043,.051]){
       tube(steel,.125*s,.068,z,.005,.005,0,half,.005,8)
       tube(rubber,.128*s,.068,z,.002,.001,0,half,.002,6)
       bar(iron,[.121*s,.063,z],[.123*s,.011,z*.38+.012],.0045,7)
    }
    for(let j=0;j<5;j++)box(iron,.123*s,.068,.026-j*.011,.002,.009,.006)
    web(add,tape,[[.09*s,.026,.032],[.092*s,-.034,.061],[.078*s,-.078,.039],[.069*s,-.108,.002],[.054*s,-.125,-.059]],.012,.005,[0,1,0],null,9)
    if(heavy){
       box(plate(kind),s*.054,-.086,-.092,.053,.063,.029,.01,.18,-s*.56)
       for(let j=0;j<4;j++)box(rubber,s*.054,-.067-.011*j,-.107,.031,.005,.005,0,.56*s)
    }
    bar(snap,[s*.013,.162,-.028],[s*.017,.114,-.104],.006)
    bar(snap,[s*.017,.114,-.104],[s*.023,.062,-.119],.006)
 }
 helmetShell(parts,heavy)
 goggles(parts,heavy)
 box(iron,0,.091,-.122,.064,.067,.019,.008,.241)
 box(rubber,0,.09,-.131,.044,.043,.008,.004,.241)
 box(plate(kind),0,.1,-.138,.031,.027,.011,.003,.241)
 for(const s of sides)tube(steel,s*.022,.068,-.137,.004,.005,half,0,.004,7)
 box(rubber,0,.07,.13,.109,.062,.029,.009,-.146)
 for(let i=0;i<3;i++)box(i===1?stripe(kind):tape,0,.086-i*.016,.146,.078,.008,.003)
 // Single-sided boom and a foam windscreen offset to clear the shield.
 const mic=[[-.118,-.039,.011],[-.118,-.062,-.046],[-.086,-.074,-.109],[-.034,-.073,-.136]]
 pipe(add,rubber,mic,.0042,12,7)
 tube(sole,-.027,-.073,-.136,.011,.038,0,half,.010,14)
 tube(tape,-.011,-.073,-.136,.0116,.005,0,half,.0116,14)
 tube(iron,-.045,-.073,-.136,.008,.009,0,half,.008,10)
 for(let i=0;i<5;i++)box(black,-.039+i*.0054,-.073,-.1464,.002,.008,.002)
}
function pouch({box,tube},x,y,z,w,h,s){
 box(snap,x,y,z,w,h,.058,.009,.027)
 box(webbing,x,y-.009,z-.014,w-.005,h-.021,.049,.006)
 box(tape,x,y+h*.273,z-.029,w,.052,.038,.006)
 box(night,x,y+h*.166,z-.048,w-.003,.005,.003)
 box(asphalt,x,y+.003,z-.047,.018,.061,.007,.002)
 tube(iron,x,y-.01,z-.052,.006,.005,half,0,.006,8)
 if(s)box(stripe(s),x,y+h*.326,z-.05,w*.44,.008,.003)
}
function harness(parts,kind){
 const {box,tube,add,bar}=parts,heavy=kind==='brute'
 const w=heavy?.239:.208
 const base=field(kind),edge=plate(kind)
 add(loft([[.634,.061,.068],[.576,.139,.099],[.54,w*.898,.124],[.494,w,.139,0,1,.004],
    [.436,w*.971,.14,-.001,.96,.003],[.37,w*.929,.133,0,.89,.004],[.268,w*.853,.126,.004,1,.006],
    [.187,w*.818,.124,.003,.81,.006],[.132,w*.848,.119,0,.92,.008],[.115,w*.836,.12,0,.86,.004],
    [.075,w*.872,.123,0,.96,.004],[.033,w*.882,.125],[.008,w*.917,.126,.003],
    [-.051,w*.913,.127,.012],[-.091,w*.729,.088,.011,.74],[-.127,w*.367,.058,.009,.69],[-.135,0]],20,.814),base)
 add(loft([[.669,.082,.081],[.654,.097,.098],[.647,.101,.102,0,.718],
     [.628,.103,.105,0,1,.004],[.611,.103,.108,0,.78,.004],[.57,.119,.114,0,.87,.005],[.529,.134,.117]],18,.793),tape)
 add(loft([[.538,.097,.106],[.505,w*.806,.14],[.454,w*.992,.162],
     [.396,w,.163,-.006],[.222,w*.916,.137,-.006],[.16,w*.876,.128],
     [.148,w*.816,.124]],18,.564),asphalt)
 // Rounded back plate, top handle, reinforcement loops, comms pack.
 box(night,0,.379,.142,w*1.39,.324,.071,.027)
 box(edge,0,.397,.166,w*1.34,.274,.034,.016)
 web(add,webbing,[[-.074,.492,.153],[-.069,.534,.172],[0,.542,.183],[.069,.534,.172],[.074,.492,.153]],.027,.009,[0,0,1],null,11)
 for(let j=0;j<5;j++)box(tape,0,.427-j*.036,.192,w*1.175,.021,.011)
 box(tape,.032,.35,.216,.18,.208,.063,.015)
 box(asphalt,.032,.396,.245,.177,.081,.023,.005)
 for(const s of sides){
   box(snap,s*.057+.032,.34,.254,.023,.12,.01)
   box(iron,s*.057+.032,.334,.262,.03,.036,.009,.003)
   box(tape,s*.057+.032,.336,.267,.022,.014,.004)
 }
 const sign=heavy?1:-1
 box(sole,sign*.129,.445,.215,.069,.178,.065,.007)
 box(iron,sign*.13,.537,.218,.054,.02,.05,.005)
 bar(rubber,[sign*.13,.539,.224],[sign*.161,.767,.25],.0045,7,.006)
 tube(steel,sign*.13,.555,.224,.009,.017)
 pipe(add,rubber,[[sign*.147,.534,.212],[sign*.163,.58,.151],[sign*.152,.589,.035],[sign*.16,.533,-.082],[sign*.115,.45,-.184]],.0056)
 for(const s of sides){
   // Shoulder strap follows the armour front, over the yoke and down to
   // the back panel. Wider padded section sits under the buckle.
   web(add,webbing,[[.116,.343,-.158],[.122,.444,-.175],[.122,.497,-.144],[.124,.557,-.087],
      [.129,.576,-.008],[.127,.553,.092],[.114,.487,.153],[.116,.352,.181]].map(([x,y,z])=>[s*x,y,z]),.056,.017,[1,0,0],null,15)
   box(snap,.125*s,.435,-.18,.056,.048,.02,.004,.067)
   box(steel,.124*s,.435,-.191,.046,.026,.006,.003)
   box(tape,.124*s,.433,-.195,.034,.019,.008)
   box(sole,s*w*.929,.091,.024,.091,.194,.101,.016)
   box(tape,s*w*.947,.121,.02,.096,.083,.113,.014)
   box(night,s*w*.966,.105,-.039,.028,.055,.006)
   tube(brass,s*w*.966,.091,-.043,.006,.005,half,0,.006,8)
 }
 // Side webbing follows the tapered vest around to the pack.
 for(let j=0;j<4;j++){
   const y=.217+j*.038,r=w*(.93+j*.018),d=.142+j*.0058
   add(loft([[y+.016,r-.007,d-.006,-.006,.67],[y+.013,r+.002,d,-.006],
     [y-.012,r,d-.001,-.006],[y-.016,r-.007,d-.007,-.006,.68]],18,.564),tape)
 }
 box(snap,0,.077,0,w*1.86,.071,.26,.024)
 box(iron,0,.079,-.132,.093,.061,.018,.005)
 box(tape,0,.079,-.145,.067,.032,.008)
 for(const s of sides)box(steel,s*.036,.079,-.145,.009,.041,.007)
 const col=heavy?edge:tape
 box(col,0,.353,-.157,w*1.414,.317,.058,.026)
 for(let j=0;j<4;j++){
   const y=.419-j*.033
   box(asphalt,0,y,-.187,w*1.317,.024,.009)
   for(let k=-3;k<=3;k++)box(webbing,k*.036,y,-.193,.004,.024,.004)
 }
 // Hand-sewn stripe and individual panel stencils, no insignia.
 box(night,0,.474,-.186,.163,.051,.012,.005)
 box(stripe(kind),-.053,.474,-.196,.042,.029,.007)
 for(let i=0;i<10;i++)box(i===8?stripe(kind):paper,-.016+i*.008,.474,-.194,i%3?.004:.006,i%4?.017:.011,.004)
 for(let i=-1;i<=1;i++)pouch(parts,i*.086,.26,-.19,.081,.142,i?null:kind)
 box(tape,.156,.337,-.157,.068,.096,.058,.012)
 box(black,.156,.337,-.188,.049,.063,.01,.004)
 box(snap,.156,.337,-.194,.042,.047,.004)
 for(let j=0;j<5;j++)box(night,.156,.357-j*.009,-.197,.031,.003,.003)
 if(heavy){
    for(const s of sides){
       box(edge,.172*s,.563,.01,.118,.076,.195,.022,0,0,-s*.274)
       box(iron,.218*s,.562,-.026,.044,.087,.115,.015,0,0,-s*.31)
    }
 }
}

export function marineBody(body,head,mat,kind){
 garment(head,kind+'-mask',mat,b=>mask(b,kind))
 garment(body,kind+'-harness',mat,b=>harness(b,kind))
}

export function marineSleeve({shoulder,elbow,side:s},mat,kind){
 const heavy=kind==='brute',w=heavy?.107:.087
 garment(shoulder,kind+'-upper'+s,mat,({add,box,tube})=>{
    const fabric=drape([[.093,0],[.088,w*.46,.046],[.064,w*.79,.073],[.036,w,.089],
     [-.036,w,.092,0,.961,.005],[-.098,w*.92,.087,-.003,.946,.005],
     [-.149,w*.914,.077,-.004,.871,.006],[-.169,w*.877,.076,-.002,.972,.005],
     [-.196,w*.932,.081,.004,.913,.006],[-.224,w*.866,.074,-.002,.834,.006],
     [-.272,w*.756,.067,0,.821,.005],[-.302,w*.717,.063,0,.893,.004],
     [-.328,w*.569,.052,.002,.879,.004],[-.361,0]],16,s*.9,[
        [-.129,.034*s,.009,.012,0],[-.168,.031*s,.009,.008,pi],
        [-.234,-.036*s,.011,.011,.097],[-.286,.033*s,.012,.011,pi]
     ])
    add(fabric,field(kind));welting(add,fabric,16,s>0?3:13,tape,-.255,.042,.005)
    const strap=y=>add(loft([[y+.02,w*.971,.088],[y+.016,w+.003,.094],[y-.015,w+.002,.091],[y-.019,w*.873,.086]],16),stripe(kind))
    strap(-.156)
    box(tape,s*(w-.008),-.052,0,.021,.128,.127,.011)
    box(night,s*(w+.004),-.046,-.002,.013,.085,.106,.006)
    box(stripe(kind),s*(w+.012),-.033,-.002,.004,.025,.081)
    for(let j=0;j<4;j++)box(welt,s*(w+.012),-.065,-.031+j*.019,.005,.011,.013)
    if(heavy){
       add(loft([[.108,0],[.102,.068,.081],[.081,.099,.109],[.036,.123,.129],[-.036,.124,.124],[-.076,.116,.114],[-.097,.098,.108],[-.102,.089,.088]],16,.781),plate(kind))
       box(iron,s*.117,.003,0,.02,.089,.112,.008)
       for(let j=-1;j<=1;j++)box(stripe(kind),s*.128,.002,j*.029,.006,.058,.016,0,.38)
       for(const z of [-.073,.073])tube(steel,s*.103,.04,z,.008,.014,0,half,.008,7)
    }
 })
 if(!heavy)garment(elbow,kind+'-lower'+s,mat,b=>glove(b,s,true))
}
export function marineLeg({thigh,shin,boot,side:s},mat,kind){
 const heavy=kind==='brute',fabric=field(kind)
 garment(thigh,kind+'-thigh'+s,mat,({add,box,tube})=>{
    const leg=drape([[.092,0],[.067,.057,.063],[.007,.102,.116],[-.056,.107,.12,0,.918,.003],
     [-.097,.103,.112,0,.959,.004],[-.153,.102,.105,-.004,.887,.005],[-.198,.098,.103,0,.913,.004],
     [-.247,.092,.097,-.003,.907,.005],[-.285,.089,.095,-.005,.921,.004],[-.343,.079,.087,0,.94,.009],
     [-.388,.077,.086,-.006,.821,.004],[-.425,.071,.073,0,.773,.004],[-.469,0]],16,s*.41,[
        [-.134,.034,.008,.012,.3],[-.277,-.044,.009,.009,pi],[-.317,.024,.008,.009,.23],
        [-.367,-.021,.014,.008,pi],[-.39,.022,.009,.009,.06]
    ])
    add(leg,fabric);welting(add,leg,16,s>0?5:11,tape,-.312,-.046,.005)
    add(loft([[-.142,.104,.116],[-.166,.106,.113],[-.181,.098,.107]],16),tape)
    box(asphalt,s*.092,-.184,.013,.054,.154,.149,.012)
    box(fabric,s*.107,-.168,.012,.039,.101,.153,.009)
    box(tape,s*.129,-.154,.017,.011,.04,.142,.004)
    for(const z of [-.022,.056])tube(steel,s*.135,-.161,z,.006,.005,0,half,.006,6)
 })
 garment(shin,kind+'-shin',mat,({add,box,tube})=>{
    add(loft([[.073,0],[.055,.056,.067],[.029,.071,.081],[-.026,.079,.086],[ -.078,.073,.084,.009,.873,.006],
      [-.116,.078,.083,.012,1,.005],[-.146,.075,.078,.011,.833,.007],[-.184,.073,.081,.011,.96,.005],
      [-.212,.067,.072,.008,.821,.006],[-.238,.076,.069,.01,1,.009],[-.262,.069,.076,.006,.799,.004],
      [-.279,.071,.074,.004,.94,.006],[-.309,.059,.066],[-.354,.044,.05],[-.369,0]],16),fabric)
    add(loft([[-.053,.082,.09,.007],[-.084,.08,.088,.01],[-.09,.075,.083,.009]],16),asphalt)
    add(loft([[.067,.033,.024,-.07],[.046,.067,.037,-.073],
       [-.016,.076,.038,-.074],[-.066,.063,.038,-.067],
       [-.091,.043,.026,-.063],[-.101,0,0,-.067]],14,.65),plate(kind))
    for(const s of sides){
      tube(steel,s*.052,.015,-.103,.006,.008,half,0,.006,7)
      box(rubber,s*.038,-.029,-.107,.028,.007,.006,0,0,s*.224)
    }
    add(loft([[-.265,.057,.058],[-.285,.073,.076],[-.321,.066,.068],[-.362,.062,.063],[-.404,.056,.059]],16,.883),sole)
    if(heavy){
       box(snap,0,-.173,-.063,.112,.154,.056,.018)
       box(paint,0,-.171,-.089,.086,.127,.022,.011)
       for(let i=0;i<3;i++)box(iron,0,-.147-.024*i,-.102,.062,.007,.006)
    }
 })
 garment(boot,kind+'-foot',mat,({add,box,bar,tube})=>{
    add(loft([[.114,0,0],[.128,.04,.045,.004,.53],[.121,.063,.065,.006],[.113,.065,.071,.004],
      [.092,.059,.073,.004,.77,.003],[.087,.063,.077,.004,1,.002],[.073,.062,.079,.004,.81,.003],
      [.061,.066,.083,.004,1,.003],
      [.018,.071,.089],[-.019,.073,.132,-.041],[-.042,.077,.156,-.065],[-.073,.079,.161,-.068],[-.096,.074,.158,-.066]],16,.678),sole)
    add(loft([[-.068,.08,.163,-.066],[-.079,.081,.165,-.066],[-.104,.078,.163,-.066],[-.108,0,0,-.069]],16,.616),rubber)
    for(const s of sides)for(let j=0;j<8;j++)box(black,s*.036,-.108,-.186+.034*j,.071,.02,.021,0,-s*.281)
    add(loft([[.003,.042,.036,-.144],[-.012,.061,.056,-.16],[-.036,.076,.063,-.167],[-.069,.078,.071,-.163]],16,.791),rubber)
    for(let k=0;k<5;k++){
       const y=.106-.024*k,z=-.065-.003*k-.002*k*k
       for(const side of sides)tube(iron,.039*side,y,z,.0066,.009,half,0,.0066,7)
       bar(asphalt,[-.039,y,z],[.039,y-.015,z-.008],.004,6)
       bar(tape,[.039,y,z],[-.039,y-.015,z-.008],.004,6)
    }
 })
}

export function marineLow({add,box,bar},kind){
 const base=field(kind),heavy=kind==='brute'
 add(loft([[1.894,.044,.057],[1.848,.113,.114],[1.748,.119,.136],[1.642,.091,.092],
    [1.582,.082,.091],[1.496,.228,.149],[1.32,.241,.148],[1.125,.18,.136],[.89,.193,.111],[.824,.126,.077]],9),base)
 box(night,0,1.726,-.118,.176,.077,.041)
 box(tape,0,1.283,-.148,.311,.324,.096)
 box(stripe(kind),0,1.363,-.199,.133,.039,.011)
 box(night,0,1.29,.148,.281,.36,.136)
 for(const s of sides){
    bar(base,[s*.242,1.426,0],[s*.339,1.123,-.114],.087,7,.106)
    bar(night,[s*.339,1.123,-.114],[s*.191,1.276,-.366],.061,7,.089)
    bar(base,[s*.102,.881,0],[s*.124,.444,-.068],.083,7,.117)
    bar(base,[s*.124,.444,-.068],[s*.165,.095,.055],.063,7,.079)
    box(rubber,s*.165,.078,-.013,.153,.156,.289)
    if(heavy)box(plate(kind),s*.252,1.45,0,.198,.218,.214)
 }
 if(!heavy)box(sole,.19,1.29,-.454,.098,.117,.83)
}
