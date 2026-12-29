import {capProfile,drumTop,spireBase} from './cover.js'
import {turned,spill} from '../tang/carpentry.js'
import {P,lettering} from './finishes.js'
import {brackets,coffer,facadeBands,ribbon,spire} from './roofs.js'

const {PI,sin,cos,abs,max,round,ceil}=Math
const sides=[-1,1]

export function court(batch,site){
  const {w,d,height,x,z,y}=site,g=batch.facade(site)
  const nx=ceil(w/5.5),nz=ceil(d/5.5)
  const vertex=(i,j)=>{
    const u=w*(i/nx-.5),v=d*(j/nz-.5)
    return [u,height(x+u,z+v)-y,v]
  }
  const rim=(p,q)=>g.quad(P.plinth,[p[0],-2.45,p[2]],[q[0],-2.45,q[2]],q,p)
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
    const p=vertex(i,j+1),q=vertex(i+1,j+1),r=vertex(i+1,j),s=vertex(i,j)
    if(site.retained){
      if(!i)rim(s,p)
      if(!j)rim(s,r)
      if(i===nx-1)rim(r,q)
      if(j===nz-1)rim(p,q)
    }
    const edge=i===0||i===nx-1||j===0||j===nz-1
    g.quad(edge&&nx>6&&nz>4?P.edge:P.granite,p,q,r,s)
  }
}

export function floor(batch,site){
  const {w,d,finish}=site,g=batch.facade(site)
  g.box(0,-5,0,w,4.945,d,P.plinth)
  g.floor(-w/2,-d/2,w/2,d/2,0,P[finish])
  g.box(0,-.074,0,w+.006,.066,d+.006,P.stone)
  g.box(0,-.272,0,w+.122,.24,d+.122,P.plinth)
}

export function steps(batch,site){
  const g=batch.facade(site)
  const {w,d,count,rise}=site,r=w*.5,len=d/count
  const {lit,posts,postHeight}=site
  for(let i=0;i<count;i++){
    const v=-d/2+i*len,y=-i*rise
    g.floor(-r,v,r,v+len,y,P.granite)
    g.wall(-r,y-rise,r,y,v+len,P.plinth)
    if(batch.level>=1){
      g.floor(-r,v+len-.047,r,v+len,y+.006,P.alabaster)
      if(lit){
        g.floor(-1.9,v,1.9,v+len,y+.012,P.alabaster)
        g.floor(-1.74,v,1.74,v+len,y+.017,P.stone)
      }
    }
  }
  for(const s of sides){
    const side=batch.facade(site,s)
    side.beam(-s*d/2,-1.35,s*d/2,-count*rise-1.35,r,1.42,.27,P.stone)
    const x=s*(r-.142)
    const rail=(t,dY)=>[x,-t*count*rise+dY,(t-.5)*d]
    const a=rail(0,.16),b=rail(1,.16)
    g.rod(a,b,.25,P.stone,6)
    g.rod(rail(0,.915),rail(1,.915),.1,P.alabaster,8)
    if(batch.level<1)continue
    const n=posts
    for(let i=0;i<=n;i++){
      const t=i/n,[x,y,z]=rail(t,.072)
      const h=postHeight
      g.box(x,y-.15,z,.3,h,.31,P.alabaster)
      if(lit){
        g.box(x,y+.15,z,.425,.12,.426,P.plinth)
        g.box(x,y+.274,z,.356,h-.57,.356,P.stone)
        g.box(x,y+h-.31,z,.418,.15,.419,P.plinth)
      }
      g.box(x,y+h-.16,z,.38,.14,.38,P.plinth)
      if(lit){
        g.box(x,y+h-.012,z,.39,.22,.39,P.lamp)
        g.box(x,y+h+.196,z,.56,.075,.56,P.stone)
      }
    }
    for(let i=0;i<n*4;i++){
      const t=(i+.5)/(4*n)
      g.rod(rail(t,.23),rail(t,.86),.051,P.plinth,4,.051,false)
    }
  }
}

