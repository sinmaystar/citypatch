import {M} from '../chanba/finishes.js'
import {post} from '../chanba/timbers.js'
import {paint} from '../heritage/finishes.js'

const {ceil,hypot}=Math
const pale=paint(0xc6c1b3,.11,1,.15,1)
const ash=paint(0x807e76,.13,1,.14,1)
const sand=paint(0xcfa86c,.18,0,.24,1)
const grey=paint(0xa4a49c,.13,1,.13,1)

export function square(f,site){
  const {bands,height}=site
  const point=([[x,z],[u,v]],t,h=0)=>{
    const a=x+t*(u-x),b=z+t*(v-z)
    return [a-site.x,height(a,b)-site.y+h,b-site.z]
  }
  const length=([[x,z],[u,v]])=>hypot(u-x,v-z)
  const n=f.level<0?1:ceil(Math.max(...bands.map(length))/3.33)
  for(let i=1;i<bands.length;i++){
    const a=bands[i-1],b=bands[i],w=length(a),d=length(b)
    const inner=f.level<0?0:.91
    for(const k of [0,1]){
      const s=k?-1:1
      f.quad(ash,point(a,k),point(a,k,-2.17),point(b,k,-2.17),point(b,k))
      if(f.level<0)continue
      for(const [x,z,m] of [[0,.24,ash],[.24,.76,grey],[.76,.828,sand],[.828,inner,ash]]){
        f.quad(m,point(a,k+s*x/w),point(b,k+s*x/d),point(b,k+s*z/d),point(a,k+s*z/w))
      }
    }
    const mid=(row,t)=>point(row,t+(1-2*t)*inner/length(row))
    for(let j=0;j<n;j++){
      const u=j/n,v=(j+1)/n
      f.quad(i%8===0?grey:pale,mid(a,u),mid(a,v),mid(b,v),mid(b,u))
    }
  }
}

export function parapet(f,{w}){
  f.box(0,-2.49,0,w,2.48,.264,M.slate)
  f.box(0,-.13,0,w,.27,.316,M.edge)
  f.box(0,1.023,0,w,.114,.174,post)
  if(f.level<0)return
  const n=ceil(w/1.84)
  for(let j=0;j<=n;j++){
    const u=(j/n-.5)*w
    f.box(u,.14,0,.093,.91,.113,M.steel)
    f.box(u,.14,0,.16,.17,.144,M.stainless)
    if(j===n||f.level===0)continue
    for(let i=1;i<12;i++)f.box(u+i*w/n/12,.255,0,.023,.693,.023,M.steel)
  }
  for(const h of [.22,.907])f.box(0,h,0,w,.053,.06,M.steel)
  f.box(0,.991,-.055,w,.032,.036,M.light)
}

export function racks(f){
  if(f.level<0)return
  for(const x of [-1.98,-.99,0,.99,1.98]){
    for(const s of [-1,1]){
      const z=s*.534
      f.rod([x,-.12,z],[x,.67,z],.036,M.stainless,8,.036,false)
      f.rod([x,.67,z],[x,.807,.395*s],.036,M.stainless,8,.036,false)
      f.rod([x,0,z],[x,.051,z],.096,M.steel,8)
      if(f.level>0)f.rod([x,.58,z],[x,.65,z],.038,M.champagne,8)
    }
    f.rod([x,.807,-.396],[x,.807,.396],.036,M.stainless,8,.036,false)
  }
}

const orange=paint(0xe4511a,.23,0,.12)
export function buoy(f){
  if(f.level<0)return
  f.box(0,0,-.09,.103,1.27,.101,M.steel)
  f.box(0,1.173,0,.095,.065,.19,M.stainless)
  const ring=(i,r)=>[r*Math.cos(i*Math.PI/12),.829+r*Math.sin(i*Math.PI/12),.072]
  for(let i=0;i<24;i++){
    f.rod(ring(i,.346),ring(i+1,.346),.08,i%6<2?M.white:orange,7,.08,false)
  }
  if(f.level<1)return
  for(let i=0;i<8;i++){
    const p=ring(i*3+1,.399),q=ring(i*3+2.5,.476),s=ring(i*3+4,.399)
    f.rod(p,q,.013,M.white,4,.013,false)
    f.rod(q,s,.013,M.white,4,.013,false)
  }
}

export function planter(f){
  f.box(0,-.168,0,2.59,.531,2.59,M.slate)
  f.box(0,.361,0,2.38,.036,2.38,M.lawn)
  for(const side of [-1,1]){
    f.box(0,.364,side*1.14,2.67,.109,.389,M.edge)
    f.box(side*1.14,.364,0,.389,.109,1.89,M.edge)
    if(f.level<1)continue
    for(let i=-2;i<=2;i++){
      f.box(.345*i,.473,side*1.14,.31,.056,.378,post)
      f.box(side*1.14,.473,.345*i,.378,.056,.31,post)
    }
  }
}
