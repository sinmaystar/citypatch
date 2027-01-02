import {CityKit} from '../../../src/models/structures/kit.js'
import {luminous} from '../render/finishes.js'
import {panels} from './panels.js'

const steel=0xb2b4af,shoe=0x504c43,bead=0x8a9290,rail=0x696d70
const trim=0x302f2e,light=0xf1dfbf,milk=0xd4d3c7,ink=0x21353c

function painter({frame,lit},p){
  const local=(x,y,z)=>[p.x+p.c*x+p.s*z,p.y+y,p.z+p.s*x-p.c*z]
  const box=(colour,x,y,z,w,h,d,kit=frame)=>kit.box(colour,...local(x,y,z),w,h,d,p.yaw)
  const rod=(colour,x,y,z,end,r,s=r,n=6)=>frame.rod(colour,local(x,y,z),local(x,end,z),r,s,n)
  const historic=p.x> -2280&&p.x<2300&&p.z> -1920&&p.z<1280
  const west=p.x< -2940
  const lacquer=historic?0x45302b:west?0x205057:0x344450
  return {...p,local,box,rod,historic,west,lacquer,lit}
}

function cabinet(p,close){
  const {box,rod,kind,lit,lacquer}=p
  if(!kind){
    rod(rail,0,-.22,0,2.573,.048,.045)
    rod(shoe,0,-.16,0,.26,.098,.072)
    box(steel,0,2.204,0,.555,.739,.09)
    box(ink,0,2.208,0,.521,.697,.117)
    if(close)for(const h of [.372,.514,1.238])rod(h<1?0xd2bf7e:shoe,0,h,0,h+.073,.051)
    return
  }
  box(lacquer,0,1.728,0,1.22,1.312,.173)
  box(milk,0,1.755,0,1.156,1.204,.19)
  box(steel,0,2.394,0,1.244,.066,.221)
  for(const side of [-1,1]){
    const x=side*.518
    box(rail,x,.46,0,.095,1.274,.113)
    box(shoe,x,.049,0,.155,.124,.156)
    if(!close)continue
    box(ink,side*.582,1.724,0,.026,1.255,.203)
    box(light,0,2.363,side*.099,1.126,.018,.028,lit)
    for(const y of [1.29,1.454,2.024])box(steel,x,y,side*.095,.036,.089,.017)
  }
}

function bench({box,rod,west,historic},close){
  const paint=historic?0x794739:west?0x805c45:0x989b98
  for(const x of [-.957,1.42]){
    box(rail,x,.24,.172,.087,.509,.314)
    box(shoe,x,.047,.172,.18,.109,.423)
    box(rail,x,.438,.18,.083,.092,.457)
  }
  if(!close){
    box(paint,.23,.515,.177,2.984,.079,.463)
    return
  }
  for(const k of [-2,-1,0,1,2]){
    const z=.176+k*.096
    box(paint,.23,.517,z,2.985,.063,.081)
    for(const x of [-.957,1.42])rod(steel,x,.549,z,.559,.012)
  }
  for(const x of [-1.212,-.502,.23,.969,1.676]){
    for(const z of [.037,.338])rod(rail,x,.53,z,.712,.021)
    box(rail,x,.71,.188,.041,.037,.32)
  }
}

function shelter(p,close){
  const {box,historic,lacquer,lit}=p
  const brass=historic?0xa67c49:bead
  const tile=historic?0x454340:0x6a787c
  box(lacquer,0,1.41,.52,5.378,2.017,.193)
  box(bead,0,.418,.52,5.327,.105,.219)
  box(trim,0,2.372,.52,5.312,.173,.254)
  for(const sign of [-1,1]){
    const post=sign*2.62
    box(milk,sign*1.292,1.45,.52,2.478,1.677,.209)
    for(const v of [-.88,.52]){
      box(lacquer,post,1.171,v,.121,2.824,.14)
      box(shoe,post,.091,v,.19,.289,.206)
      if(close){
        box(brass,post,.218,v,.164,.046,.176)
        box(brass,post,2.326,v,.16,.046,.176)
        box(rail,post,2.457,v,.177,.205,.214)
      }
    }
    for(const x of [sign*1.317,post]){
      box(lacquer,x,2.535,-.341,.084,.108,1.986)
      if(close)box(brass,x,2.534,-1.351,.086,.082,.062)
    }
    box(light,sign*1.27,2.489,-.19,1.943,.028,.106,lit)
    if(close){
      for(const x of [sign*.059,sign*2.527]){
        box(brass,x,1.441,.52,.027,1.698,.263)
      }
      for(const y of [.603,2.299]){
        box(brass,sign*1.291,y,.52,2.477,.037,.263)
      }
      box(ink,post,1.349,-.953,.119,.381,.028)
      box(0xe9d9ae,post,1.349,-.971,.099,.24,.022)
    }
  }
  box(tile,0,2.665,-.32,5.92,.175,2.11)
  box(lacquer,0,2.638,-1.348,5.93,.183,.074)
  box(brass,0,2.659,-1.389,5.927,.022,.018)
  if(close){
    box(trim,0,2.642,.72,5.933,.119,.062)
    for(const x of [-2.919,2.919])box(lacquer,x,2.661,-.311,.128,.213,2.15)
    const count=historic?22:9
    for(let i=-count;i<=count;i++){
      const x=i*2.824/count
      box(tile,x,2.771,-.32,historic?.072:.039,.052,2.031)
      if(historic)box(0x66635b,x,2.756,-1.358,.083,.083,.072)
    }
    box(brass,0,2.414,.372,5.284,.057,.049)
    box(light,0,2.323,.398,5.194,.016,.025,lit)
  }
  bench(p,close)
}

export function drawSign(stop,frame,details,close){
  const p=painter({frame,lit:details?.tubes??frame},stop)
  cabinet(p,close)
  details?.signs.push(p)
}

export function drawPanels(root,records,level,uniforms){
  if(level>=1){
    for(let i=0;i<records.length;i+=10)panels(root,records.slice(i,i+10),uniforms)
  }
}

export function drawPlatforms(root,data,tile,level,uniforms){
  const list=data.kerbside?.tiles.get(tile.id)
  if(!list)return
  const kit={frame:new CityKit(),lit:new CityKit()}
  const fixed=data.destruction?.streets?list.filter(p=>p.kind===2):list
  const records=fixed.map(p=>painter(kit,p))
  for(const p of records){
    if(p.kind===2)shelter(p,level>=2)
    else cabinet(p,level>=2)
  }
  kit.frame.put(root,'kerbside-frames',true)
  kit.lit.put(root,'kerbside-tubes',false,luminous(uniforms,2.16))
  drawPanels(root,records,level,uniforms)
}