export function wall(batch,site){
  const {w,d,h,recess}=site,g=batch.facade(site)
  g.box(0,-2.3,0,w,h+2.3,d,P.alabaster)
  if(batch.level<0)return
  const r=w*.5,z=d*.5
  g.box(0,0,z,w,.43,.24,P.plinth)
  g.box(0,h-.5,z,w,.52,.4,P.joint)
  if(recess){
    g.wall(-r+.25,.72,r-.25,h-.85,z+.015,P.screen,[0,0,w*4,h*4])
    facadeBands(g,w,z+.05,.69,h-.78)
  }
  if(batch.level<1)return
  g.wall(-r,.05,r,h-.06,-z-.019,P.sandstone)
  g.box(0,.062,-z-.046,w,.28,.154,P.bronze)
}

export function pillar(batch,site){
  const g=batch.facade(site),{w,h}=site,r=w/2
  const n=batch.level>1?12:7
  g.rod([0,0,0],[0,h,0],r,P.stone,n,r*.93,false)
  if(batch.level<1)return
  turned(g,0,0,0,[[0,r*1.41],[.14,r*1.41],[.24,r*1.14],[.27,r*1.07]],P.plinth,n)
  g.box(0,h-.4,0,w*1.84,.46,w*1.84,P.stone)
  if(batch.level===2){
    turned(g,0,0,0,[[.145,r*1.19],[.19,r*1.245],[.22,r*1.18],[.335,r]],P.alabaster,n)
    g.box(0,h-.62,0,w*1.24,.23,w*1.24,P.joint)
  }
}

export function gate(batch,site){
  const {w,h,gap}=site,g=batch.facade(site)
  const r=w*.5,a=gap*.5,city=site.x<0
  const panes=city?P.turquoise:P.windows
  const frame=city?P.steel:P.copper
  const bays=round((r-a)/(w>30?2.25:1.19))
  for(const s of sides){
    const p=s*a,q=s*r
    g.wall(p,0,q,3.32,.01,panes,[0,0,bays,1])
    if(batch.level<0)continue
    for(let i=0;i<=bays;i++){
      const x=p+(q-p)*i/bays
      g.box(x,0,0,i?.075:.18,3.32,.28,frame)
    }
    g.box(p,0,0,.24,3.42,.38,frame)
    if(batch.level===2)g.box((p+q)*.5,1.28,.12,r-a,.067,.045,P.foil)
  }
  if(w>30)for(const s of sides)g.wall(s*a,1.27,s*r,1.415,.15,P.red)
  g.wall(-r,3.32,r,h,0,panes,[0,0,bays*2+3,city?2:1])
  g.box(0,3.28,0,w,.19,.31,frame)
  g.box(0,h-.34,0,w,.35,.61,P.plinth)
  if(batch.level<0)return
  for(let i=0;i<=2*bays+3;i++){
    const x=-r+i*w/(2*bays+3)
    g.box(x,3.32,0,.081,h-3.32,.24,frame)
  }
  if(!city&&w<25){
    g.wall(-r,5.1,r,h-.32,.158,P.screen,[0,0,w*6,7])
    for(const s of sides){
      g.box(s*2.715,.1,0,.32,h-.15,.65,P.stone)
      g.box(s*6.92,.1,0,.32,h-.15,.65,P.stone)
    }
  }
  if(city){
    const width=16.65
    g.box(0,4.18,.486,width,.941,.12,P.red)
    lettering(g,'city',0,4.237,.567,width-.32,.822,P.foil)
    g.box(0,4.12,.486,width+.03,.051,.119,P.copper)
    for(const s of sides){
      g.box(4.85*s,.14,.17,.27,h-.2,.48,P.turquoise)
      g.box((gap*.5+.14)*s,.043,.26,.15,3.2,.49,P.bronze)
      if(batch.level===2)for(const x of [3.28,6.47,9.58]){
        g.box(x*s,.856,.197,.034,1.17,.102,P.steel)
        g.box(x*s,.914,.23,.137,.063,.081,P.steel)
        g.box(x*s,1.93,.23,.137,.063,.081,P.steel)
      }
    }
  }
  g.box(0,3.26,0,gap,.04,.24,P.light)
  if(batch.level===2){
    for(const s of sides)spill(g,s*(a+.32),.3,7.5,.78)
  }
}

