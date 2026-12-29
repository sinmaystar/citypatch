import {paint} from '../heritage/finishes.js'

const {PI,sin,cos}=Math
const leaves=[0x477641,0x687e45,0x6b9149,0x437961].map(x=>paint(x,.094,0,.14,27))
const cream=paint(0xefe1d6,.168,0,.063,28)
const pink=paint(0xeac5c7,.164,0,.087,28)
const pod=paint(0xb3a549,.137)
const stem=paint(0x608035,.162)

function leaf(g,x,y,z,r,seed){
  const n=g.level===2?14:8
  const color=leaves[Math.abs(Math.floor(seed*1.344))%4]
  const edge=(i,v)=>{
    const a=PI*2*i/n
    const reach=v*r*(.872+.093*cos(3*a+seed)+.046*sin(5*a+seed))
    const bend=.079*cos(a*3+seed)+.059*cos(a*6-seed)+.111*cos(a+seed)
    const top=y+v*r*(.248+bend)
    return [[x+reach*cos(a),top,z+reach*sin(a)],[cos(a)*v,sin(a)*v]]
  }
  for(let i=0;i<n;i++){
    const [a,u]=edge(i,1),[b,v]=edge(i+1,1)
    if(g.level<2){
      if(i%2===0){
        const [c,w]=edge(i+2,1)
        g.quad(color,[x,y,z],a,b,c,[0,0,...u,...v,...w],[.69,.97,.99,.91])
      }
      continue
    }
    const [c,w]=edge(i+1,.52),[d,t]=edge(i,.52)
    c[1]-=.064*r
    d[1]-=.064*r
    g.quad(color,[x,y,z],d,c,[x,y,z],[0,0,...t,...w,0,0],[.73,.972,.976,.73])
    g.quad(color,d,a,b,c,[...t,...u,...v,...w],[.972,.92,.966,.976])
  }
  if(y>.046&&g.level===2)g.rod([x+.026,-.186,z],[x,y,z],.012,stem,3,.011,false)
}

function bloom(g,x,y,z,seed){
  const n=g.level===2?15:8
  for(let i=0;i<n;i++){
    const a=2*PI*i/n
    const height=i%2?.121:.183
    const r=i%2?.184:.116
    const point=(v,w,h)=>[x+v*r*cos(a)-w*sin(a),y+height*h,z+v*r*sin(a)+w*cos(a)]
    const base=[x,y,z]
    const left=point(.58,-.052,.34),right=point(.58,.052,.34),tip=point(1,0,1)
    const hue=i%3===0||cos(seed)<-.31?cream:pink
    if(g.level===2){
      const mid=point(.773,0,.37)
      g.quad(hue,base,left,point(.887,-.042,.711),mid,[.5,0,0,.38,.19,.76,.5,.37],[.69,.81,.93,.91])
      g.quad(hue,base,mid,point(.887,.042,.711),right,[.5,0,.5,.37,.81,.76,1,.38],[.69,.91,.93,.81])
      g.quad(hue,mid,point(.887,-.042,.711),tip,point(.887,.042,.711),[.5,.37,.19,.76,.5,1,.81,.76])
    }else g.quad(hue,base,left,tip,right)
  }
  if(g.level===2)g.rod([x,y,z],[x,y+.088,z],.019,pod,7,.044)
}

export function nelumbo(batch,p){
  if(batch.level<0)return
  const g=batch.facade(p)
  const seed=p.angle
  const y=Math.max(.038,.082+.128*cos(seed))
  leaf(g,0,y,0,p.r,seed)
  if(g.level<1)return
  leaf(g,.807*p.r,.042,.77*p.r,.756*p.r,seed+2.13)
  if(!p.blossom)return
  const h=.282+.129*cos(2.41*seed)
  const x=-.321*p.r,z=-.677*p.r
  g.rod([x,-.081,z],[x,h+.019,z],.014,stem,4,.01,false)
  bloom(g,x,h,z,seed)
}
