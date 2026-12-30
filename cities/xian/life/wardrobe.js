import {BufferAttribute,Color,MathUtils} from 'three'
import {random,tau} from '../../../src/engine/sampling.js'
import {extraLayers,outerwear,coatShadow} from './outerwear.js'
import {head} from './head.js'
import {grasp,replacesHand} from './grasp.js'
import {camera,carry,satchel} from './bags.js'
import {walkMesh} from '../../../src/models/people/model.js'
import {railHand} from '../../../src/models/people/hands.js'

const {sin,cos,abs,sign,PI}=Math
const {smoothstep:S}=MathUtils
const colour=new Color()
const skin=[0xe6ad8b,0xe2af92,0xc98f70,0xeebc9f,0xe9b394,0xd39d81,0xdba285]
const hair=[0x201d1c,0x241f1d,0x191715,0x2e2421,0x31231f,0x18181b,0x342620,0x18171a]
const cotton=[0x202432,0xeeeae0,0xe5e4dc,0xedece8,0x384558,0x211f22,0x7d332e,0x1d2427,
  0x637772,0x344962,0xb8a58f,0xcf8878,0xd2d5d4,0xf4f3ef,0x767578,0x1b1b20,0x687470,0x19765e,
  0xb2353a,0xf5f0e6,0x272837,0xedd9c2,0x285862,0xc4cacf,0xebe6dc,0x554536]
const summer=[0,0,0,0,1,1,2,3,4,17,17,18]
const checked=[0x393c34,0x283547,0x654243,0x2a4444,0x48423f]
const sport=[0xb52b38,0x1f3b60,0x272930,0x216262,0x773f39,0x836778,0x989496]
const linen=[0xeff0eb,0xd9d5d2,0xc4d3e4,0xdee5ee,0xb9c5d1,0xaaa6b3]
const coats=[0x403d3b,0x7f8573,0x243245,0x1d1e21,0xad9880,0x596370,0x303137,0x494748]
const denim=[0x26242a,0x273647,0x19334f,0x617c95,0x33383e,0x8a7f73,0x202024,0xccc3b3]
const skirts=[...coats,0xb8a284,0xd6caba,0xe8dcc8,0xeae4d4]
const shoes=[0x23242a,0xe6e1db,0xebebe9,0x45342c,0x5a6267]
const straps=[0x241f1d,0x343334,0x293041,0x583c2e,0x96755e,0x363a3e,0x655956]
const accents=[0xae3341,0x355579,0xdfb455,0x3c7469,0xb97358,0x69372e]

// Measurements are metres relative to the shared walk rig. Drop is the
// extra length below the tucked hem. Ease is added at each trouser cuff.
const cuts={
  0:{shirts:linen,ease:.009,specs:.54},
  1:{fitted:true,drop:.077,ease:.028,specs:.31,print:true},
  2:{},
  3:{fitted:true,shirts:linen,ease:.014,specs:.31},
  4:{drop:.094,ease:.021,print:true},
  6:{drop:.096,ease:.02,specs:.26,print:true,satchel:true},
  7:{ease:.013,specs:.23},
  8:{fitted:true,ease:.012,specs:.15},
  11:{fitted:true,skirt:true},
  12:{drop:.091,ease:.012,specs:.44,print:true},
  16:{fitted:true,drop:.054,ease:.029,specs:.23,print:true,satchel:true},
  17:{shirts:coats,drop:.086,ease:.015,specs:.34,jacket:true},
  22:{fitted:true},
  23:{ease:.016,jacket:true,satchel:true}
}

export function figure(style,seed){
  const rand=random(seed)
  const fitted=!!cuts[style]?.fitted
  const rhythm=rand()*tau
  const height=(fitted?.899:.943)+.103*rand(),width=height*((fitted?.891:.902)+.229*rand())
  return {style,seed,fitted,rhythm,width,height}
}

export function courierColour(seed){
  return seed%3?0xffc92e:0x1497cb
}

// Walkers, runners and waiting passengers all use the same state
// layout. A corner or the first step should only change its values.
function foot(side){
  return {
    side,previous:undefined,duration:0,swing:0,reach:0,flying:0,lift:0,roll:0,lastLift:0,
    x:0,y:0,z:0,yaw:0,wx:0,wy:0,wz:0,hipX:0,hipZ:0,angle:0,
    grade:0,height:0,level:undefined,swingLift:0,
    dx:undefined,dz:0,da:0,stance:false,locked:false,plantedX:undefined,plantedY:0,plantedZ:0,
    delay:0,restX:0,restZ:0,restYaw:0,restLift:0,restRoll:0,heading:0,spin:0,rise:0
  }
}

