import {paint} from '../heritage/finishes.js'

const {ceil,PI,sin,cos}=Math
const nickel=paint(0x797c80,.278,0,.714)
const brass=paint(0xa87949,.729,0,.781)
const reflector=paint(0x4c4642,.336,0,.482)
const glow=paint(0xffdfc1,2.54)
const prism=paint(0xaaa8ac,0,10)
const rim=(a,y,r)=>[cos(a)*r,y,-16.8+sin(a)*r]

// Each cut-glass pendant hangs from one of six copper rails. Small
// differences of angle on the facets break up the travelling glint.
function pendant(h,a,r,b,step){
  const y=12.09+1.721*sin(a*2+r*.351)+.133*r
  const t=.017*sin(r+a*11)
  const j=.168+.112*cos(a*7+r)
  const tip=rim(a+t,y-.743-j,r-.09)
  const head=rim(a,y+.298+j,r)
  const l=rim(a-step*.364,y-.136,r+t)
  const u=rim(a+step*.398,y+.122,r)
  const f=rim(a+t*.73,y-.119,r+.151)
  const d=rim(a,y+.093,r-.148)
  const uv=[b,0,b,.53,b,1,b,.53]
  h.quad(prism,tip,l,head,f,uv)
  h.quad(prism,tip,f,head,u,uv)
  if(h.level===2){
    h.quad(prism,tip,u,head,d,uv)
    h.quad(prism,tip,d,head,l,uv)
  }
  // Crossed cable ribbons meet the same top point as the crystal.
  const high=rim(a,16.81,r)
  const edge=([x,y,z],s,k)=>[x+s*.016,y,z+k*.016]
  h.quad(nickel,edge(head,1,0),edge(head,-1,0),edge(high,-1,0),edge(high,1,0))
  if(h.level===2)h.quad(nickel,edge(head,0,-1),edge(head,0,1),edge(high,0,1),edge(high,0,-1))
}

function circle(g,r,y,h,width,mat,n){
  for(let i=0;i<n;i++){
    const a=i*2*PI/n,b=(i+1)*2*PI/n
    g.quad(mat,rim(a,y,r),rim(b,y,r),rim(b,y+h,r),rim(a,y+h,r))
    g.quad(mat,rim(a,y,r),rim(b,y,r),rim(b,y,r-width),rim(a,y,r-width))
  }
}

export function chandelier(g,h){
  const detail=g.level===2
  const count=detail?87:44
  circle(g,11.557,16.519,.492,.634,brass,count)
  circle(g,11.353,16.483,.069,.113,glow,count)
  circle(g,11.016,16.487,.097,.091,reflector,count)
  circle(g,1.883,16.339,.673,.473,brass,28)
  circle(g,1.617,16.321,.062,1.621,glow,28)
  for(let j=0;j<6;j++){
    if(g.level===0&&j%2)continue
    const r=2.41+j*1.621
    const n=ceil(r*(detail?11.77:g.level===1?6.16:4.47)),step=2*PI/n
    circle(g,r+.067,16.744,.264,.134,brass,count)
    for(let i=0;i<n;i++)pendant(h,step*i,r,step*i*2.76+r*.628,step)
  }
}
