import {BufferAttribute,Color,MathUtils,Vector3} from 'three'
import {random,tau} from '../../../src/engine/sampling.js'
import {extraLayers,outerwear,coatShadow} from './outerwear.js'
import {walkMesh} from '../../../src/models/people/model.js'
import {railHand} from '../../../src/models/people/hands.js'
import {fabricDepth} from '../../../src/models/people/tailoring.js'

const {sin,cos,abs,sign,PI}=Math
const {smoothstep:S}=MathUtils
const colour=new Color()
const skin=[0xe6ad8b,0xe2af92,0xc98f70,0xeebc9f,0xe9b394,0xd39d81,0xdba285]
const hair=[0x201d1c,0x241f1d,0x191715,0x2e2421,0x31231f,0x18181b,0x342620,0x18171a]
const cotton=[0x202432,0xeeeae0,0xe5e4dc,0xedece8,0x384558,0x211f22,0x7d332e,0x1d2427,
  0x637772,0x344962,0xb8a58f,0xcf9d91,0xd2d5d4,0xf4f3ef,0x767578,0x44394b,0x687470,0x9a6a46,
  0xa93234,0x98502a,0x272837,0xedd9c2,0x285862,0x542d41,0xc89a4c,0x614738]
const checked=[0x393c34,0x283547,0x654243,0x2a4444,0x48423f]
const sport=[0xc0232d,0x1f3b60,0x9d222e,0x216262,0xa95230]
const linen=[0xeff0eb,0xd9d5d2,0xc4d3e4,0xdee5ee,0xb9c5d1,0xaaa6b3]
const coats=[0x403d3b,0x7f8573,0x243245,0x1d1e21,0xad9880,0x596370,0x303137,0x494748]
const denim=[0x26242a,0x273647,0x19334f,0x617c95,0x33383e,0x8a7f73,0x202024,0xccc3b3]
const skirts=[...coats,0xb8a284,0xd6caba]
const shoes=[0x23242a,0xe6e1db,0xebebe9,0x45342c,0x5a6267]
const straps=[0x241f1d,0x343334,0x293041,0x583c2e,0xa29077,0x363a3e,0xdbd1bf]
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

// The walk rig uses swatches 0..7. Original Xi'an frames, skirt and
// print ink occupy 8..10. Rows 11..14 hold face, hair, props and winter layers.
export const paletteSize=15*4

export function dress(actor,season=0){
  const {style,seed,role,personal}=actor
  const rand=random(seed^17938),pick=list=>list[Math.floor(list.length*rand())]
  const courier=role==='courier'&&!personal,trader=role==='vendor'
  const cut=cuts[style]??{}
  const body=figure(style,seed)
  const young=role==='student'||role==='runner'
  const age=rand()**1.63*(young?.31:1)
  const palette=new Float32Array(paletteSize)
  const plaid=(style===6||style===12||style===16)&&seed%7<2
  const polo=!plaid&&(style===4||style===6||style===16)&&seed%5<2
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
  palette[27]=courier?6:cut.jacket?5:cut.print?Math.max(0,Math.floor(rand()*9)-4):0
  if(plaid||polo)palette[27]=plaid?7:8
  palette[43]=courier||cut.satchel&&rand()<.41?1:0
  palette[35]=+(rand()<(cut.specs??0))
  palette[46]=body.height/body.width
  palette[47]=+body.fitted
  palette[48]=rand()<.36?1:0
  palette[49]=style===1||style===16?Math.floor(rand()*3):0
  palette[50]=rand()*2-1
  palette[51]=rand()*2-1
  palette[53]=cut.skirt&&rand()<.46?1:0
  palette[54]=rand()<.47?1:0
  const state={...body,age,palette,step:{},feet:[{side:-1},{side:1}]}
  extraLayers(state,actor,season)
  return state
}