// The walk rig uses swatches 0..7. Original Xi'an frames, skirt and
// print ink occupy 8..10. Rows 11..14 hold face, hair, props and winter layers.
// The final row adjusts the shirt, hem, sleeve and trouser width.
export const paletteSize=16*4

export function dress(actor,season=0){
  const {style,seed,role,personal}=actor
  const rand=random(seed^17938),pick=list=>list[Math.floor(list.length*rand())]
  const courier=role==='courier'&&!personal,trader=role==='vendor'
  const cut=cuts[style]??{}
  const body=figure(style,seed)
  const young=role==='student'||role==='runner'
  const age=rand()**1.63*(young?.31:1)
  const palette=new Float32Array(paletteSize)
  const plaid=(style===6||style===12||style===16)&&seed%7===0
  const polo=!plaid&&(style===4||style===6||style===16)&&seed%10<2
  const fabric=plaid?checked:polo?sport:cut.shirts??cotton
  const top=courier?courierColour(seed):trader?0xf4eee0:pick(fabric)
  const pants=courier?0x232428:cut.shirts?pick(coats):pick(denim)
  const locks=age>.84?pick([0x726e67,0x484641,0x97938e]):pick(hair)
  const trim=courier?top:trader?pick([0x244840,0x823021,0x502e24]):pick(accents)
  const ink=colour.set(top).g>.37?pick(coats):pick(linen)
  const colors=[0xffffff,pick(skin),locks,top,pants,pick(shoes),trader?0xfff4ea:courier?0x272529:pick(straps),trim,
    pick([0x242020,0x423328,0x18171b,0x544d41]),pick(skirts),ink]
  for(let i=0;i<colors.length;i++)colour.set(colors[i]).toArray(palette,4*i)
  palette[7]=2*rand()-1
  palette[11]=2*rand()-1
  palette[19]=+trader
  palette[23]=age
  palette[27]=courier?6:cut.jacket?5:cut.print?pick(summer):0
  if(plaid||polo)palette[27]=plaid?7:8
  palette[43]=courier||cut.satchel&&rand()<.41?1:0
  palette[35]=+(rand()<(cut.specs??0))
  if(style===2||style===4||style===22)palette[35]=+(seed%13<5)
  palette[46]=body.height/body.width
  palette[47]=+body.fitted
  const part=rand()
  palette[48]=part<.24?1:part<.432?2:0
  palette[49]=style===1||style===16?Math.floor(rand()*3):0
  palette[50]=rand()*2-1
  palette[51]=rand()*2-1
  palette[53]=cut.skirt&&rand()<.46?1:0
  palette[54]=rand()<.47?1:0
  if(!season&&style===11&&seed%5<3)colour.set(0xbf8658).toArray(palette,28)
  if(!season&&palette[27]===17&&palette[51]<-.317){
    colour.set(0x922e32).toArray(palette,12)
    colour.set(0xf1c46f).toArray(palette,40)
  }
  if(cut.skirt&&rand()<.57){
    palette.copyWithin(36,12,15)
    palette[27]=19
  }
  if(!season&&cut.print){
    // A straight, loose cut drops farther over both hips and elbows.
    const loose=rand()
    palette[60]=loose
    palette[61]=.053*loose-.021
    palette[62]=.038*loose-.013
  }
  if(!season&&style===17)palette[60]=.43
  if(!season&&cut.ease)palette[63]=.01*(2*rand()-1)
  const state={
    ...body,age,palette,step:{},feet:[foot(-1),foot(1)],
    season,child:false,hand:undefined,at:undefined,sample:undefined,detail:false,far:false,
    chat:0,photo:0,order:0,turn:0,gazeX:undefined,gazeY:undefined,
    speed:undefined,phase:undefined,stride:0,side:0,heading:undefined,
    trackX:undefined,trackZ:undefined,waistY:undefined,offset:0,
    stop:undefined,stopPulse:0,stopRun:0,stopAmplitude:0,turnFoot:undefined,transfer:0
  }
  extraLayers(state,actor,season)
  return state
}

