import {paint} from '../../heritage/finishes.js'
import {guangji,paper} from '../print.js'

const steel=paint(0xb5b7b3,.212,0,.682)
const rubber=paint(0x2c2c2c,.093,0,.243)
const plastic=paint(0x494649,.169,0,.198)
const reflector=paint(0xac231d,.391,0,.481)
const headlight=paint(0xe9ead9,.428,0,.714)
const wheel=paint(0xffffff,.174,guangji.tools,.412)
const plate=paint(0xc7dcd2,.208,0,.345)
const cloth=[0x865e66,0x617281,0x8a7861].map(c=>paint(c,.112,paper.canvas,.151))

// The inlaid rim and spokes use the same radius as the tyre. The two
// axles have independent contacts with the actual camber of the paving.
function axle(g,x,y,r,trim){
  const center=y+r
  g.rod([x,center,-.051],[x,center,.051],r,rubber,12,r,false)
  for(const sign of [-1,1]){
    const v=.051*sign,at=(u,h)=>[x+u*r,center+h*r,v]
    let previous
    for(let i=0;i<=12;i++){
      const t=i*Math.PI/6,u=Math.cos(t),h=Math.sin(t)
      const p=at(u,h),uv=[.25+.246*u,-.25+.246*h]
      if(i)g.quad(wheel,previous.p,p,at(0,0),previous.p,[...previous.uv,...uv,.25,-.25,...previous.uv])
      previous={p,uv}
    }
    if(!trim)continue
    const d=v+sign*.038
    const a=[x,center,d],b=[x+(x>0?-.145:.187),x>0?.725:.472,d]
    trim.rod(a,b,.028,steel,5,.022,false)
    trim.rod([x,center,v],a,x>0?.054:.097,plastic,6,.042)
  }
}

// Moulded panels narrow towards the footwell. A few scooters carry an
// insulated leg cover, a lidded delivery box or a front shopping basket.
function panels(g,material,rows){
  let bottom
  for(const [y,l,r,d] of rows){
    const top=[[l,y,-d],[l,y,d],[r,y,d],[r,y,-d]]
    if(bottom){
      for(let i=0;i<4;i++){
        const j=(i+1)%4
        g.quad(material,bottom[i],bottom[j],top[j],top[i])
      }
    }else g.quad(rubber,...top)
    bottom=top
  }
  g.quad(material,...bottom)
}

function apron(g,p){
  for(const sign of [-1,1]){
    const at=(x,y,d)=>[x,y,sign*d]
    const a=at(-.193,.38,.19),b=at(.386,.405,.211)
    const c=at(.344,.966,.271),d=at(-.119,.715,.223)
    g.quad(p,a,b,c,d,[0,-1,1,0],[.78,.72,1,.87])
    g.quad(p,d,c,[.331,1.006,0],[-.193,.753,0],[0,-.5,1,0])
    g.rod(d,c,.014,plastic,4,.014,false)
    g.box(.193,.891,sign*.318,.224,.128,.115,p)
  }
}

function basket(g){
  g.box(.663,.629,0,.272,.033,.343,rubber)
  for(const s of [-1,1]){
    const v=.175*s
    g.box(.665,.812,v,.307,.023,.021,plastic)
    for(let i=0;i<4;i++){
      const u=.54+i*.078
      g.rod([u,.661,v],[u+.043,.81,v],.012,rubber,4,.012,false)
    }
  }
  for(const y of [.671,.756,.813])g.box(.813,y,0,.024,.019,.359,plastic)
  for(const v of [-.138,-.046,.046,.138])g.box(.801,.662,v,.019,.17,.014,rubber)
}

export function parked(batch,s,detail){
  const {seed,x,z,grade}=s
  const g=batch.facade(s),trim=detail?.(x,z).facade(s)
  const body=paint(s.colour,.173,0,.554),heavy=seed%5<=2
  axle(g,-.526,grade[0],.214,trim)
  axle(g,.559,grade[1],heavy?.211:.227,trim)
  panels(g,body,[[.357,-.64,-.186,.124],[.492,-.769,-.145,.175],[.586,-.718,-.183,.163]])
  panels(g,rubber,[[.589,-.74,-.142,.181],[.681,-.708,-.097,.153],[.719,-.65,-.382,.134]])
  g.box(.031,.19,0,.661,.081,.304,plastic)
  g.box(-.212,.216,0,.24,.211,.287,body)
  if(heavy){
    panels(g,body,[[.245,.247,.382,.136],[.617,.354,.577,.198],[.888,.304,.47,.149]])
  }else g.rod([.248,.212,0],[.417,.934,0],.057,body,6,.039,false)
  g.rod([.554,.226,0],[.425,.691,0],.036,steel,6,.043,false)
  g.rod([.46,.655,0],[.343,1.033,0],.032,steel,6,.046)
  g.rod([.344,.987,-.332],[.344,.987,.332],.022,rubber,6)
  g.box(.37,.926,0,.178,.127,.261,body)
  if(!trim)return
  trim.rod([.448,.984,0],[.486,.984,0],.077,headlight,9,.065)
  for(const side of [-1,1]){
    const v=side*.211
    trim.rod([.34,1.003,v],[.355,1.169,v*1.29],.009,steel,4,.009,false)
    trim.box(.354,1.134,v*1.31,.042,.071,.106,rubber)
    trim.box(.331,1.147,v*1.31,.014,.049,.081,steel)
  }
  trim.box(-.749,.488,0,.047,.065,.251,reflector)
  trim.box(-.754,.321,0,.035,.167,.173,plastic)
  trim.box(-.779,.351,0,.018,.117,.209,plate)
  trim.box(-.791,.432,0,.012,.019,.201,rubber)
  for(let i=-2;i<=2;i++)trim.box(-.791,.377,i*.032,.014,.031,.017,plastic)
  trim.rod([-.136,.275,-.074],[-.183,.004,-.257],.013,steel,4,.015,false)
  if((seed>>>7)%3===1){
    trim.box(-.654,.623,0,.298,.071,.254,plastic)
    panels(trim,plastic,[[.685,-.793,-.556,.127],[.85,-.861,-.52,.194],[.971,-.804,-.581,.131]])
    trim.box(-.695,.826,0,.346,.038,.401,body)
    trim.box(-.872,.849,0,.019,.052,.24,reflector)
  }else if(!heavy)basket(trim)
  if(seed%7<3)apron(trim,cloth[(seed>>>5)%3])
}
