import {Color,MathUtils} from 'three'
import {fabricDepth} from '../../../src/models/people/tailoring.js'
import {random,tau} from '../../../src/engine/sampling.js'

const {sin,cos,abs,max,sign}=Math
const {smoothstep:S}=MathUtils
const colour=new Color()

// The city clock selects a month. A shower should not require another
// copy of the geometry for every outfit.
export function layersFor(month){
  if(month===12||month===1||month===2)return 2
  if(month===3||month===4||month===10||month===11)return 1
  return 0
}

const cloth=[0x242633,0x343644,0x262436,0x24242c,0x252e44,0x514854,0x44504c,0x545464,
  0xd8d2c9,0x99857a,0x334364,0x524d48,0x3d383a,0x766e69,0x252a38,0x423749]
const wool=[0x5f534d,0x30333b,0x6e655d,0xb09a88,0x1f293d,0x3c4148,0x424349,0x655960]
const work=[0x353441,0x273344,0x303942,0x463849,0x49333b,0x333539]
const jacket=[0x314555,0xc5b6a9,0x214452,0x712f36,0xe7dbc8,0x415880,0x8a4c43,0x8f9990,0x384442,0x696759]
const fitted=[0x927c72,0xd2c1ba,0x504057,0x343344,0x3f3e45,0x774349,0x976755,0xe5dacf]
const snow=[0xd9a1a8,0xe8c9bf,0x58759b,0x983937,0x598e92,0xcd8158]
const knit=[0x524750,0xb6a492,0xc3c5c8,0x313c56,0x8a3542,0xb3926a,0x637880,0x403e48,0x2d343b]
const slacks=[0x25252f,0x292d38,0x30333b,0x4b4f5e,0x27262b,0x4a5972,0x212632,0x343f51]

// Match the items carried by each walk rig. The length below the waist
// is in metres. A courier rests on a saddle and needs a short back.
const patterns={
  0:{length:.222,lapel:true,scarf:true},
  1:{length:.097,quilt:true,hood:true},
  2:{length:.051,sport:true},
  3:{length:.266,lapel:true,scarf:true},
  4:{length:.104,hood:true,quilt:true},
  6:{length:.151,pockets:true,cap:true},
  7:{length:.048,apron:true},
  8:{length:.057,apron:true},
  11:{length:.322,quilt:true,diamond:true,cap:true,scarf:true},
  12:{length:.119,pockets:true,quilt:true,cap:true},
  16:{length:.178,quilt:true,hood:true,scarf:true},
  17:{length:.078,pockets:true,cap:true,scarf:true},
  22:{length:.066,sport:true},
  23:{length:.025,hood:true,rider:true}
}

// One row after the summer controls carries cap, scarf, hem length and
// proportions. Only the higher seed in a pair may be school age.
// Preserve the same build and face as the month changes.
export function extraLayers(state,actor,season){
  const {style,seed,age,palette:p}=state
  const {partner,role,personal}=actor
  const child=partner!=null&&seed>partner&&age<.193&&
    (role==='visitor'||role==='shopper'||role==='student')&&!actor.grip
  state.season=season
  state.child=child
  if(child){
    const size=.735+.111*(seed%29)/28
    state.width*=size
    state.height*=size
    p[59]=1
  }
  const cut=patterns[style]
  if(!season||!cut)return
  const rng=random(seed^718039),pick=swatches=>swatches[Math.floor(rng()*swatches.length)]
  const dye=(slot,c)=>colour.set(c).toArray(p,slot*4)
  const winter=season===2,courier=cut.rider&&!personal
  const suit=child?snow:cut.apron?work:cut.lapel?wool:
    !winter||cut.sport?jacket:state.fitted?fitted:cloth
  if(!courier)dye(3,pick(suit))
  dye(4,pick(slacks))
  if(!cut.apron&&!courier)dye(7,pick(knit))
  dye(10,rng()<.38?0x4c4f54:0x313139)
  // Keep the helmet and high visibility panels of the delivery rider.
  p[27]=courier?16:cut.diamond?13:cut.quilt?9:cut.lapel?10:cut.pockets?11:12
  // The straw hat is absent in cold weather. Reuse that switch for
  // insulated gloves, including on the separate handle-grip bones.
  p[53]=+(winter&&!cut.apron&&(cut.rider||child||seed%5===1))
  const print=winter&&!child&&age<.82&&(style===1||style===4||style===6)&&seed%6===0
  if(cut.apron)p[27]=15
  if(print){
    p[27]=14
    dye(3,0x5b6374)
  }
  // Use the summer tie switch and skirt colour for a folded face mask.
  p[54]=+(winter&&(cut.apron?seed%3!==0:(style===1||style===4||style===6)&&seed%10===0))
  if(p[54])dye(9,cut.apron?0x353641:0xa1cddd)
  p[56]=+(!!cut.cap&&winter&&(child||rng()<.32+age*.5))
  p[57]=+(!!cut.scarf&&winter&&(child||rng()<.57+.32*age))
  p[58]=hem(cut,season)
  if(p[56])p[48]=0
}