function frames({set,rod,middle}){
  set(1)
  const count=middle?8:14
  const curve=x=>sign(x)*abs(x)**.76
  for(const s of [-1,1]){
    const point=a=>[s*(.033+.024*curve(cos(a))),-.002+.017*curve(sin(a)),-.099+.006*cos(a)]
    for(let i=0;i<count;i++)rod(8,point(i*tau/count),point((i+1)*tau/count),.0015,.0015,4)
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
    const w=.159+.099*t+fold,d=.134+.075*t+fold
    return [(w-inset)*sin(a),.152-.739*t+.008*t*sin(5*a),(d-inset)*cos(a),.84+fold*14-.197*(1-t)**8]
  }
  surface(9,n,middle?7:14,(u,t)=>ring(u,t,0))
  surface([9,.387,0xffffff],n,4,(u,t)=>ring(u,1-.523*t,.015*t))
  loft(9,[[.163,.145,.113],[.151,.165,.141],[.119,.176,.147],[.117,.157,.13]],0,0,0,30)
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

// Rings are in millimetres at the heights of the brow, eyelids, cheeks,
// lips and jaw of the close portrait. Project the brows and lids onto
// this lower-resolution surface so they stay on the face in profile.
function profile(b,style,fitted){
  const {set,surface,loft,ell}=b
  set(1)
  const start=b.idx.length
  const rings=[[99,31,36,43],[79,57,66,71],[49,71,87,89],[16,74,93,92],[5,74,89,94],
    [-8,74,90,91],[-19,75,93,86],[-31,74,96,81],[-44,73,95,73],[-58,67,99,58],
    [-68,62,103,39],[-79,57,99,22],[-93,50,96,-4],[-104,41,95,-24],
    [-113,31,87,-43],[-117,0,63,-63]]
  const soft=(x,r)=>Math.exp(-((x/r)**2))
  const levels=[0,1,2,3,5,7,9,11,12,14,15]
  surface(1,14,levels.length,(u,t,i,j)=>{
    const [h,r,front,back]=rings[levels[j]]
    const a=tau*u,c=cos(a),x=r*sin(a)
    const z=.5*(back-front+(front+back)*sign(c)*abs(c)**.817)
    const socket=c<0?soft(abs(x)-32,23)*soft(h,12):0
    const shade=.873-.381*socket-.174*S(h,31,67)-.157*S(-h,72,104)
    return [.001*x,.001*h,.001*z+.009*socket,shade]
  })
  const depth=fabricDepth(b,start)
  for(const side of [-1,1]){
    ell([1,.769,0xffe2dc],.075*side,-.015,.001,.013,.024,.014,7)
    for(const brow of [true,false]){
      surface([0,1,brow?0x49332c:0x381f1b],6,2,(u,t)=>{
        const x=.033*side+(u-.5)*(brow?.04:.023),arch=sin(u*PI)
        const y=(brow?.013:-.0024)+.0017*arch+(t-.5)*arch**.69*(brow?.004:.0078)
        return [x,y,depth(x,y)-.0013,brow?1-.25*arch:1+9*S(abs(u-.5),.17,.381)]
      },false)
    }
  }
  surface([1,1,0xbc7c77],10,3,(u,t)=>{
    const x=(u-.5)*.048,y=(fitted?-.068:-.071)+(t-.5)*.008*sin(PI*u)
    return [x,y,depth(x,y)-.0011,.217+1.31*abs(t-.5)]
  },false)
  loft(1,[[.012,.007,.008],[-.019,.009,.017],[-.032,.012,.024],[-.038,.016,.023],
    [-.044,.017,.015,0,0,.671],[-.048,.007,.008,0,0,.53]],0,0,-.09,8)
  const combed=style===0||style===7
  surface(2,16,7,(u,t)=>{
    const a=tau*u,c=cos(a),edge=(combed?.929:fitted?.981:1.067)+.026*sin(4*a+.71)
    const phi=Math.min(t*1.125,1)*(edge+(1.542-edge)*S(c,-.897,-.26)+.718*S(c,.019,.747))
    const w=sin(phi)*(1-.123*S(t,.909,1))
    return [.083*sin(a)*w,.013+.111*cos(phi),.006+.112*c*w,.94+.137*cos(11*a)]
  })
  if(style===3)ell(2,0,-.039,.069,.087,.13,.077,15)
  else if(fitted)ell(14,.005,-.083,.137,.029,.121,.034,10)
  if(style===2||style===22){
    loft(7,[[.147,0],[.143,.058],[.111,.089,.102],[.051,.094,.107]],0,0,0,20)
    ell(7,0,.051,-.087,.092,.008,.099,14)
  }
}

function palms({set,loft,ell,rod},style){
  for(const s of [-1,1]){
    if(style===23){
      set(s<0?12:13)
      ell(1,.005*s,.01,0,.039,.043,.046,14)
      continue
    }
    set(s<0?10:11)
    const grip=style===2||style===22||style===7||style===8||
      s<0&&[1,3,4,11,12].includes(style)
    const end=grip?-.332:-.37
    loft(1,[[-.211,.019,.022],[-.235,.023,.027],[-.268,.021,.036],
      [-.303,.019,.039,-s*.006,0,.912],[end+.007,.015,.03,-s*.027,0,.781],
      [end,0,0,-s*.035,0,.621]],0,0,0,11)
    rod(1,[-s*.011,-.25,-.012],[-s*.038,-.298,-.047],.016,.011)
    if(s>0&&style!==7&&style!==8){
      set(13)
      ell(1,.006,-.003,.016,.038,.041,.058,12)
    }
  }
}

function satchel({set,surface,loft,box,middle}){
  set(0)
  const path=[[.025,.309,.149],[.074,.399,.135],[.094,.469,.106],[.113,.522,.061],
    [.111,.531,.013],[.104,.524,-.056],[.083,.484,-.109],[.053,.435,-.148],[.019,.39,-.161],
    [-.016,.348,-.154],[-.074,.271,-.135],[-.121,.212,-.107],[-.159,.164,-.068],
    [-.177,.139,-.018],[-.179,.126,.039],[-.164,.114,.09],[-.133,.122,.139]]
    .map(point=>new Vector3(...point))
  const up=new Vector3(),side=new Vector3(),dir=new Vector3()
  surface(10,middle?4:10,path.length,(u,t,i,j)=>{
    if(i===0){
      dir.subVectors(path[j+1]??path[j],path[j-1]??path[j]).normalize()
      up.copy(path[j])
      up.y=Math.max(0,up.y-.397)
      side.crossVectors(up,dir).normalize()
      up.crossVectors(dir,side)
    }
    const a=tau*u,thick=.006*cos(a)
    return [...path[j].clone().addScaledVector(up,thick).addScaledVector(side,.018*sin(a)).toArray(),
      .659+.304*abs(cos(a))]
  })
  loft(10,[[.338,0],[.331,.068,.041],[.317,.113,.05],[.29,.121,.061],
    [.149,.123,.063],[.091,.119,.061],[.075,.104,.052],[.062,.088,.04],[.057,0]],-.059,0,.163,middle?11:21,.613)
  loft([10,.743,0xffffff],[[.201,0],[.194,.077,.027],[.175,.091,.032],[.128,.093,.033],
    [.107,.084,.029],[.092,0]],-.058,0,.218,middle?8:16,.611)
  box([10,1.33,0xffffff],-.054,.177,.251,.141,.005,.008,.008,0,.024)
}

function layers({set,surface,ell,middle},fitted){
  set(1)
  const n=middle?12:33,h=middle?4:9
  const fringe=(s,t,ripple=0)=>{
    const a=(s-.5)*2.263-.271*(1-t),lift=sin(t*PI)
    const part=.026*Math.exp(-(((s-.256)/.081)**2))
    const end=.034+part+.011*cos(5.2*s)+.0027*sin(21*s)
    const y=.108+(end-.108)*t
    const w=.048+.038*sin(t*1.733)+.003*lift
    const r=.051+.051*sin(t*1.71)+.002*lift
    return [w*sin(a),y,-(r+ripple)*cos(a),.913+.136*sin(27.2*s),undefined,.031+.22*s,t]
  }
  surface(11,n,h,(u,t)=>fringe(1-u,t),false)
  if(!middle)for(let i=0;i<15;i++){
    const stop=.947+.118*sin(i*3.66)
    surface(11,2,6,(u,t)=>fringe(.081+.055*i+.051*(1-u)*(1-.86*t),.244+t*(stop-.244),.0022),false)
  }
  if(!fitted)return
  ell(13,.004,.033,.121,.042,.041,.038,14)
  surface(12,n+4,h+2,(u,t)=>{
    const a=(u-.5)*(3.507+.476*S(t,.572,1))
    const s=sin(a),c=cos(a)
    const curl=.0041*sin(12*a+3*t)*S(t,.36,.78)
    const radius=.021+.074*sin(t*2.36+.211)+curl
    const edge=.019*cos(7*a)-.041*S(abs(a),1.193,2)
    return [(radius+.007*sin(t*6.17))*s,.093-(.251+edge)*t,.01+(.023+radius)*c-.013*t,
      .876+curl*38-.34*t**8,undefined,.124+.192*u,t]
  },false)
}

function accessories(b,style,cut,season){
  const {set,rod}=b
  const start=b.pos.length/3
  if(b.middle){
    profile(b,style,cut.fitted)
    palms(b,style)
  }else if(style!==23&&style!==7&&style!==8){
    // The pole and free hand travel in the same outfit. Opening an
    // umbrella must not allocate a second portrait, wardrobe and skeleton.
    set(13)
    railHand(b,cut.fitted)
    b.ell(1,.017,-.016,.064,.021,.023,.019,11)
  }
  if(cut.specs)frames(b)
  if([0,1,4,6,12,16,17].includes(style))layers(b,style===1||style===16)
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
  if(style===12&&!season){
    set(0)
    for(const s of [-1,1]){
      rod(2,[.086*s,.524,-.072],[.101*s,.42,-.123],.006)
      rod(2,[.101*s,.42,-.123],[.11*s,.361,-.133],.006)
      rod(2,[.11*s,.361,-.133],[.061*s,.247,-.155],.006)
    }
  }
  if(season)outerwear(b,style,cut.fitted,season)
  return start
}

export function garment(style,middle,season=0){
  if(!cuts[style])return walkMesh(style,middle).clone()
  const cut=season?{...cuts[style],skirt:false,jacket:false,drop:0}:cuts[style]
  let start
  const geometry=walkMesh(style,middle,style===23?'driver':false,{dress:b=>{start=accessories(b,style,cut,season)}})
  trimHidden(geometry,start,cut,middle,season,style)
  shapeClothing(geometry,style,start,cut,season)
  if(season)packGarment(geometry)
  return geometry
}

// A coat replaces both sleeves and much of the torso. Leave their unused
// vertices out of the GPU buffers when the shadow proxy is appended.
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
function trimHidden(geometry,start,cut,middle,season,style){
  const {position:p,swatch:c,jointID:j}=geometry.attributes
  const triangles=geometry.index.array
  let keep=0
  for(let i=0;i<triangles.length;i+=3){
    const k=triangles[i],slot=c.getX(k),joint=j.getX(k)
    if(k<start){
      if(season){
        if(joint===8||joint===9||joint===11&&slot!==1)continue
        if(joint===0&&slot!==1&&slot!==4){
          const equipment=style===1||style===4||style===7||style===8||style===12
          if(style===12&&slot===2)continue
          if(slot===3||!equipment||slot===0&&p.getY(k)<.06)continue
        }
        if(joint===1&&style===11&&(slot===6||slot===0)&&p.getY(k)>.007)continue
        if(joint===1&&style===8&&slot===7)continue
        if((joint===2||joint===3)&&(style===2||style===22||style===23))continue
      }
      if(middle&&joint===1&&(slot===1||slot===2))continue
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
    triangles[keep++]=k
    triangles[keep++]=triangles[i+1]
    triangles[keep++]=triangles[i+2]
  }
  if(keep<triangles.length)geometry.setIndex(new BufferAttribute(triangles.slice(0,keep),1))
}

function shapeClothing(geometry,style,start,cut,season){
  const {position:p,swatch:c,jointID:j,color,comb}=geometry.attributes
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
    }else if(joint===1&&slot===2&&comb){
      const flow=comb.getY(i)
      if(flow>=3&&flow<5)c.setX(i,14)
    }else if(joint===0&&slot===3&&i<start){
      const a=Math.atan2(x,z)
      const drape=(1-S(y,.048,.285))*(cut.drop??0)
      const gather=.0023*sin(6*a+y*17)+.0016*cos(11*a-y*9)
      const slack=(1-S(y,.36,.475))*(cut.drop?.016:.002)
      const tuck=cut.skirt?-.023*(1-S(y,.083,.219)):0
      x+=(drape*.196+slack+gather+tuck)*sin(a)
      z+=(drape*.346+slack*.69+gather+tuck)*cos(a)
      y-=drape*(1+.071*cos(3*a))
      gain+=gather*24-.085*S(abs(x),.125,.17)
    }else if((joint===8||joint===9)&&slot===3&&i<start){
      const stretch=S(-y,.022,.172),easy=cut.jacket?-.051:cut.drop?.084:0
      x*=1+stretch*easy
      z*=1+stretch*easy
      y-=stretch*(cut.drop??0)*.493
      x*=1-.046*S(y,-.125,-.016)
      const dx=(cut.fitted?.159:.179)+(joint===9?x:-x)
      y-=(.005+.018*S(dx,.122,.225))*S(y,-.103,-.008)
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
      x+=ease*sin(a)
      z+=ease*cos(a)
      gain-=.116*S(-y,.694,.826)
    }else if(!comb&&joint===11&&slot===2){
      x*=1.19
      z*=1.13
    }else if(joint===1&&slot===1){
      gain=1-.23*S(-y,.085,.164)
    }else if(joint===0&&(style===7||style===8)&&z<-.09&&(slot===0||slot===7)){
      z-=.013
    }
    if(season&&joint===0){
      if(slot===10||i<start&&(style===1||style===4)&&(slot===6||slot===0||slot===7)){
        x*=slot===10?1.163:1.133
        z+=(slot===10&&z<0?.014:.035)*Math.tanh(17*z)
        y+=.014*S(y,.39,.517)
      }else if(style===12&&slot===0&&z<-.116){
        z-=.032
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