function frames({set,rod,middle,surface}){
  set(1)
  const count=middle?8:14
  const curve=x=>sign(x)*abs(x)**.76
  for(const s of [-1,1]){
    const point=a=>[s*(.033+.024*curve(cos(a))),-.002+.017*curve(sin(a)),-.099+.006*cos(a)]
    // At street distance the 3 mm wire is thinner than a pixel.
    // Keep the elliptical contour and the three-dimensional temples.
    if(middle)surface(8,count,3,(u,t)=>{
      const a=tau*u*s
      const w=.0035*(.5-t)
      return [s*(.033+(.024+w)*curve(cos(a))),-.002+(.017+w)*curve(sin(a)),-.098+.006*cos(a)-.0035*sin(PI*t)]
    })
    else for(let i=0;i<count;i++)rod(8,point(i*tau/count),point((i+1)*tau/count),.0015,.0015,4)
    rod(8,point(0),[s*.069,.003,-.083],.0019)
    rod(8,[s*.069,.003,-.083],[s*.075,.002,.008],.0018)
    rod(8,[s*.011,.003,-.104],[0,.005,-.105],.0014)
  }
}

function pleats({set,surface,middle,loft}){
  set(0)
  const n=middle?24:64
  const ring=(u,t,inset)=>{
    const a=tau*u,fold=sin(12*a+.319*t)*.013*S(t,0,.71)
    const waist=1-S(t,.012,.349)
    // Carry enough fabric over the lifted kneecap, including the
    // troughs between pleats. Leave the side panel clear of the bag.
    const knee=S(t,.21,.642)*(1-.426*S(t,.796,1))
    const w=.159+.099*t+fold-.019*waist+.014*knee
    const d=.134+.075*t+fold-.018*waist+.035*knee
    return [(w-inset)*sin(a),.152-.739*t+.008*t*sin(5*a),(d-inset)*cos(a),.84+fold*14-.197*(1-t)**8]
  }
  surface(9,n,middle?7:14,(u,t)=>ring(u,t,0))
  surface([9,.387,0xffffff],n,4,(u,t)=>ring(u,1-.523*t,.015*t))
  loft(9,[[.163,.126,.103],[.156,.145,.119],[.126,.151,.124],[.122,.138,.111]],0,0,0,30)
}

function windbreaker({set,loft,middle,surface}){
  set(0)
  surface(3,middle?14:27,middle?5:9,(u,t)=>{
    const v=abs(2*t-1)
    const a=(u-.5)*(4.462+.522*v)
    const rim=S(t,.349,.521)
    const w=.069+.037*v+.008*sin(PI*v)-.008*(1-rim)
    const d=.068+.026*v-.009*(1-rim)
    const y=.568-.065*v-.011*S(-cos(a),.06,.837)
    return [w*sin(a),y,.002+d*cos(a),.477+.397*rim+.098*sin(PI*v)]
  },false)
  for(const side of [-1,1]){
    set(side<0?8:9)
    loft(3,[[-.081,.061,.067],[-.13,.068,.071],[-.191,.068,.068,0,0,.98,.003],
      [-.232,.064,.062],[-.268,.064,.058,0,0,.96,.004],[-.293,.055,.059,0,0,.82,.004],
      [-.322,.058,.056],[-.371,.052,.051,0,0,.93,.004],[-.421,.049,.048],[-.464,.053,.051,0,0,.94,.004],
      [-.487,.046,.048],[-.493,.037,.041],[-.527,.036,.039],[-.53,.021,.024]],0,0,0,middle?13:17)
  }
}

function collar({set,surface,middle,front}){
  set(0)
  surface(24,middle?12:22,middle?3:6,(u,t)=>{
    const a=(u-.5)*(5.26-.26*t),s=sin(a),c=cos(a)
    const edge=Math.max(0,-c)
    const y=.55-.038*t-.018*edge-.018*edge*t
    return [(.061+.026*t)*s,y,.004+(.065+.026*t)*c,.731+.234*sin(t*PI)]
  },false)
  for(const s of [-1,1]){
    surface(24,middle?3:6,middle?4:8,(u,t)=>{
      if(s<0)u=1-u
      const x=s*(.056+(.074*u-.036)*t)
      const y=.456+(.076-.017*u)*t
      const tip=S(y,.495,.535)
      const z=(front(x,y)-.012)*(1-tip)+(-.084+.038*u)*tip-.012*sin(PI*t)
      return [x,y,z,.812+.258*sin(u*PI)]
    },false)
  }
}

