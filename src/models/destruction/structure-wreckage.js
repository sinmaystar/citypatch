import {random,spotSeed} from '../../engine/sampling.js'
import {riseAt} from '../../engine/destruction/solids.js'
import {ringContains} from '../../engine/survey/data.js'
import {rgb} from '../structures/kit.js'

const {cos,sin,min,max,hypot,floor}=Math
const concrete=[0x8b837b,0xa29a89,0xb0a69a,0x6c665f,0xbfb6a8]
const chips=[0x443c36,0x706455,0x8c7e6e,0xaca398,0xd1c7b5,0x61635f,0x935b45]
const steel=0x624332

// Small chips sit below step height. The bigger pieces use exactly the
// polygon and inclined plane that support the player's feet.
function scatter(kit,rand,point,r,plane){
  const [x,y,z]=point
  const tint=rgb(chips[floor(rand()*chips.length)]),side=.37+rand()*.64
  const a=rand()*Math.PI,dx=cos(a)*r,dz=sin(a)*r
  const h=min(.115,r*(.22+rand()*.53)),tip=.12+.59*rand()
  const i=kit.p.length/3
  const vertex=(u,v,height)=>{
    const px=dx*u-dz*v*side,pz=dz*u+dx*v*side
    const slope=plane?px*plane.riseX+pz*plane.riseZ:0
    kit.p.push(x+px,y+slope+height,z+pz)
  }
  vertex(-1,-.28,-.008);vertex(.18,-1,-.008);vertex(1,.22,-.008);vertex(-.46,.86,-.008)
  vertex(-tip,-.14,h);vertex(tip,.22,h*(.46+.46*rand()))
  kit.ix.push(i,i+4,i+1,i+1,i+4,i+5,i+1,i+5,i+2,i+2,i+5,i+3,i+3,i+5,i+4,i+3,i+4,i)
  for(let j=0;j<6;j++){
    const k=j===4?1.14:j===5?.92:.62
    kit.c.push(tint.r*k,tint.g*k,tint.b*k)
  }
}

function crushedWindow(kit,plate,at){
  const c=cos(plate.yaw),s=sin(plate.yaw)
  const w=min(1.26,plate.w*.327),d=min(.73,plate.d*.31)
  const p=(u,v,h)=>at(plate.x+u*w*c-v*d*s,plate.z+u*w*s+v*d*c,h)
  for(const v of [-1,1]){
    const a=p(-1,v,.058),b=p(.53,v,.063)
    kit.rod(0x504e48,a,b,.044,.044,4)
    kit.rod(0x837868,b,p(1,v*.84,v>0?.16:.032),.044,.034,4)
  }
  for(const u of [-1,-.26,.57])kit.rod(0x4f5754,p(u,1,.055),p(u,-1,.055),.035,.033,4)
  kit.face(0x426269,p(-1,-1,.039),p(-.26,-1,.039),p(-.26,.24,.039))
  kit.face(0x75a0a5,p(-1,-1,.039),p(-.84,.53,.039),p(-1,1,.039))
  kit.face(0x45626a,p(-.26,1,.04),p(.54,1,.041),p(-.07,-.28,.04))
  kit.face(0x97bbbf,p(.56,1,.038),p(.09,.35,.04),p(.56,-.71,.038))
}

function fracturedEdge(kit,part,a,b,c,d,rand){
  const dx=b[0]-a[0],dz=b[2]-a[2],length=hypot(dx,dz)
  if(length<.32){
    kit.face(0x766c64,d,c,b,a)
    return
  }
  const p=(t,h,n)=>[a[0]+dx*t+dz*n/length,a[1]+(b[1]-a[1])*t-h,a[2]+dz*t-dx*n/length]
  const count=min(9,max(2,Math.round(length/.39)))
  let torn=p(0,.07,.003)
  for(let i=0;i<count;i++){
    const t=i/count,u=(i+1)/count
    const next=p(u,.045+.12*rand(),.008+.043*rand())
    const low=j=>[d[0]+dx*j,d[1]+(c[1]-d[1])*j,d[2]+dz*j]
    kit.face(part.beam?0x815942:0x87817a,p(t,0,0),p(u,0,0),next,torn,.73+rand()*.49)
    kit.face(0x6c625a,torn,next,low(u),low(t),.57+rand()*.44)
    if(length>.54&&rand()<.24){
      const v=(t+u)*.5,r=.15+rand()*.32
      const end=p(v,.13-r*.24,r)
      kit.rod(steel,p(v,.13,-.02),end,.016,.014,4)
      kit.rod(steel,end,p(v+(rand()-.5)*.31,-.08,r+.075),.014,.012,4)
    }
    torn=next
  }
}