// A centimetre of filling changes both the shoulder seam and armhole.
// Keep the pockets on the same mesh as the body under the moving hem.
const hem=(cut,season)=>cut.length*(season===2?1:.61)
const shell=18,scarf=19,hat=20,lining=21,metal=[22,1,0x908980]
const curve=v=>sign(v)*abs(v)**.853

function body(b,cut,fitted,winter,length){
  const {surface,middle}=b
  const quilt=winter&&cut.quilt&&!cut.diamond
  const pad=winter?.014:.005
  const slim=fitted?.912:1
  const count=middle?12:28
  // Seams compress a row of down. The fill swells between seams and
  // gathers in diagonal folds towards the arms and the pocket openings.
  const rows=[[.542,.059,.064,0],[.534,.112,.09,0],[.513,.162*slim,.106,0],[.481,.188*slim+pad,.119+pad,0]]
  const steps=quilt?Math.round((.481+length)/.104)*(middle?1:4):middle?6:16
  for(let j=1;j<=steps;j++){
    const y=.481-(.47+length)*j/steps
    const waist=S(.39-y,0,.217)*S(y,-.013,.203)
    const hip=S(-y,-.176,.054)
    const skirt=S(-y,-.006,.336)
    const breast=S(y,.25,.372)*(1-S(y,.397,.489))
    const w=(.19-.015*waist)*slim+pad+.013*hip+.019*skirt
    const d=.121+pad-.006*waist+.016*hip+.027*skirt+(fitted?.015:.01)*breast
    const fill=quilt?(middle?.008:.014*sin(j*Math.PI/4)**2):0
    rows.push([y,w+fill,d+fill,quilt&&!middle&&j%4===0?.76:1])
  }
  const [,w,d]=rows.at(-1)
  rows.push([-length,w-.003,d-.003,.77],[-length+.005,w-.021,d-.019,.36])
  if(!middle)rows.push([-length+.082,w-.031,d-.034,.325])
  surface(shell,count,rows.length,(u,t,i,j)=>{
    const [h,width,depth,shade]=rows[j],a=tau*u,s=sin(a),c=cos(a)
    const ripple=sin(5*a+3*h)*.0026+sin(10*a+7*h)*.0021
    const pull=sin(3*a-34*h)*sin(4*a+39*h)*.006
    const fold=(ripple+pull)*S(t,.081,.247)*S(abs(s),0,.312)
    const y=h+(.0051*sin(4*a+7*h)+.008*cos(3*a-2*h))*S(t,.114,.483)
    const gather=quilt?.982:1-.124*S(abs(s),.679,.925)
    return [(width+fold)*curve(s),y,(depth+fold)*curve(c)-.008*S(y,.26,.4),
      (shade||.872)*gather+fold*19-.103*S(h,.449,.542)]
  })
}