function accessories(b,style,cut,season){
  const {set,rod}=b
  const start=b.pos.length/3
  head(b,style,cut.fitted)
  grasp(b,style,cut.fitted)
  if(!b.middle&&style!==23&&style!==7&&style!==8){
    // The pole and free hand travel in the same outfit. Opening an
    // umbrella must not allocate a second portrait, wardrobe and skeleton.
    set(13)
    railHand(b,cut.fitted)
    b.ell(1,.017,-.016,.064,.021,.023,.019,11)
  }
  if(!season&&(style===4||style===6||style===12||style===16))collar(b)
  if(cut.specs)frames(b)
  if(cut.skirt)pleats(b)
  if(cut.satchel)satchel(b)
  if(cut.jacket)windbreaker(b)
  if(style===23){
    set(0)
    b.loft([0,.94,0x242427],[[.565,.079,.054],[.557,.113,.091],[.527,.151,.106],
      [.491,.139,.099],[.462,.131,.097],[.399,.109,.081],[.359,.072,.054],[.348,0]],0,0,.072,19)
    set(1)
    b.ell(7,0,.047,-.101,.094,.008,.061,14)
  }
  const shell=b.idx.length
  if(season)outerwear(b,style,cut.fitted,season)
  if(style===3||style===11||style===12)carry(b,style)
  if(style===12)camera(b,season,shell)
  return [start,b.pos.length/3]
}

export function garment(style,middle,season=0){
  if(!cuts[style])return walkMesh(style,middle).clone()
  const cut=season?{...cuts[style],skirt:false,jacket:false,drop:0}:cuts[style]
  let start,end
  const geometry=walkMesh(style,middle,style===23?'driver':false,{dress:b=>{[start,end]=accessories(b,style,cut,season)}})
  trimHidden(geometry,start,end,cut,middle,season,style)
  shapeClothing(geometry,style,start,cut,season)
  if(season||middle||replacesHand(style,1)||replacesHand(style,-1))packGarment(geometry)
  return geometry
}

// Drop the replaced head or underlayers before appending the shadow proxy.
function packGarment(geometry){
  const {attributes,index}=geometry
  const map=new Uint32Array(attributes.position.count)
  let count=0
  for(const i of index.array)map[i]=1
  for(let i=0;i<map.length;i++)if(map[i])map[i]=++count
  for(let i=0;i<index.count;i++)index.array[i]=map[index.array[i]]-1
  for(const [name,{array,itemSize}] of Object.entries(attributes)){
    let dst=0
    for(let i=0;i<map.length;){
      if(!map[i]){i++;continue}
      const first=i
      do i++
      while(map[i])
      array.copyWithin(dst,first*itemSize,i*itemSize)
      dst+=(i-first)*itemSize
    }
    geometry.setAttribute(name,new BufferAttribute(array.subarray(0,dst),itemSize))
  }
}

// Discard the stock medium face and any fabric permanently covered by
// the new cut, so the belt and trouser legs cannot pierce moving hems.
function trimHidden(geometry,start,end,cut,middle,season,style){
  const {position:p,swatch:c,jointID:j}=geometry.attributes
  const triangles=geometry.index.array
  // At a closed tip adjacent rings fan into coincident vertices. Keep
  // only the triangle with area. Only the middle mesh has no comb motion.
  const same=(a,b)=>abs(p.getX(a)-p.getX(b))<1e-7&&abs(p.getY(a)-p.getY(b))<1e-7&&abs(p.getZ(a)-p.getZ(b))<1e-7
  let keep=0
  for(let i=0;i<triangles.length;i+=3){
    const k=triangles[i],slot=c.getX(k),joint=j.getX(k)
    if(k>=end&&slot===1&&(joint===10||joint===11)&&replacesHand(style,joint===10?-1:1))continue
    if(k<start){
      if(joint===12&&(style===3||style===11||style===12))continue
      if(joint===10&&slot===0&&(style===1||style===4))continue
      if(season){
        if(joint===8||joint===9||joint===11&&slot!==1)continue
        if(joint===0&&slot!==1&&slot!==4){
          const equipment=style===1||style===4||style===7||style===8||style===12
          if(slot===3||!equipment||slot===0&&p.getY(k)<.06)continue
        }
        if(joint===1&&style===11&&(slot===6||slot===0)&&p.getY(k)>.007)continue
        if(joint===1&&style===8&&slot===7)continue
        if((joint===2||joint===3)&&(style===2||style===22||style===23))continue
      }
      if(style===12&&joint===0&&(slot===2||slot===0&&p.getZ(k)<-.11))continue
      if(middle&&joint===1&&(slot===1||slot===2||slot===7&&(style===2||style===22)))continue
      if(middle&&(joint===10||joint===11)&&slot===1)continue
      if(cut.jacket&&(joint===8||joint===9)&&slot===1&&
        Math.max(p.getY(k),p.getY(triangles[i+1]),p.getY(triangles[i+2]))>-.475)continue
      if(cut.jacket&&joint===11&&slot!==1)continue
      if(joint===0){
        if((cut.drop||cut.skirt)&&slot===0&&p.getY(k)<.06)continue
        if(cut.skirt&&slot===4)continue
      }
      if(cut.skirt&&(joint===2||joint===3)&&p.getY(k)>-.32)continue
    }
    const a=triangles[i+1],b=triangles[i+2]
    if(middle&&(same(k,a)||same(a,b)||same(b,k)))continue
    triangles[keep++]=k
    triangles[keep++]=a
    triangles[keep++]=b
  }
  if(keep<triangles.length)geometry.setIndex(new BufferAttribute(triangles.slice(0,keep),1))
}