function apron(kit,pile,rand){
  const {pts,x,z,grade,w}=pile
  const level=grade+.013+rand()*.009
  const center=[x,level,z]
  const rim=(i,scale)=>[x+(pts[i]-x)*scale,level,z+(pts[i+1]-z)*scale]
  for(let i=0,j=pts.length-2;i<pts.length;j=i,i+=2){
    const a=rim(i,1.28),b=rim(j,1.28)
    kit.face(0x504942,center,a,b,undefined,.76+rand()*.34)
    const toe=rim(i,1.32+rand()*.27)
    kit.face(0x75695c,a,toe,b)
    for(let n=0;n<min(8,w*1.74);n++){
      const t=rand(),reach=.79+rand()*.54
      const p=[x+((a[0]-x)*t+(b[0]-x)*(1-t))*reach,level,z+((a[2]-z)*t+(b[2]-z)*(1-t))*reach]
      scatter(kit,rand,p,.026+.163*rand())
    }
  }
}

export function crackedFloor(kit,slab,parts){
  for(const {pile,spall,x,z,w} of parts){
    if(!pile&&!spall)continue
    const rng=random(spotSeed(x*29,z*29))
    const y=slab.top+.008+rng()*.003
    for(let i=0;i<(pile?4:2);i++){
      const angle=(i+rng())*Math.PI*(pile?.5:1)
      const dx=cos(angle),dz=sin(angle),length=min(2.7,.26+w*.37+rng()*.92)
      const point=(u,v)=>[x+u*dx-v*dz,y,z+u*dz+v*dx]
      const within=p=>ringContains(slab.pts,p[0],p[2])
      let prev=w*.37,r=.024+rng()*.024,across=0
      for(let n=0;n<5;n++){
        const next=prev+length*(.1+rng()*.21),shift=across+(rng()-.5)*length*.164
        const a=point(prev,across-r),b=point(prev,across+r)
        const c=point(next,shift+r*.65),d=point(next,shift-r*.65)
        if(!within(a)||!within(b)||!within(c)||!within(d))break
        kit.face(0x393432,a,b,c,d,.65+rng()*.48)
        if(rng()>.72){
          const tip=point(next,shift+(rng()-.5)*.74)
          if(within(tip))kit.face(0x47403a,a,b,tip)
        }
        r*=.65;prev=next;across=shift
      }
    }
  }
}

export function wreckage(kit,part,plan,detail,fine){
  const {x,z,y,top,pts,w,d,plate,pile,variant}=part
  const rand=random(spotSeed(x*53,z*53)^floor(variant*32768))
  const at=(u,v,h=0)=>[u,top+riseAt(part,u,v)+h,v]
  const color=plate&&variant<.34?plan.style.color:concrete[floor(variant*concrete.length)]
  const center=at(x,z),lower=[x,y,z]
  if(fine&&(pile||part.spall)&&plan.levelSite)apron(kit,part,rand)
  for(let i=0,j=pts.length-2;i<pts.length;j=i,i+=2){
    const a=at(pts[j],pts[j+1]),b=at(pts[i],pts[i+1])
    const c=at(b[0],b[2],y-top),e=at(a[0],a[2],y-top)
    kit.face(color,center,b,a,undefined,plate?.97+rand()*.06:.69+rand()*.45)
    if(plate)kit.face(color,lower,e,c,undefined,.53)
    if(plate&&fine&&!part.spall)fracturedEdge(kit,part,a,b,c,e,rand)
    else kit.face(color,e,c,b,a,.47+rand()*.35)
    if(fine&&w>1.05){
      const shade=rand()
      if(plate&&shade>.72){
        const tip=at(x+(a[0]-x)*.32,z+(b[2]-z)*.32,.009)
        kit.face(0x3e3832,at(a[0],a[2],.01),tip,at(a[0]+(b[0]-a[0])*.045,a[2]+(b[2]-a[2])*.045,.01))
      }
      for(let j=0;j<min(pile?5:2,w*.94);j++){
        const t=rand(),reach=.26+.73*rand()
        const u=x+((a[0]-x)*t+(b[0]-x)*(1-t))*reach,v=z+((a[2]-z)*t+(b[2]-z)*(1-t))*reach
        scatter(kit,rand,at(u,v),(.033+rand()*.103)*(pile?1.46:.78),part)
      }
    }
  }
  if(plate&&detail&&plan.style.windows&&w>2.54&&d>1.22&&variant>.62)crushedWindow(kit,part,at)
}
