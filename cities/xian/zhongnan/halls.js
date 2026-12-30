import {P,tablet} from './finishes.js'
import {roof,barrelRoof,pointedRoof} from './roofs.js'

const {min,max,round}=Math
const shade=[.84,.87,.68,.61]
const under=[.48,.48,.34,.34]

export function sign(f,name,w,h,y,v){
  // From across the saddle a gold backing 4 mm behind the lettering
  // shares depth samples with it. Keep the gold only on the four edges.
  f.box(0,y-.095,v-.112,w+.2,h+.19,.114,P.oxblood)
  for(const k of [-1,1]){
    if(f.level>0)f.box(k*w*.35,y+.4*h,v-.265,.086,.061,.238,P.dark)
    f.box(k*(w+.041)*.5,y,v+.019,.041,h,.15,P.gilt)
    f.box(0,y+(k>0?h:-.041),v+.019,w+.082,.041,.15,P.gilt)
  }
  f.wall(-w*.5,y,w*.5,y+h,v+.094,tablet(name),[.006,.008,.994,.992])
}

// Painted bracket arms we see from beside the column, beneath the eave.
function bracket(f,x,y,z,r){
  const block=(u,v,w,h,d,depth,p)=>f.box(x+u*r,y+v*r,z+d*r,w*r,h*r,depth*r,p)
  block(0,-.46,.47,.21,.17,.38,P.blue)
  block(0,-.33,.93,.16,.27,.24,P.teal)
  block(0,-.29,.19,.17,.42,.89,P.rust)
  block(0,-.184,.28,.26,.821,.34,P.blue)
  if(f.level<2)return
  for(const s of [-1,1]){
    block(s*.44,-.247,.221,.16,.29,.26,P.roll)
    block(s*.44,-.188,.16,.181,.5,.68,P.teal)
  }
  block(0,-.1,1.34,.16,.79,.22,P.teal)
  block(0,-.028,1.42,.064,.88,.092,P.roll)
  block(0,-.14,.115,.103,.991,.019,P.gilt)
}

function cornice(f,w,h,z,n,r){
  const beam=h-r*.84,span=w/n
  f.box(0,beam,z,w+.4*r,.447*r,.31*r,P.blue)
  f.wall(-w*.5,beam+.012,w*.5,beam+.426*r,z+.16*r,
    P.frieze,[0,0,max(n,round(w/(2.36*r))),1],[.92,.92,.83,.8])
  f.box(0,beam-.059*r,z,w+.16*r,.057*r,.256*r,P.rust)
  if(f.level<1)return
  f.box(0,beam,z+.124*r,w+.44*r,.035*r,.092*r,P.gilt)
  for(let i=0;i<=n;i++){
    const x=span*i-w*.5
    bracket(f,x,h,z,r)
    if(i<n&&span>1.53*r)bracket(f,x+span*.5,h,z,r*.72)
  }
}

function pillar(f,x,z,h,r){
  if(f.level<1){
    f.box(x,0,z,r*2,h,r*2,P.scarlet)
    return
  }
  const part=(lo,hi,a,b,p)=>f.rod([x,lo,z],[x,hi,z],a*r,p,9,b*r,false)
  f.box(x,0,z,r*2.79,.135,r*2.79,P.stone)
  part(.13,.22,1.42,1.32,P.cream)
  part(.22,.29,1.26,1.04,P.stone)
  part(.29,h-.59,1.04,.95,P.scarlet)
  part(h-.59,h-.51,.99,1.01,P.gilt)
  part(h-.51,h,1,1.21,P.teal)
  if(f.level===2)part(.27,.34,1.23,1.14,P.edge)
}

function shutter(f,x,w,z,h,entry){
  const bottom=entry?.81:.69,top=h-.13
  const spacing=w/4
  if(f.level<1){
    f.wall(x-w*.5,bottom,x+w*.5,top,z,P.lattice,[0,0,1.6,2.4],shade)
    return
  }
  f.box(x,.09,z+.028,w,.6,.141,entry?P.rust:P.cream)
  f.box(x,bottom-.087,z+.058,w,.097,.172,entry?P.oxblood:P.scarlet)
  for(let i=0;i<4;i++){
    const u=x+w*(i/4-.5),a=u+.072,b=u+spacing-.072
    f.wall(a,bottom,b,top,z+.026,P.lattice,[0,0,.6,2.4],shade)
    f.box(u+.021,bottom,z+.046,.113,top-bottom,.135,P.scarlet)
    if(f.level===2){
      f.wall(a-.032,bottom,b+.015,bottom+.109,z+.056,P.vine)
      f.wall(a-.032,top-.103,b+.015,top,z+.056,P.vine)
      if(entry)f.box(u+spacing*.5,.194,z+.101,spacing*.74,.37,.057,P.oxblood)
    }
  }
  if(entry&&f.level===2)for(const k of [-1,1]){
    f.rod([x+.125*k,.973,z+.038],[x+.125*k,.973,z+.189],.04,P.gilt)
  }
}

