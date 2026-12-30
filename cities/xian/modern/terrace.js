import {frame,at,oval,rectangle} from './plan.js'
import {METAL,WARM} from './finishes.js'

const {sin,cos,PI}=Math
const wood=0x604032,legs=0x4b3830

export function table(site,x,z,a,canvas=0xe1bd8b,finish=METAL){
  const grade=site.data.land(x,z)+.1-site.y
  const axis=frame(x,z,a),center=[x,z]
  site.block(oval(x,z,.581,8),0,grade+.81)
  site.block(oval(x,z,.053,6),0,grade+2.82)
  site.block(oval(x,z,1.92,8),grade+2.27,grade+2.78)
  site.pool(x,z,3.4,.14,.77)
  const seats=[]
  for(let j=0;j<4;j++){
    const turn=a+j*PI*.5,point=at(frame(x,z,turn),0,1.07)
    seats.push({turn,point})
    site.block(rectangle(...point,.56,.54,turn),0,grade+.87)
  }
  return p=>{
    if(p.level<1)return
    const top=grade+2.78,bottom=grade+2.27
    const cone=oval(x,z,.11,8,.11,a+PI/8),rim=oval(x,z,1.91,8,1.91,a+PI/8)
    p.skin(rim,bottom,cone,top,finish,canvas)
    p.skin(cone,top,rim,bottom,METAL,0xaa8266)
    p.cap(cone,top,wood)
    p.link(center,grade-.06,center,top+.05,.079,wood)
    for(const corner of rim)p.link(center,top-.097,corner,bottom-.03,.042,legs)
    p.trim(rim,bottom,.037,wood,METAL,.073)
    p.prism(oval(x,z,.632,12),grade+.711,grade+.77,METAL,wood)
    p.prism(oval(x,z,.352,8),grade-.038,grade+.052,METAL,legs)
    if(p.level===2){
      for(const u of [-.37,.28]){
        const [cx,cz]=at(axis,u,.21)
        p.prism(oval(cx,cz,.049),grade+.77,grade+.87,METAL,0xf4f4e9)
      }
    }
    for(const {turn,point} of seats){
      const f=frame(...point,turn)
      p.slab(...point,.546,.529,grade+.399,grade+.465,wood,METAL,turn)
      p.slab(...at(f,0,.256),.536,.079,grade+.619,grade+.878,wood,METAL,turn)
      for(const side of [-.22,.22])for(const d of [-.197,.197]){
        p.link(at(f,side*1.1,d*1.1),grade-.059,at(f,side,d),d<0?grade+.45:grade+.79,.055,legs)
      }
    }
  }
}

export function terrace(site){
  const tables=[table(site,-6132,7494.24,-.24),table(site,-6137.49,7494.24,.31),table(site,-6126,7494.24,.19)]
  const x=-6149,z=7502,y=site.data.land(x,z)+.1-site.y
  const angle=.71,axis=frame(x,z,angle)
  const plinth=rectangle(x,z,7.83,2.95,angle)
  site.solid(plinth,0,y+.37,METAL,0xaa967e)
  for(const [u,h] of [[2.1,1.35],[0,1.91],[-1.97,3.49]])site.block(rectangle(...at(axis,u,0),2.06,1.2,angle),0,y+h)
  const plaque=frame(-6144.19,7504.1,PI+angle)
  site.block(rectangle(plaque.x,plaque.z,1.68,.72,angle),0,y+4.28)
  site.pool(x,z,6.2,.414,.57)
  return p=>{
    if(p.level<0)return
    for(const t of tables)t(p)
    p.trim(plinth,y+.14,.058,0xffbf62,WARM)
    p.slab(plaque.x,plaque.z,1.68,.72,y-.27,y+4.28,0x614637,METAL,angle)
    p.sign(frame(...at(plaque,0,.39),angle+PI),'maike',y+3.31,1.47,.37)
    for(let i=0;i<4;i++){
      const h=y+1.2+i*.35
      p.link(at(plaque,-.71,.38),h,at(plaque,.71,.38),h,.058,0xfedaa7,WARM,.285)
      p.sign(frame(...at(plaque,0,.42),angle+PI),['name','hall','hyatt','maike'][i],h-.112,1.18,.224,0x402818)
    }
    const n=p.level>0?24:9
    const arc=(t,v)=>{
      const a=2*PI*v,r=.022+.62*sin(PI*t)
      const u=3.56-7.14*t+.91*t*t
      return p.p(at(axis,u+.37*r*cos(a),.66*r*sin(a)),y+.62+3.18*t**3+r*cos(a))
    }
    const red=[0xc13b27,0xc84429,0xd34f23,0xdf5125,0xd44528]
    for(let i=0;i<n;i++)for(let k=0;k<9;k++){
      const a=i/n,b=(i+1)/n,u=k/9,v=(k+1)/9
      p.face(arc(a,u),arc(b,u),arc(b,v),arc(a,v),METAL,red[(i*3+k*7)%5])
    }
  }
}
