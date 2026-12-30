import {position} from '../heritage/layout.js'
import {P} from './material.js'

const {ceil,max,sin}=Math

function verge(g,s,a,b){
  const [x,t,u]=a,[z,l,r]=b
  const nx=ceil((z-x)/9),nz=ceil(max(u-t,r-l)/9)
  const p=(i,j)=>{
    const dx=i/nx,dz=j/nz
    const h=t+(l-t)*dx,k=u+(r-u)*dx
    const m=x+(z-x)*dx,n=h+dz*(k-h)
    return [m-s.x,s.height(m,n)-s.y,n-s.z]
  }
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
    g.quad(P.understory,p(i,j+1),p(i+1,j+1),p(i+1,j),p(i,j))
  }
  for(const k of [0,nz])for(let i=0;i<nx;i++){
    const a=p(i,k),b=p(i+1,k)
    const foot=([x,y,z])=>[x,y-.24,z]
    g.quad(P.dark,a,b,foot(b),foot(a))
  }
}

export function grove(g,s){
  const {boundary}=s
  for(let i=1;i<boundary.length;i++)verge(g,s,boundary[i-1],boundary[i])
}

// The narrow joints stay flush with the turf for walking. Each white
// stone spans the path, with a slight variation along the outside edges.
export function pavers(g,s){
  const count=ceil(s.d/(s.main?.624:.566)),d=s.d/count
  const r=s.main?.951:.713
  const h=(x,z)=>s.height(...position(g.frame,x,z))-s.y+.021
  for(let i=0;i<count;i++){
    const v=(i+.5-count/2)*d
    if(!s.inside(...position(g.frame,0,v),.42))continue
    const a=v-d*.382,b=v+d*.382
    const l=-r+.061*sin(i*12.9),k=r+.055*sin(i*3.23)
    const p=(x,z)=>[x,h(x,z),z]
    const stone=i%5===0?P.cement:i%3===0?P.boulder:P.chalk
    g.quad(stone,p(l,b),p(k,b),p(k,a),p(l,a))
    if(g.level<1)continue
    const edge=([x,y,z])=>[x,y-.046,z]
    const m=p(l,b),n=p(k,b)
    g.quad(P.trim,edge(m),edge(n),n,m)
  }
}

export function limewash(g,s){
  const r=s.h*.0292
  const h=.98+.135*sin(s.x)
  g.rod([0,-.03,0],[0,.296,0],r*1.416,P.chalk,11,r*1.151,false)
  g.rod([0,.296,0],[0,h,0],r*1.151,P.chalk,11,r,false)
}
