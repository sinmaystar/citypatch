import {CityKit,hash} from '../../../src/models/structures/kit.js'
import {streetFixtureLayer} from '../../../src/models/destruction/streets.js'
import {streetFixtures,signalArm,lampArm} from '../destruction/fixtures.js'
import {drawPanels,drawSign} from '../kerbside/view.js'
import {castDistrict} from '../render/district-shadow.js'
import {luminous} from '../render/finishes.js'
import {lantern as lightFootprint} from '../render/spill.js'
import {knotLamp} from './knot-lamp.js'
import {StreetLights} from './lighting.js'

const {min,cos,sin,PI}=Math
const iron=0x34393d,brass=0xb99452,tin=0x858c8c,lead=0x626769,black=0x222829

function frame(kit,{x,y,z,yaw}){
  const c=cos(yaw),s=sin(yaw)
  const p=(r,h,d=0)=>[x+r*c+d*s,y+h,z+r*s-d*c]
  const box=(color,r,h,d,w,H,l)=>kit.box(color,...p(r,h,d),w,H,l,yaw)
  const rod=(color,r,h,H,d,w,W=w,n=6)=>kit.rod(color,p(r,h,d),p(r,H,d),w,W,n)
  return {p,box,rod}
}

function floodlights(k,d,close){
  const {p,box,rod}=frame(k.objects,d)
  const h=d.height
  rod(black,0,-.25,h-.17,0,.162,.079,close?9:5)
  rod(iron,0,-.22,.463,0,.22,.19)
  rod(tin,0,.469,.548,0,.187)
  box(black,0,h-.21,0,.256,.147,2.45)
  if(close){
    box(iron,0,.531,.156,.165,.78,.08)
    box(tin,0,.91,.199,.095,.04,.011)
    for(const side of [-1,1])k.objects.rod(iron,p(0,h-.7),p(0,h-.18,.83*side),.034)
  }
  for(const side of [-1,1])for(const v of [-.92,0,.92]){
    const a=p(.253*side,h+.047,v),b=p(.346*side,h-.015,v)
    k.objects.box(black,...a,.214,.412,.535)
    if(close)k.objects.rod(lead,p(0,h-.2,v),a,.042)
    k.bright.box(0xffecd2,...b,.092,.248,.421)
    k.lights.halo(0xffeed1,b,1.29)
  }
  return p(0,h)
}

function standard(k,d,close){
  if(d.mast)return floodlights(k,d,close)
  const {p,box,rod}=frame(k.objects,d)
  const h=d.height,l=lampArm(h)
  rod(tin,0,-.36,h-.58,0,.117,.067,close?8:4)
  k.objects.rod(tin,p(0,h-.67),p(-.37*l,h+.09),.071,.056,5)
  k.objects.rod(tin,p(-.37*l,h+.09),p(-l,h+.36),.06,.052,5)
  box(lead,-l,h+.33,0,.89,.15,.34)
  if(close){
    rod(lead,0,-.1,.43,0,.171,.148)
    rod(0xbabbb4,0,.721,.867,0,.122)
    box(0x434748,.106,1.21,0,.038,.583,.124)
    box(0xe8e8da,.128,1.27,0,.008,.23,.093)
    k.objects.rod(tin,p(0,h-1.46),p(-.65*l,h+.17),.03,.031,5)
  }
  const at=p(-l,h+.23)
  k.bright.box(0xf6edd5,...at,.684,.073,.305,d.yaw)
  k.lights.halo(0xffefcc,at,1.93)
  return at
}

function lantern(k,d,close){
  if(d.bracket!=null)return knotLamp(k,frame(k.objects,{...d,yaw:d.bracket}),d.height,close)
  const {p,rod}=frame(k.objects,d)
  const h=d.height
  rod(0x3a3430,0,-.36,h-.34,0,.142,.093,close?8:5)
  rod(iron,0,-.18,.48,0,.244,.193,8)
  rod(brass,0,h-.94,h-.72,0,.15,.172,8)
  if(close){
    rod(brass,0,.45,.529,0,.208,.173)
    rod(lead,0,.53,1.28,0,.173,.146,8)
    rod(brass,0,1.28,1.332,0,.161)
    rod(iron,0,h-1.16,h-1.04,0,.18)
    for(const side of [-1,1]){
      const s=.483*side
      k.objects.rod(iron,p(0,h-2.4),p(0,h-2.4,s),.035)
      k.objects.rod(0x9b2320,p(0,h-2.405,s),p(0,h-2.91,s),.091,.137,8)
      k.bright.rod(0xb53621,p(0,h-2.71,s),p(0,h-3.27,s),.141,.05,7)
      k.bright.rod(0xb72718,p(0,h-3.28,s),p(0,h-4.04,s),.025,.031,5)
      rod(brass,0,h-3.31,h-3.23,s,.065)
    }
  }
  const bulb=p(0,h-.096)
  k.bright.rod(0xffd796,p(0,h-.684),p(0,h+.427),.298,.358,8)
  if(close)for(let i=0;i<8;i++){
    const a=i*PI/4
    k.objects.rod(iron,p(.305*cos(a),h-.68,.305*sin(a)),p(.368*cos(a),h+.46,.368*sin(a)),.029,.027,4)
  }
  rod(iron,0,h+.38,h+.54,0,.436,.365,8)
  rod(brass,0,h+.54,h+.88,0,.33,.098)
  for(let i=0;i<4;i++){
    const a=i*PI/2,x=cos(a),z=sin(a)
    const color=close?0x36302e:iron
    k.objects.rod(color,p(.15*x,h+.53,.15*z),p(.694*x,h+.64,.694*z),.12,.086,5)
    k.objects.rod(color,p(.694*x,h+.64,.694*z),p(.886*x,h+.865,.886*z),.093,.056,5)
    if(close)k.bright.rod(0xffdfad,p(.36*x,h+.409,.36*z),p(.71*x,h+.522,.71*z),.033)
  }
  k.lights.halo(0xffdbaa,bulb,2.73)
  return bulb
}

