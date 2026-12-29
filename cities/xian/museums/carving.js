import {P,lettering} from './finishes.js'

const {sin,cos,PI,ceil}=Math
const sides=[-1,1]

// Cross sections can taper and shift to follow a muzzle, joint or tail.
// Each row is [height, centre X, centre Z, radius X, radius Z].
export function carve(g,rows,p,n=8){
  let last,prev
  for(const [k,[y,x,z,w,d]] of rows.entries()){
    const ring=[],normals=[]
    const low=rows[Math.max(0,k-1)],high=rows[Math.min(k+1,rows.length-1)]
    const dy=high[0]-low[0]
    for(let i=0;i<n;i++){
      const a=2*PI*i/n
      const c=cos(a),s=sin(a)
      ring.push([x+w*c,y,z+d*s])
      if(w+d<1e-7){
        normals.push([0,k?1:-1,0])
        continue
      }
      const dx=high[1]-low[1]+c*(high[3]-low[3])
      const dz=high[2]-low[2]+s*(high[4]-low[4])
      const u=dy*d*c,v=-dx*d*c-dz*w*s,t=dy*w*s
      const len=Math.hypot(u,v,t)||1
      normals.push([u/len,v/len,t/len])
    }
    if(last)for(let i=0;i<n;i++){
      const j=(i+1)%n
      g.quad(p,last[i],ring[i],ring[j],last[j],undefined,null,[prev[i],normals[i],normals[j],prev[j]])
    }
    last=ring
    prev=normals
  }
}

export function lobe(g,x,y,z,w,h,d,p,n=8){
  const rows=[],m=ceil(n*.5)
  for(let i=0;i<=m;i++){
    const a=PI*(i/m-.5),r=cos(a)
    rows.push([y+sin(a)*h,x,z,w*r,d*r])
  }
  carve(g,rows,p,n)
}

function curl(g,x,y,z,r,nx,nz){
  const step=10
  let last
  for(let i=0;i<=step;i++){
    const u=i/step,a=u*PI*3,k=r*(1.04-u*.78),dx=cos(a)*k
    const point=[x+nz*dx+nx*u*r*.274,y+sin(a)*k,z-nx*dx+nz*u*r*.274]
    if(last)g.rod(last,point,r*.18,P.stoneLion,4,r*.19,false)
    last=point
  }
}