function sleeves(b,cut,fitted,winter){
  const {set,middle,surface}=b
  const quilt=winter&&cut.quilt&&!cut.diamond
  const pad=winter?.011:.003
  // Follow the bind pose down to each wrist. The closer ring spacing
  // through the elbow allows a nearly closed bend while checking a phone.
  const rows=[[.068,.015,.018,-.074],[.055,.047,.048,-.047],[.034,.069,.077,-.028],
    [.012,.076,.082,-.011],[-.028,.076,.08,0]]
  const steps=middle?7:quilt?24:19
  for(let i=1;i<=steps;i++){
    const y=-.028-.457*i/steps
    const ease=S(-y,.041,.496)
    const extra=quilt?(middle?.004:.009*sin(i*Math.PI/4)**2):0
    const radius=.065+pad-.026*ease+.004*S(-y,.4,.47)+extra
    rows.push([y,radius,radius+.006-.004*ease,0,quilt&&!middle&&i%4===0?.73:1])
  }
  rows.push([-.497,.039,.042,0,.718],[-.507,.04,.044,0,.884],
    [-.535,.039,.041,0,.792],[-.539,.018,.021,0,.331])
  for(const side of [-1,1]){
    set(side<0?8:9)
    surface(shell,middle?7:16,rows.length,(u,t,i,j)=>{
      const [h,w,d,shift,shade=1]=rows[j]
      const a=u*tau,s=sin(a),c=cos(a)
      const elbow=1-S(abs(h+.291),.012,.092)
      const tuck=(.003+.004*elbow)*sin(a*3+h*51)*cos(2*a-h*66)*S(t,0,.298)*S(h,-.502,-.475)
      const f=fitted?.91:1
      return [(f*w+tuck)*s+shift*side,h+1.31*tuck+(quilt?.005:.002)*sin(a)*S(t,0,.36),
        (f*d+tuck)*c+.005*elbow,shade+21*tuck-.17*S(-s*side,.58,.9),undefined,1.75,side]
    })
  }
}

function trousers({set,loft}){
  for(const leg of [2,3]){
    set(leg)
    loft(4,[[.039,.063,.067],[-.032,.091,.099],[-.157,.089,.094,0,0,.93,.003],
      [-.245,.083,.088,0,-.003,1,.003],[-.328,.072,.079,0,-.006,.91,.003],
      [-.382,.069,.076,0,-.004,.98,.003],[-.417,.071,.074,0,0,.89,.004],[-.462,.066,.071,0,.006,.81,.004],
      [-.536,.067,.074,0,.01,.96,.003],[-.591,.066,.072,0,.012,.97,.004],
      [-.686,.057,.062,0,.006,.96,.003],[-.759,.053,.057,0,.002,.88,.005],
      [-.791,.054,.058,0,0,1,.003],[-.808,.041,.045],[-.845,.042,.045],[-.849,0]],0,0,0,13)
  }
}

