import {CityKit} from '../../../src/models/structures/kit.js'
import {drawColumn} from '../railway/heads.js'
import {railSpan} from '../geo/ribbon.js'

const {abs,ceil,min,max,cos,sin}=Math

export function piers(root,data,tile,level){
  const sites=data.supports?.get(tile.id)
  if(!sites)return
  const k=new CityKit()
  for(const q of sites){
    if(q.columns){drawColumn(k,q,level);continue}
    const {x,y,z,h,r,yaw,w,foot,beam:depth,twin,rapid}=q
    const below=y+h-depth+.031
    const beam=rapid==null?min(foot?1.9:8.4,w*.785):twin+(rapid===0?2.18:3.03)
    const top=below-(foot?.28:rapid===0?.537:.614)
    k.rod(0x9e9e92,[x,y-.12,z],[x,top+.025,z],r,r,level>0?8:4)
    k.box(0x8a8c82,x,(top+below)*.5,z,beam,below-top,2*r+.13,yaw)
    if(level<1)continue
    const run=(beam-r)*.435
    if(rapid!=null){
      k.box(0xb9b7a8,x,top+.04,z,beam+.053,.135,1.697,yaw)
      k.box(0x47443c,x,below-.041,z,beam-.26,.12,1.38,yaw)
    }
    for(const sign of [-1,1]){
      const a=sign*run
      k.rod(0x959889,[x,y+h*.54,z],[x+a*cos(yaw),top,z+a*sin(yaw)],
        r*.78,r*.921,5)
      if(level>=2&&!foot){
        const u=x+a*cos(yaw),v=z+a*sin(yaw)
        k.box(0x3e4442,u,below-.107,v,.49,.221,1.61,yaw)
      }
    }
    k.rod(0x81827b,[x,y-.23,z],[x,y+.42,z],r+.12,r+.06,8)
    k.rod(0x49483f,[x,y+.416,z],[x,y+.933,z],r+.023,r+.017,8)
    k.rod(0xe0b553,[x,y+.647,z],[x,y+.823,z],r+.027,r+.024,8)
  }
  k.put(root,'Concrete piers, bearings and crossheads',level>0)
}

export function walkway(k,f,at,a,b,w,level){
  const c=f.flags&8?0xa5846d:0xb1a99b
  const left=at(a,-w),end=at(b,-w),right=at(b,w),start=at(a,w)
  const rise=(end[1]+right[1]-left[1]-start[1])*.5
  if(!(f.flags&16)||abs(rise)<.073||level<1){
    k.stone.face(c,left,end,right,start)
    return
  }
  const n=max(1,ceil(abs(rise)/.159)),up=rise/n
  for(let j=0;j<n;j++){
    const x=a+(b-a)*j/n,y=a+(b-a)*(j+1)/n
    const p=at(x,-w,up*.5),q=at(y,-w,-up*.5)
    const r=at(y,w,-up*.5),s=at(x,w,up*.5)
    k.stone.face(0xada998,p,q,r,s)
    k.stone.face(0x78766d,q,r,at(y,w,up*.5),at(y,-w,up*.5))
    if(level===2){
      const d=(y-x)*.14
      const h=up>0?x:y-d
      const l=up>0?.5:-.36
      k.iron.face(0x424749,at(h,-w+.14,l*up+.006),at(h+d,-w+.14,(l-.14)*up+.006),
        at(h+d,w-.14,(l-.14)*up+.006),at(h,w-.14,l*up+.006))
    }
  }
}

export function railing(k,at,f,part,start,end,w,detail){
  const deck=k.deck
  for(const sign of [-1,1]){
    const [a,b]=railSpan(f,part,start,end,sign)
    const span=b-a
    if(span<.048)continue
    const n=detail?ceil(span/.27):0
    const side=sign*w,under=side-sign*.087
    deck.face(0x75817f,at(a,side,.09),at(b,side,.09),at(b,side,-.06),at(a,side,-.06))
    deck.face(0x4c5b5b,at(a,side,.1),at(b,side,.1),at(b,under,.1),at(a,under,.1))
    deck.rod(0x869798,at(a,side,1.153),at(b,side,1.153),.051,.051,5)
    deck.rod(0x576768,at(a,side,.231),at(b,side,.231),.043,.043,4)
    deck.rod(0x5b6a6b,at(a,side,.865),at(b,side,.865),.039,.039,4)
    deck.rod(0x4d6366,at(a,side),at(a,side,1.18),.047,.047,5)
    const edge=side+sign*.014
    k.strip.face(0xffcf91,at(a,edge,-.157),at(b,edge,-.157),at(b,edge,-.214),at(a,edge,-.214))
    if(detail){
      for(let j=1;j<n;j++){
        const x=a+span*j/n
        deck.face(0x576569,at(x-.014,side,.23),at(x+.014,side,.23),at(x+.014,side,.87),at(x-.014,side,.87))
      }
    }
  }
}