export function entry(batch,site){
  const g=batch.facade(site)
  g.box(0,7.23,0,26.86,1.57,17.88,P.soffit)
  g.box(0,6.84,0,23.92,.55,15.66,P.joint)
  if(batch.level<0)return
  coffer(g,26.86,17.88,7.19)
  for(const i of [0,2]){
    const side=batch.facade(site,i)
    side.box(0,6.46,7.41,23.74,.43,.83,P.joint)
    side.box(0,6.36,7.83,23.82,.146,.267,P.stone)
    side.box(0,6.529,7.84,23.83,.167,.154,P.bronze)
    side.box(0,6.719,7.84,23.86,.072,.169,P.plinth)
    side.box(0,7.94,8.72,27.18,.15,1.87,P.joint)
    side.box(0,6.34,7.41,23.79,.121,1.04,P.granite)
    side.box(0,7.9,8.72,27.1,.31,1.35,P.plinth)
    side.box(0,8.18,9.23,27.46,.17,1.471,P.stone)
    side.box(0,8.33,9.74,27.88,.24,.87,P.joint)
    for(const s of sides)for(const x of [2.35,6.92,10.57]){
      brackets(side,x*s,6.53,7.52,1.24)
      side.box(x*s,6.22,7.41,1.03,.24,1.13,P.stone)
      side.box(x*s,7.72,8.35,1.83,.199,1.89,P.stone)
      side.box(x*s,7.541,8.53,1.16,.176,1.01,P.plinth)
      side.box(x*s,6.923,7.9,.36,.693,.84,P.joint)
      if(batch.level===2){
        for(const k of sides){
          side.box(x*s+.842*k,7.3,8.195,.521,.176,.619,P.stone)
          side.box(x*s+.842*k,7.47,8.29,.31,.185,.793,P.plinth)
        }
      }
      side.box(x*s,6.19,7.41,.79,.115,.82,P.joint)
    }
    if(batch.level===2)for(let k=-35;k<=35;k++){
      const x=k*.37
      const y=8.123+.29*(x/13)**8
      side.box(x,y,10.26,.163,.169,2.23,P.soffit)
      side.wall(x-.072,y+.013,x+.072,y+.156,11.382,P.stone)
    }
  }
}

export function rail(batch,site){
  const g=batch.facade(site),w=site.w,n=ceil(w/2.11)
  g.box(0,.02,0,w,.16,.33,P.stone)
  g.box(0,.77,0,w,.147,.18,P.alabaster)
  if(batch.level<1)return
  for(let i=0;i<=n;i++){
    const x=w*(i/n-.5)
    g.box(x,.18,0,.21,.94,.21,P.alabaster)
    g.box(x,1.06,0,.28,.12,.28,P.stone)
    if(i===n||batch.level<2)continue
    for(let k=1;k<=5;k++)g.box(x+k*w/(6*n),.18,0,.065,.61,.102,P.stone)
  }
}

export function hall(batch,site){
  const g=batch.facade(site)
  g.box(0,13.24,0,65.7,1.23,32.81,P.stone)
  for(const i of [0,1,2,3]){
    const face=batch.facade(site,i)
    const w=i%2?35.92:76.87
    face.box(0,6.1,i%2?35.62:17.01,w,7.21,i%2?5.616:1.96,P.stone)
  }
  g.box(0,6.29,20.9,66.3,.91,6.21,P.soffit)
  if(batch.level<0)return
  for(const i of [0,2]){
    const face=batch.facade(site,i)
    face.box(0,10.16,17.91,67.33,.31,.42,P.plinth)
    face.box(0,12.42,18.07,67.88,.31,.45,P.stone)
    for(const s of sides)for(const x of [3.4,10.2,17,23.8,30.6]){
      face.box(s*x,9.3,17.98,.64,3.07,.62,P.stone)
      brackets(face,x*s,12.24,18.14,1.17)
      brackets(face,x*s,5.35,i===0?21.93:17.73,1.04)
    }
  }
  coffer(g,76.85,35.85,13.19)
}