// Walking guardian in the entrance hall, modelled after the stone lion
// from Shunling. The mouth and exposed curling mane face the south door.
export function lion(batch,site){
  const g=batch.facade(site),p=P.stoneLion
  g.box(0,.016,0,6.34,.31,6.35,P.ink)
  g.box(0,.326,0,5.98,.027,5.98,P.slip)
  g.box(0,.353,0,2.61,.27,4.68,p)
  g.box(0,.622,0,2.38,.069,4.49,p)
  if(batch.level<2)return
  for(let i=0;i<4;i++){
    const side=batch.facade(site,i)
    for(const x of [-3,-1,1]){
      side.rod([x,.327,3],[x,.95,3],.039,P.brass,6)
      lobe(side,x,.962,3,.079,.079,.079,P.brass,6)
      const rope=t=>[x+t*2,.912-.28*4*t*(1-t),3]
      for(let j=0;j<5;j++)side.rod(rope(j*.2),rope((j+1)*.2),.025,P.relief,5,.025,false)
    }
  }
  g.box(0,.409,3.084,1.43,.485,.072,P.panel)
  lettering(g,'lion',0,.51,3.134,1.34,.26)
  lobe(g,0,2.32,-.24,.848,.802,1.61,p,16)
  lobe(g,0,2.45,.73,.94,.989,.976,p,16)
  lobe(g,0,2.31,-1.21,.78,.82,.713,p,14)
  for(const s of sides){
    const x=s*.581
    const z=s>0?1.28:.931
    lobe(g,x,2.195,.757,.47,.76,.614,p,12)
    carve(g,[[.729,x,z,.293,.37],[1.018,x,z-.043,.276,.319],[1.712,x,.93,.335,.382],
      [2.285,x,.817,.441,.52]],p,12)
    lobe(g,x,2.077,-1.276,.41,.782,.58,p,12)
    const v=s>0?-1.52:-1.24
    carve(g,[[.729,x,v,.294,.313],[1.29,x,-1.53,.284,.335],[1.65,x,-1.37,.38,.422],
      [2.196,x,-1.217,.37,.42]],p,10)
    for(const a of [z,v]){
      lobe(g,x,.913,a+.174,.399,.266,.467,p,12)
      for(let i=-1;i<=1;i++)lobe(g,x+i*.226,.832,a+.451,.144,.148,.22,p)
    }
  }
  carve(g,[[1.12,0,-2.09,.16,.12],[1.59,.17,-2.033,.192,.174],
    [2.32,.08,-1.908,.123,.127],[2.89,.038,-1.58,.147,.116]],p)
  carve(g,[[2.49,0,.59,.86,.796],[3.28,0,.715,.872,.85],
    [3.75,0,.972,.779,.883],[4.15,0,1.01,.653,.712]],p,16)
  lobe(g,0,3.765,.626,.932,.871,.983,p,16)
  lobe(g,0,3.867,1.117,.856,.806,.782,p,16)
  lobe(g,0,3.626,1.73,.629,.297,.523,p,14)
  lobe(g,0,3.169,1.643,.545,.212,.405,p,14)
  lobe(g,0,3.39,1.766,.534,.152,.31,P.ink,12)
  lobe(g,0,3.798,2.098,.318,.194,.178,P.joint,12)
  for(const s of sides){
    lobe(g,s*.491,3.622,1.59,.316,.425,.262,p,12)
    lobe(g,s*.686,4.382,1.014,.258,.232,.27,p,10)
    lobe(g,s*.744,4.41,1.148,.162,.126,.194,P.joint,10)
    lobe(g,s*.311,3.742,1.943,.324,.211,.244,p,10)
    lobe(g,s*.373,4.038,1.744,.216,.173,.104,P.joint)
    lobe(g,s*.358,4.037,1.809,.154,.138,.103,p,10)
    g.rod([s*.046,4.213,1.848],[s*.46,4.266,1.718],.083,p,8,.121)
    g.rod([s*.46,4.266,1.718],[s*.71,4.175,1.548],.121,p,8,.061)
    g.rod([s*.43,3.573,1.988],[s*.406,3.422,2.009],.061,p,7,.03)
    for(let i=0;i<4;i++){
      const z=.282*i+.164
      for(let j=0;j<4;j++){
        const y=3.115+j*.333+i*.054
        const x=s*(.886-.125*(j-1.57)**2-.054*(i-1.5)**2)
        curl(g,x,y,z,.173,s,0)
      }
    }
    curl(g,s*.536,4.32,1.571,.172,s*.42,.92)
    curl(g,s*.58,3.387,1.843,.134,s*.22,.975)
    curl(g,s*.159,3.107,2.011,.146,s*.31,.95)
  }
  for(let i=-2;i<=2;i++)g.rod([i*.084,3.159,1.999],[i*.06,2.88,1.672],.072,p,5,.047)
}

export function winged(batch,site){
  const g=batch.facade(site),p=P.plinth
  g.box(0,-.22,0,1.48,.56,3.52,P.stone)
  g.box(0,.34,.02,1.02,.37,2.83,p)
  g.box(0,.68,0,.723,.85,2.115,p)
  lobe(g,0,1.68,-.16,.586,.676,1.221,p,12)
  carve(g,[[1.26,0,.67,.371,.28],[1.94,0,.686,.536,.698],
    [2.76,0,1.014,.346,.368],[3.084,0,1.172,.206,.25]],p,12)
  g.rod([0,2.82,1.24],[0,2.22,1.837],.341,p,11,.195)
  for(const s of sides){
    g.rod([s*.178,2.913,1.19],[s*.231,3.203,1.16],.083,p,6,.018)
    lobe(g,s*.302,2.74,1.428,.065,.075,.085,P.joint)
    for(const z of [-.979,.97])g.rod([s*.297,.572,z],[s*.281,1.689,z*.78],.168,p,8,.226)
    for(let i=0;i<4;i++){
      const y=1.54+i*.156
      g.rod([s*.445,y,.822],[s*.56,y+.429,-.034],.156,p,7,.134)
      g.rod([s*.56,y+.429,-.034],[s*.443,y+.852,-.147],.134,p,7,.047)
    }
  }
}
