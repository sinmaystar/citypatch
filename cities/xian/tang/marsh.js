import {paint} from '../heritage/finishes.js'

const {sin,cos,PI,max,hypot}=Math
const rock=[0x998572,0xb09f8c,0xb2a392,0x877f73,0x837669].map(x=>paint(x,.154,0,.29,24))
const green=[0x739444,0x5a7431,0x96a34a,0x878e45].map(x=>paint(x,.217,0,.109,25))
const rush=paint(0xa48647,.336,0,.084,25)
const spike=paint(0x91603a,.33,0,.078,25)
const normalized=(x,y,z,k=hypot(x,y,z))=>[x/k,y/k,z/k]

// Slightly fractured upper faces and undercut wetted bases. The normals
// smooth the weathered lip, leaving the underlying faults readable.
export function boulder(batch,p){
  if(batch.level<0)return
  const {seed,w,d,h}=p
  if(batch.level===0&&w<.82)return
  const g=batch.facade(p),n=[5,7,10][batch.level]
  const tint=rock[Math.abs(Math.floor(seed*109))%rock.length]
  const rows=batch.level===2?[[1.07,-.417,.084],[1.02,h*.31,.14],
    [.875,h*.81,.37],[.647,h*.968,.96],[.071,h,4]]:
    [[1.08,-.42,.081],[.869,h*.87,.45],[.036,h,3]]
  const ring=(i,j)=>{
    const [r,y,b]=rows[j]
    const theta=2*PI*i/n
    const a=theta+.118*sin(seed+5*theta)
    const fault=.143*sin(4*a+seed)+.076*cos(7*a-seed)
    const crack=.069*sin(5*a+3.41*j+seed)
    const lean=.22*sin(seed)*j/rows.length
    const top=y+max(y,0)*r*(.11*cos(a+seed)+fault*.32+crack*.38)
    const x=cos(a)*(r+r*fault+crack)+lean
    const z=sin(a)*(r+r*fault-crack)+lean*.48
    return [[x*w,top,z*d],normalized(cos(a)-fault*2,b+crack,sin(a)+fault*1.63)]
  }
  for(let i=0;i<n;i++){
    const finish=rows.length-1
    for(let j=0;j<finish;j++){
      const [a,m]=ring(i,j),[b,l]=ring(i+1,j)
      const [c,k]=ring(i+1,j+1),[d,h]=ring(i,j+1)
      g.quad(tint,a,b,c,d,[a[1],0,b[1],0,c[1],1,d[1],1],undefined,[m,l,k,h])
      if(j===finish-1){
        const center=[w*.184*sin(seed),p.h,p.d*.092*sin(seed)]
        g.quad(tint,d,c,center,center,[d[1],0,c[1],0,p.h,1,p.h,1],undefined,
          [h,k,[0,1,0],[0,1,0]])
      }
    }
  }
}

export function reeds(batch,p){
  if(batch.level<1)return
  const g=batch.facade(p)
  const n=g.level===2?31:13
  const seed=p.seed
  for(let i=0;i<n;i++){
    const a=i*2.409+seed,b=i*4.36+.68
    const radius=.23+.226*sin(b)
    const x=cos(a)*radius,z=sin(a)*radius
    const h=p.h*(.683+.264*cos(17.13*i+seed))
    const radius2=(h+.24)*(.57+.238*sin(3.81*i+seed))
    const w=.027+.013*cos(i)
    const at=(u,s)=>{
      const r=radius2*u*(.294+.704*u)
      return [x+r*cos(a)+w*s*sin(b),-.187+1.669*h*u-.789*h*u*u*u,z+r*sin(a)+w*s*cos(b)]
    }
    const k=green[(i+3)%4]
    g.quad(k,at(0,-.53),at(0,.53),at(.546,1),at(.546,-1),[0,0,1,.546],[.16,.16,.79,.78])
    g.quad(k,at(.546,-1),at(.546,1),at(.842,.68),at(.842,-.68),[0,.546,1,.842],[.78,.79,.99,.97])
    g.quad(k,at(.842,-.68),at(.842,.68),at(1,0),at(1,0),[0,.842,1,1],[.97,.99,.83,.85])
    if(g.level!==2||i%13)continue
    const head=p.h*(.786+.089*sin(i+seed))
    const point=u=>[x+.081*u,head*u,z-.112*u]
    for(const a of [0,1.57]){
      const radial=(u,dx)=>[point(u)[0]+cos(a)*dx,point(u)[1],point(u)[2]+sin(a)*dx]
      g.quad(rush,radial(-.16,-.011),radial(-.16,.011),radial(1.04,.004),radial(1.04,-.004),
        [0,0,1,1.04],[.41,.41,.94,.94])
      g.quad(spike,radial(.875,-.015),radial(.875,.015),radial(.971,.014),radial(.971,-.014),
        [0,.875,1,.971],[.66,.66,.98,.92])
      g.quad(spike,radial(.971,-.014),radial(.971,.014),radial(.986,.005),radial(.986,-.005),
        [0,.971,1,.986])
    }
  }
}