export function wing(batch,site){
  const g=batch.facade(site)
  g.box(0,7.2,0,41.96,.51,102.1,P.stone)
  for(const k of sides){
    const tower={...site,z:site.z+k*58.56}
    g.box(0,7.22,58.56*k,33.28,6.58,30.05,P.stone)
    if(batch.level<0)continue
    for(const i of [0,1,2,3]){
      const face=batch.facade(tower,i)
      const w=i%2?29.83:32.85,d=i%2?16.68:16.14
      ribbon(face,w,d,11.02)
      facadeBands(face,w,d+.04,10.67,13.53)
    }
    const end=batch.facade(site,k>0?0:2)
    facadeBands(end,26.9,74.7,.5,7.4)
    for(let i=-3;i<=3;i++){
      end.wall(i*3.79-1.54,1.4,i*3.79+1.54,6.88,74.677,P.screen,[0,0,17,28])
    }
    const side=batch.facade(site,k)
    facadeBands(side,101.4,21.02,.33,7.11)
  }
  if(batch.level>=1)coffer(g,41.8,142.9,7.18)
}

export function treasury(batch,site){
  const g=batch.facade(site)
  g.box(0,7.4,0,66.34,1.07,66.16,P.plinth)
  g.box(0,12.92,0,43.14,.26,43.1,P.tin)
  g.box(0,13.08,0,29,.42,27.78,P.stone)
  if(batch.level>=1)coffer(g,66.28,65.8,7.36)
}

export function annex(batch,site){
  const g=batch.facade(site),{w,d,h}=site
  g.box(0,-3.3,0,w,h+3.3,d,P.stone)
  if(batch.level<0)return
  for(const k of [0,2])ribbon(batch.facade(site,k),w-.54,d*.5+.05,h-3.18)
}

export function link(batch,site){
  const g=batch.facade(site),{w,d,h}=site
  g.box(0,-2.43,0,w,h+2.49,d,P.alabaster)
  if(batch.level<0||w<16)return
  for(const i of [0,2]){
    const front=batch.facade(site,i)
    front.wall(-w*.48,.58,w*.48,h-.43,d/2+.012,P.screen,[0,0,94,25])
    front.box(0,1.06,d/2+.275,12.46,2.66,.13,P.red)
    front.wall(-6.1,1.15,6.1,3.63,d/2+.35,P.velvet)
    const name=site.x<699?'gallery':'treasures'
    lettering(front,name,0,1.98,d/2+.366,9.35,1.06,P.foil)
    facadeBands(front,w,d/2,.26,h-.18)
  }
}

function transom(g){
  g.box(0,10.38,24.46,21.02,1.334,.31,P.plinth)
  g.wall(-10.276,10.49,10.276,11.59,24.643,P.turquoise,[0,0,14,1])
  for(const y of [10.401,11.521]){
    g.box(0,y,24.819,21.452,.132,.46,P.joint)
    g.box(0,y+.036,25.018,21.324,.046,.09,P.alabaster)
  }
  if(g.level<1)return
  for(let k=-11;k<=11;k++){
    const x=k*.873
    for(const s of sides){
      g.beam(x,10.532,x+s*.436,11.013,24.772,.052,.086,P.copper)
      g.beam(x,11.476,x+s*.436,11.013,24.772,.052,.086,P.copper)
    }
    g.box(x,10.881,24.775,.239,.247,.135,P.bronze)
    g.box(x,10.927,24.864,.14,.146,.039,P.stone)
  }
}