function signal(k,d,close){
  const {a}=d,{p,rod,box}=frame(k.objects,d)
  const l=signalArm(a)
  const h=d.height-.83
  rod(lead,0,-.36,d.height-.02,0,.153,.105,close?8:5)
  k.objects.rod(lead,p(0,h+.412),p(-l-1,h+.412),.105,.079,6)
  k.objects.rod(lead,p(0,h-.909),p(-min(3.6,l),h+.412),.053,.049,5)
  box(black,-l,h,0,1.69,.559,.325)
  box(tin,-l,h,.184,1.59,.48,.044)
  if(close){
    rod(iron,0,-.06,.38,0,.226,.191)
    for(const side of [-1,1])rod(lead,-l+.514*side,h+.24,h+.41,0,.036)
    for(let j=0;j<4;j++)rod(j%2?black:0xe1ae3f,0,.39+j*.197,.587+j*.197,0,.16)
  }
  for(let i=0;i<3;i++){
    const x=-l+(i-1)*.516
    if(close){
      box(0x141816,x,h,-.17,.417,.423,.04)
      box(black,x,h+.191,-.281,.427,.044,.272)
      for(const s of [-1,1])box(black,x+s*.196,h+.09,-.256,.024,.196,.192)
    }
    k.lights.bulb(p,x,h,-.231,a.phaseOffset,i)
  }
}

const dark={bulb(){},halo(){}}

export function drawHardware(root,data,tile,level,u){
  const show=level>=1,close=level>=2
  if(!show&&(!data.destruction?.streets||!data.kerbside?.tiles.get(tile.id)?.some(p=>p.kind!==2)))return
  const other=root.userData.emitters??[]
  function supplement(){
    // A new array invalidates the cached lighting field at a fixed camera.
    root.userData.emitters=other.slice()
    const bright=new CityKit(),lights=new StreetLights(),signs=[],tubes=new CityKit()
    return {bright,lights,signs,tubes,put(group){
      tubes.put(group,'kerbside-tubes',false,luminous(u,2.16))
      drawPanels(group,signs,level,u)
      bright.put(group,'Street lamp diffusers',false,luminous(u,4.5))
      lights.draw(group,u)
      // The stream casts the first batch. Later paints replace that mesh
      // while the tile and the camera can both stay still.
      const district=root.parent?.userData
      if(close&&district?.litDistrict){
        castDistrict(group)
        district.shadowVersion=(district.shadowVersion??0)+1
      }
    }}
  }
  function draw(d,objects,details){
    const k={objects,bright:details?.bright??objects,lights:details?.lights??dark}
    if(d.kind==='signal')return signal(k,d,close)
    const warm=d.kind==='lantern'
    const p=warm?lantern(k,d,close):standard(k,d,close)
    if(!details)return
    lightFootprint(root,d)
    const reach=warm?2.66:0
    const x=p[0]-reach*cos(d.yaw),z=p[2]-reach*sin(d.yaw)
    const power=.974+.134*hash(d.x,d.z)
    k.lights.pool(data,x,z,d.y,d.height*1.14*power,warm?0xffba6c:0xffe4b9)
  }
  const name='Avenue lanterns, lamps and signal masts'
  if(data.destruction?.streets){
    const layer=streetFixtureLayer(root,tile,name,close,supplement)
    streetFixtures(data,tile,layer,{post:draw,show,
      sign:(p,kit,details)=>drawSign(p,kit,details,close)})
    layer.finish()
    return
  }
  const objects=new CityKit(),details=supplement()
  for(const d of data.furniture.get(tile).props)draw(d,objects,details)
  objects.put(root,name,close)
  details.put(root)
}