function shapeClothing(geometry,style,start,cut,season){
  const {position:p,swatch:c,jointID:j,color,comb,link}=geometry.attributes
  for(let i=0;i<p.count;i++){
    const joint=j.getX(i),slot=c.getX(i)
    let x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    let gain=1
    if((style===0||style===3)&&joint===0&&(slot===7||slot===0&&y>.208&&y<.33)){
      c.setX(i,slot===7?16:17)
    }else if(style===23&&joint===1&&slot===0&&y>.03&&color.getX(i)>.282){
      c.setX(i,7)
    }else if(style===11&&i<start&&joint===1&&y>.007&&(slot===6||slot===0)){
      c.setX(i,15)
      if(slot===6)gain=.217
    }else if(joint===1&&slot===0&&(style===2||style===4||style===22)){
      // On the close mesh white ink is shared by the corneas and
      // lenses. Leave eyelids and cap stitching when hiding the frames.
      if(!comb||comb.getX(i)<-4||comb.getX(i)===0&&y<.025)c.setX(i,26)
    }else if(joint===1&&slot===2&&comb){
      const flow=comb.getY(i)
      if(flow>=3&&flow<5)c.setX(i,14)
      else if((style===0||style===4||style===6||style===7||style===12||style===17)&&z>.001){
        const nape=S(-y,.014,.056)*S(z,.009,.063)
        y-=.017*nape
        z-=.005*nape
        x*=1-.018*nape
        gain-=.126*nape
      }else if(style===2||style===22){
        const cap=1-.087*S(y,.022,.061)
        x*=cap
        z*=cap
      }
    }else if(joint===0&&slot===3&&i<start){
      const a=Math.atan2(x,z)
      const drape=(1-S(y,.048,.285))*(cut.drop??0)
      const fall=1-S(y,.239,.496)
      const gather=fall*(.0026*sin(6*a+y*11)+.0017*cos(11*a-y*8))
      const waist=cut.drop?1-S(y,.066,.148):0
      const slack=(1-S(y,.33,.472))*(cut.drop?.013:.002)
      const tuck=cut.skirt?-.011*(1-S(y,.083,.219)):0
      x+=(drape*.141+slack+gather+tuck+.006*waist)*sin(a)
      z+=(drape*.228+slack*.69+gather+tuck+.009*waist)*cos(a)
      if(cut.drop&&y<.058)y=.058+(.058-y)*.438
      y-=drape*(1.357+.067*cos(3*a)+.058*cos(a))
      gain-=.042*waist
      gain+=gather*6-.125*S(abs(x),.12,.17)
    }else if((joint===8||joint===9)&&slot===3&&i<start){
      const stretch=S(-y,.026,.149),easy=cut.jacket?-.051:cut.drop?.084:0
      x*=1+stretch*easy
      z*=1+stretch*easy
      y-=stretch*(cut.drop??0)*.493
      x*=1-.046*S(y,-.125,-.016)
      const dx=(cut.fitted?.159:.179)+(joint===9?x:-x)
      y-=(.005+.018*S(dx,.122,.225))*S(y,-.103,-.008)
    }else if(joint===0&&slot===4&&cut.drop){
      x*=.919
      z*=.91
      y*=.886
    }else if((joint===2||joint===3)&&slot===4&&cut.skirt){
      c.setX(i,1)
      x*=.759
      z*=.762
    }else if((joint===2||joint===3)&&(slot===4||style===23)){
      if(!season&&style===23){
        c.setX(i,4)
        if(slot===1){x*=1.152;z*=1.153}
        if(slot===5){x*=1.359;z*=1.308}
      }
      const a=Math.atan2(x,z)
      const ease=(cut.ease??0)*S(-y,.058,.57)*(1-S(-y,.816,.854))
      if(cut.drop){
        const under=1-S(-y,.037,.141)
        x*=1-.169*under
        z*=1-.133*under
      }
      const knee=S(-y,.282,.372)*(1-S(-y,.507,.591))
      const cuff=S(-y,.681,.745)*(1-S(-y,.805,.827))
      const crease=.0027*knee*sin(73*y+3*a)+.0032*cuff*sin(94*y-2*a)
      x+=(ease+crease)*sin(a)
      z+=(ease+crease)*cos(a)
      gain+=31*crease-.147*S(-y,.694,.826)
    }else if((joint===8||joint===9)&&slot===1&&y<-.51){
      const wrist=S(-y,.509,.544)
      if(joint===8&&(style===1||style===4))x-=.006*wrist
      x*=1-.243*wrist
      z*=1-.191*wrist
    }else if(joint===12&&slot===1&&(style===1||style===4)&&y>-.262){
      const edge=S(y,-.262,-.231)
      j.setY(i,10)
      link.setXYZW(i,0,0,0,edge)
      x*=1+.097*edge
      z*=1+.079*edge
      y+=.009*edge
    }else if(!comb&&joint===11&&slot===2){
      x*=1.19
      z*=1.13
    }else if(!comb&&joint===0&&slot===1){
      const shade=S(y,.54,.619)
      x*=.967
      z-=.005*shade
      gain=.86-.236*shade-.129*S(-z,.008,.049)
    }else if(joint===1&&slot===1){
      gain=1-.23*S(-y,.085,.164)
    }else if(joint===0&&(style===7||style===8)&&z<-.09&&(slot===0||slot===7)){
      z-=.013
    }
    if(!season&&joint===0&&slot===6&&(style===1||style===4)&&z<.08){
      const strap=S(.351-y,.054,.169)
      x*=1+.146*strap
      z-=.018*strap
    }
    if(season&&joint===0){
      if(slot===10||i<start&&(style===1||style===4)&&(slot===6||slot===0||slot===7)){
        x*=slot===10?1.163:1.133
        z+=.035*Math.tanh(17*z)
        y+=.014*S(y,.39,.517)
      }else if((style===7||style===8)&&(slot===0||slot===7)){
        z+=.035*Math.tanh(22*z)
        x*=1.099
      }
    }
    p.setXYZ(i,x,y,z)
    if(gain!==1)color.setXYZ(i,color.getX(i)*gain,color.getY(i)*gain,color.getZ(i)*gain)
  }
  // Wrist normals are shared across the two bind spaces of the stock arm.
  const original=geometry.attributes.normal.array.slice()
  geometry.computeVertexNormals()
  const normal=geometry.attributes.normal
  for(let i=0;i<p.count;i++){
    const joint=j.getX(i)
    if((joint===8||joint===9)&&p.getY(i)<-.452||joint===10||joint===11)
      normal.setXYZ(i,original[3*i],original[3*i+1],original[3*i+2])
  }
}

// The street shadow map resolves about 44 mm. Reuse the low walk rig,
// including its foot and elbow joints, with the items that change the
// silhouette at this scale. The skirt still responds to both legs.
export function silhouette(style,season=0){
  return walkMesh(5,true,false,{dress(b){
    const {set,ell,box,loft}=b
    set(0)
    if(style===1||style===4)box(6,0,.242,.164,.245,.371,.18)
    if(cuts[style]?.satchel)box(10,-.061,.194,.168,.209,.236,.126)
    if(season)coatShadow(b,style,season)
    else if(style===11)loft(9,[[.15,.155,.132],[0,.185,.146],[-.35,.221,.18],[-.586,.25,.207]],0,0,0,18)
    set(1)
    if(!season&&style===11)ell(15,0,.034,0,.181,.017,.189,18)
    if(style===3)ell(2,0,-.031,.069,.087,.131,.074,15)
    else if(cuts[style]?.fitted)ell(14,.005,-.083,.137,.03,.113,.034,10)
    if(style===3||style===11||style===12){
      set(12)
      box(0,0,-.242,0,.116,.244,.23)
    }
  }})
}