function tailoring(b,start,cut,length,style){
  const {middle,surface,ell,box}=b
  const depth=fabricDepth(b,start)
  const patch=(slot,x0,y0,x1,y1,w,h,d,bias=0)=>{
    surface(slot,middle?2:4,middle?3:h,(u,t)=>{
      const x=x0+(x1-x0)*t+(u-.5)*w
      const y=y0+(y1-y0)*t+bias*(u-.5)
      return [x,y,depth(x,y)-d-.0029*sin(u*Math.PI),.693+.34*sin(u*Math.PI)]
    },false)
  }
  if(!cut.apron&&!middle){
    const base=.021-length
    const end=cut.lapel?.354:.503
    patch([shell,.66,0xffffff],0,base,0,end,.026,31,.004)
    if(!cut.lapel){
      patch(lining,0,base,0,end,.009,31,.007)
      box(metal,0,.462,depth(0,.462)-.012,.01,.024,.009,.24)
      box([22,.96,0x413943],.003,.441,depth(0,.441)-.014,.008,.022,.006,.24)
    }else{
      for(let i=0;i<4;i++){
        const y=.303-i*.106
        ell(lining,.011,y,depth(.011,y)-.009,.009,.009,.004,8)
      }
    }
  }
  if(cut.apron||cut.rider)return
  if(style===12&&!middle){
    // The body and lens are part of the shared camera. The outer coat
    // moves both 32 mm forward, including the lens cap and shutter.
    box(metal,-.053,.281,-.182,.021,.008,.019)
    box([22,1,0xb8b8b3],.054,.259,-.211,.028,.009,.004)
    box([22,1,0x80827f],-.056,.225,-.211,.024,.004,.004)
    ell([22,1,0x15222e],0,.233,-.259,.027,.027,.003,15)
    ell([22,1,0x668098],.007,.24,-.262,.007,.004,.001,8)
  }
  for(const side of [-1,1]){
    if(style===12){
      // Keep the webbing in contact with the padded jacket all the way
      // from the camera mount to the raised collar.
      surface(lining,2,middle?6:23,(u,t)=>{
        const x=side*(.061+.047*sin(Math.PI*t)+.012*t)+.016*(u-.5)
        const y=.257+.257*t
        return [x,y,depth(x,y)-.026-.005*sin(Math.PI*t),.823+.27*sin(Math.PI*u)]
      },false)
      if(!middle){
        const x=.073*side
        b.rod(lining,[x,.513,depth(x,.513)-.026],[.08*side,.549,-.051],.009,.007,6)
      }
    }
    if(cut.lapel){
      // Two broad overlapping folds, with the gorge cut into the top.
      surface([shell,1.19,0xffffff],middle?3:7,middle?6:13,(u,t)=>{
        const notch=1-S(abs(t-.833),0,.079)
        const w=.092*S(t,0,.619)-.04*notch-.049*S(t,.887,1)
        const x=side*(.002+.072*t)+w*(u-.5)
        const y=.304+.205*t+.008*u*side
        return [x,y,depth(x,y)-.013-.009*side*(u-.5),.781+.246*sin(u*Math.PI)]
      },false)
    }
    if(middle)continue
    if(cut.pockets){
      patch(shell,.092*side,.265,.092*side,.381,.096,8,.009)
      patch([shell,1.16,0xffffff],.092*side,.358,.092*side,.388,.101,4,.014)
      ell(lining,.093*side,.367,depth(.093*side,.367)-.021,.005,.005,.003,7)
    }
    const y=.069-.48*length
    patch([shell,.471,0xffffff],.134*side,y,.081*side,y+.121,.029,11,.005,.009*side)
    patch([shell,1.07,0xffffff],.13*side,y+.004,.077*side,y+.125,.023,11,.008,.009*side)
  }
}

function collar(b,cut,winter){
  const {loft,middle,surface}=b
  const up=winter?.019:0
  loft(shell,[[.547+up,.057,.066],[.555+up,.078,.082],[.551+up,.094,.096],
    [.514,.115,.106],[.492,.128,.113],[.481,.105,.09]],0,0,.002,22)
  if(cut.hood&&!cut.rider){
    loft([shell,.831,0xffffff],[[.56,.09,.057],[.574,.136,.079],[.556,.157,.108],
      [.514,.184,.12],[.476,.16,.119],[.401,.135,.102],[.354,.099,.087],[.344,0]],0,0,.081,21)
  }
  if(!cut.scarf||!winter)return
  // Each wrap dips across the sternum before winding behind the neck.
  for(const side of [-1,1]){
    surface(scarf,middle?14:28,middle?6:11,(u,t)=>{
      const a=tau*u,s=sin(a),c=cos(a),z=sin(t*Math.PI)
      const rim=S(t,0,.257)
      const w=.046+.075*rim+.013*z+.015*t+.003*sin(3*a+9*t)
      const y=.592+.013*sin(Math.PI*rim)-.089*t+.017*side*s+.026*max(0,c)-.069*max(0,-c)*t
      return [s*w,y,c*(w+.008)-.009,.621+.271*rim+.118*z-.16*t*t]
    })
  }
  if(middle){
    loft(scarf,[[.504,.037,.022],[.414,.046,.018],[.239,.049,.018]],.044,0,-.182,10)
  }else{
    loft(scarf,[[.524,0],[.507,.039,.02],[.468,.047,.019],[.419,.046,.02,.006,-.013],
      [.339,.043,.019,.013,-.017],[.247,.051,.015,.007,-.014],
      [.232,.048,.02,.006,-.014,.71],[.231,.041,.01,.004,-.014,.46]],.034,0,-.165,19,.634)
    for(let i=0;i<11;i++){
      const x=.002+.0074*i
      b.rod(scarf,[x,.24,-.18],[x+.002*sin(i),.202+.007*sin(5*i),-.181+.006*sin(2*i)],.003,.002,5)
    }
  }
}