export function rotunda(batch,site){
  const g=batch.facade(site)
  g.box(0,6.69,31.16,28.1,.426,6.86,P.soffit)
  g.box(0,7.08,32.18,29.51,.28,6.42,P.joint)
  g.box(0,7.31,32.28,29.85,.18,6.83,P.stone)
  for(const i of [0,1,2,3]){
    const side=batch.facade(site,i)
    side.box(0,8.32,22.81,45.83,4.32,.61,P.plinth)
    side.box(0,11.83,23.49,48.1,.37,2.37,P.joint)
    side.box(0,12.14,23.8,48.62,.41,2.86,P.soffit)
    side.box(0,13.37,13.62,32.4,.24,5.3,P.joint)
  }
  for(const s of sides)for(const k of sides){
    const corner={...site,x:site.x+s*20.44,z:site.z+k*20.44}
    const top=batch.facade(corner)
    top.box(0,12.98,0,6.47,2.21,6.47,P.windows)
    if(batch.level>=0)for(const i of sides)for(const j of sides){
      top.box(i*3.47,12.61,j*3.47,.45,2.49,.45,P.stone)
    }
  }
  const n=batch.level<0?16:batch.level===2?64:32
  turned(g,0,drumTop-.92,0,[[0,12.48],[.41,15.72],[.92,15.72]],P.plinth,n)
  turned(g,0,drumTop,0,capProfile,P.tin,n)
  spire(g,spireBase,.79,1.51)
  const pt=(a,r,h)=>[sin(a)*r,h,cos(a)*r]
  for(let i=0;i<n;i++){
    const a=2*PI*i/n,b=2*PI*(i+1)/n
    g.quad(P.turquoise,pt(a,12.45,13.4),pt(b,12.45,13.4),pt(b,12.45,drumTop-.88),pt(a,12.45,drumTop-.88),[0,0,1,3])
    if(batch.level<1)continue
    if(batch.level===2)for(let j=1;j<capProfile.length-1;j++){
      const [h,r]=capProfile[j-1],[v,t]=capProfile[j]
      g.rod(pt(a,r,h+drumTop+.037),pt(a,t,v+drumTop+.037),.033,P.rolled,4,.029,false)
    }
    g.rod(pt(a,12.471,13.35),pt(a,12.471,drumTop-.83),.061,P.bronze,4,.061,false)
    const square=t=>pt(t,11.16/max(abs(sin(t)),abs(cos(t))),6.4)
    g.quad(P.sandstone,square(a),square(b),pt(b,10.78,7.64),pt(a,10.78,7.64))
    g.quad(P.ceiling,pt(a,10.78,7.64),pt(b,10.78,7.64),pt(b,11.04,13.65),pt(a,11.04,13.65),[0,0,1,5])
    g.rod(pt(a,10.71,7.58),pt(a,11.05,13.68),.092,P.brass,5,.092,false)
    g.quad(P.sandstone,pt(a,11,13.62),pt(b,11,13.62),pt(b,12.47,13.55),pt(a,12.47,13.55))
    g.quad(P.ceiling,pt(a,12.51,drumTop-.94),pt(b,12.51,drumTop-.94),pt(b,.01,drumTop-.189),pt(a,.01,drumTop-.189))
    g.rod(pt(a,12.5,drumTop-.97),pt(a,.27,drumTop-.24),.064,P.relief,4,.064,false)
  }
  if(batch.level<0)return
  turned(g,0,drumTop-1.06,0,[[0,12.51],[.29,12.71],[.52,15.69]],P.bronze,n)
  turned(g,0,15.74,0,[[0,12.55],[.116,12.55]],P.bronze,n)
  for(const i of [0,1,2,3]){
    const face=batch.facade(site,i)
    if(i===0)transom(face)
    face.box(0,8.71,24.14,48.38,1.42,.51,P.stone)
    face.box(0,10.09,24.28,48.69,.139,.936,P.joint)
    face.box(0,10.24,24.13,32.36,1.53,.51,P.stone)
    face.box(0,11.87,24.44,48.89,.15,.982,P.plinth)
    face.box(0,12.27,24.68,49.54,.27,.61,P.plinth)
    face.box(0,12.43,25.13,50.85,.117,.84,P.joint)
    if(batch.level>=1)for(let j=-12;j<=12;j++){
      const x=j*1.939
      face.box(x,11.783,24.38,.483,.271,.891,P.plinth)
      face.box(x,12.049,24.63,1.275,.161,.846,P.stone)
    }
    for(const s of sides)for(const v of [16.21,20.06,23.96])face.box(s*v,10.18,24,.431,1.74,.831,P.stone)
    for(const s of sides){
      face.wall(s*16.25,10.19,s*23.76,11.86,23.18,P.turquoise,[0,0,4,1])
      face.box(s*20.365,10.18,23.626,7.66,.089,1.46,P.joint)
    }
  }
  if(batch.level<1)return
  for(const s of sides){
    const xsite={...site,x:site.x+s*20.625}
    const zsite={...site,z:site.z+s*20.625}
    coffer(batch.facade(xsite),22.25,19,6.4)
    coffer(batch.facade(zsite),19,60.25,6.4)
  }
  for(const [y,r,h,p] of [[7.74,10.72,.12,P.light],[13.26,10.97,.12,P.light],[drumTop-1.15,12.41,.16,P.linear],[drumTop-.59,5.89,.14,P.brass]]){
    turned(g,0,y,0,[[0,r],[h,r]],p,n)
  }
}