function opening(f,w,z,h,door){
  const gap=door*.5
  for(const k of [-1,1]){
    const x=k*(w+door)*.25
    f.box(x,0,z-.16,(w-door)*.5,h,.32,P.oxblood)
    f.box(gap*k,0,z,.123,h,.42,P.larch)
    if(f.level>=1){
      const u=k*(gap-.045)
      f.box(u,0,z-.63,.098,h-.87,1.207,P.scarlet)
      f.box(u,0,z-.63,.136,.191,1.241,P.oxblood)
    }
  }
  f.box(0,h-.87,z-.16,door,.87,.32,P.oxblood)
}

export function hall(batch,site){
  const {w,d,h,rise,bays,glaze,overhang,skirt,door}=site
  const r=min(1,h*.274)
  const barrel=glaze==='barrel',simple=glaze==='plain'
  const head=h-(simple?.26:.89*r)
  for(let i=0;i<4;i++){
    const f=batch.facade(site,i),span=f.frame.w,z=f.frame.d*.5
    const n=i%2?max(1,round(span/3.08)):bays
    const wall=site.aged?P.marl:i&&site.plaster?P.cream:P.rust
    if(skirt)f.wall(-span*.5,h,span*.5,h+rise,z,P.oxblood,undefined,under)
    if(i===0&&door)opening(f,w,z,h,door)
    else f.wall(-span*.5,0,span*.5,h,z,wall,[0,0,span,h],shade)
    if(simple&&i%2){
      f.quad(site.aged?P.marl:P.rust,[-span/2,h,z],[span/2,h,z],[0,h+rise,z],[0,h+rise,z],
        [0,0,span,0,span*.5,rise,span*.5,rise],under)
    }
    if(f.level<0)continue
    if(!i&&!barrel){
      for(let j=0;j<n;j++){
        if(door&&j===(n-1)*.5)continue
        const x=span*((j+.5)/n-.5)
        shutter(f,x,span/n-.32*r,z+.021,head,j===(n-1)*.5)
      }
      if(site.sign)sign(f,site.sign,min(2.45,span/n-.28),.69,h-.973,z+.371)
    }
    if(site.aged){
      f.wall(-span/2,0,span/2,.43,z+.017,P.wall,[0,0,span,.43])
      f.box(0,h-.19,z,span,.148,.19,P.larch)
    }else for(let j=0;j<=n;j++){
      if(i%2&&(j===0||j===n))continue
      pillar(f,span*(j/n-.5),z,h-.36*r,.196*r)
    }
    if(!simple)cornice(f,span,h,z,n,r)
  }
  const f=batch.facade(site)
  if(!skirt)f.floor(-w*.5,-d*.5,w*.5,d*.5,h-.186,P.larch,undefined,under)
  if(barrel)return barrelRoof(f,site)
  roof(batch,site,w+2*overhang,d+2*overhang,h,rise,glaze,skirt)
}

export function shelter(batch,site){
  const {w,d,h,rise,hip}=site
  for(let i=0;i<4;i++){
    const f=batch.facade(site,i),span=f.frame.w,v=f.frame.d*.5
    pillar(f,-span*.5,v,h,.135)
    if(f.level>=0)cornice(f,span,h+.302,v,1,.622)
  }
  const f=batch.facade(site)
  if(hip){
    f.floor(-w*.5,-d*.5,w*.5,d*.5,h,P.rust)
    pointedRoof(f,6,w*.91,h+.162,rise,P.gold)
    return
  }
  roof(batch,site,w+1.21,d+1.87,h+.21,rise,'gold')
  roof(batch,site,w+.84,d+1.14,h+.704,rise,'gold')
}

export function screen(f){
  f.box(0,0,0,13.7,5.57,.26,P.oxblood)
  for(let i=-3;i<=3;i++){
    const u=i*1.86
    f.wall(u-.78,.49,u+.78,3.75,-.14,P.shutter,[0,0,1,2],under)
    f.box(u+.925,0,-.14,.23,5.5,.233,P.rust)
    f.box(u,.22,-.14,1.86,.24,.19,P.larch)
  }
  f.wall(-6.85,3.76,6.85,4.29,-.17,P.frieze,[0,0,7,1])
}

export function drum(f){
  f.rod([0,0,0],[0,5.54,0],.821,P.rust,18)
  if(f.level<1)return
  for(let i=0;i<=7;i++){
    const h=i*.77
    f.rod([0,h,0],[0,h+.061,0],.874,i&&i<7?P.bronze:P.gilt,18)
  }
}

export function gazebo(f,{r,h,rise}){
  const {PI,sin,cos}=Math
  const at=(i,y,k=1)=>[r*k*cos(i*PI/3),y,r*k*sin(i*PI/3)]
  for(let i=0;i<6;i++){
    f.rod(at(i,0),at(i,.36),.294,P.stone,8,.24)
    f.rod(at(i,.351),at(i,h),.152,P.cream,8,.132)
    f.rod(at(i,h-.327),at(i,h-.18),.185,P.stone,8,.251)
    f.rod(at(i,h-.178),at(i+1,h-.178),.196,P.cream,6)
    if(f.level<0)continue
    for(const k of [-1,1]){
      f.rod(at(i,h-.94),at(i+.31*k,h-.24),.059,P.cream,5)
      f.rod(at(i,h-.44),at(i,h,.673),.12,P.stone,5)
    }
  }
  pointedRoof(f,6,r+1.45,h,rise)
}