function cap({set,loft,ell},cut){
  set(1)
  if(cut.pockets&&!cut.quilt){
    loft(hat,[[.154,0],[.14,.059,.071],[.114,.092,.121],[.065,.105,.13],
      [.052,.103,.124],[.037,.096,.112],[.024,.091,.11],[.021,.076,.103]],0,0,.003,23)
    ell([hat,.817,0xffffff],0,.046,-.092,.093,.012,.077,16)
  }else{
    loft(hat,[[.176,0],[.171,.047,.063],[.15,.072,.091],[.111,.091,.11],
      [.067,.099,.121],[.024,.098,.119],[.017,.093,.116],[.018,.078,.104]],0,0,.006,23)
    loft([hat,.916,0xffffff],[[.069,.091,.112],[.073,.104,.129],[.067,.107,.132],
      [.014,.104,.127],[.011,.1,.125],[.012,.081,.107]],0,0,.005,24)
  }
}

// A reusable mask follows the bridge of the nose, the cheeks and
// the point of the chin. Use the head joint for the elastic loops too.
function faceCover({set,surface,middle,rod}){
  set(1)
  const steps=middle?4:13
  surface(23,middle?8:18,steps,(u,t)=>{
    const a=(u-.5)*2.824,s=sin(a),c=cos(a)
    const w=.071+.009*S(t,0,.36)
    const d=.096+.029*S(t,0,.49)-.009*S(t,.833,1)
    const pleat=middle?0:.0023*cos(6*Math.PI*t)
    const y=-.126+.114*t+s*s*(.064-.081*t)
    return [s*w,y,-(d+pleat)*c**.629-.005,.839+pleat*61+.072*c]
  },false)
  if(middle)return
  for(const side of [-1,1]){
    const ear=[side*.083,.003,.008],under=[side*.079,-.031,.016]
    const elastic=[23,1.59,0xffffff]
    rod(elastic,[side*.079,-.028,-.042],ear,.0017,.0018,5)
    rod(elastic,ear,under,.0018,.0018,5)
    rod(elastic,under,[side*.07,-.062,-.035],.0018,.0017,5)
  }
}

export function outerwear(b,style,fitted,season){
  const cut=patterns[style]
  const winter=season===2,length=hem(cut,season)
  b.set(0)
  const start=b.idx.length
  body(b,cut,fitted,winter,length)
  tailoring(b,start,cut,length,style)
  collar(b,cut,winter)
  sleeves(b,cut,fitted,winter)
  if(cut.sport||cut.rider)trousers(b)
  if(style===8){
    b.set(1)
    b.surface(7,b.middle?14:29,b.middle?3:6,(u,t)=>{
      const a=tau*u,s=sin(a),c=cos(a),ridge=.003*sin(t*Math.PI)
      const y=.076-.032*t-.033*max(c,0)+.004*sin(2*a)
      return [(.091+ridge)*s,y,(.109+.014*max(c,0)+ridge)*c+.004,.773+ridge*72]
    })
    b.ell(7,.058,.024,.107,.028,.021,.031,9)
  }
  if(cut.cap&&winter)cap(b,cut)
  if(winter&&(cut.apron||style===1||style===4||style===6))faceCover(b)
}

export function coatShadow({set,loft},style,season){
  const cut=patterns[style]
  if(!cut)return
  set(0)
  loft(shell,[[.557,.103,.092],[.477,.218,.147],[.071,.206,.148],[-hem(cut,season),.228,.161]],0,0,0,13)
  if(cut.cap&&season===2){
    set(1)
    loft(hat,[[.174,0],[.132,.084,.109],[.028,.103,.124]],0,0,0,11)
  }
}
