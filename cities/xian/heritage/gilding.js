import {carve,curl,lobe} from '../render/carve.js'
import {paint,lightKind} from './finishes.js'

const {sin,cos,PI}=Math
const gold=(rgb,light,gloss)=>paint(rgb,light,0,gloss,lightKind.leaf)
export const leaf=gold(0xd18e37,.36,.817)
export const edge=gold(0xeeb34d,.476,.957)
export const burnt=gold(0xa66327,.291,.61)
export const shadow=gold(0x764620,.281,.296)
export const red=paint(0x913322,.85,3,.133)
export const blue=paint(0x272236,.216,3,.342)
export const green=paint(0x34645b,.926,3,.311)

export function sculpture(g,x,y,z,s=1){
 const steps=n=>g.level===2?n:g.level===1?Math.max(5,Math.round(n*.667)):Math.min(n,7)
 const point=(a,b,c)=>[x+a*s,y+b*s,z+c*s]
 const oval=(a,b,c,w,h,d,p=leaf,n=8)=>lobe(g,...point(a,b,c),w*s,h*s,d*s,p,steps(n))
 const form=(path,p=leaf,n=12)=>carve(g,path.map(([h,a,b,w,d])=>[y+h*s,x+a*s,z+b*s,w*s,d*s]),p,steps(n))
 const curve=(path,p=edge,n=5)=>curl(g,path.map(([a,b,c,r])=>[...point(a,b,c),s*r]),p,steps(n))
 const disc=(a,b,c,r,d,p,n=20,r2=r)=>g.rod(point(a,b,c),point(a,b,c+d),r*s,p,steps(n),r2*s)
 return {oval,form,curve,disc,near:g.level===2}
}

export function flowers(g,x,y,z,w,d,h){
 const n=g.level===2?24:14
 const {form}=sculpture(g,x,y,z)
 form([[0,0,0,w*.974,d*.974],[h*.106,0,0,w,d],[h*.174,0,0,w*.988,d*.988],
  [h*.317,0,0,w*.861,d*.858],[h*.546,0,0,w*.916,d*.919],
  [h*.935,0,0,w*.987,d*.97],[h,0,0,w*.943,d*.936],[h+.005,0,0,0,0]],burnt,n)
 if(g.level<1)return
 const close=g.level===2&&w>.5
 const m=close?16:12
 for(let i=0;i<m;i++){
  const a=(i+.5)*2*PI/m
  const at=(u,r,v)=>[x+w*r*sin(a+u/m),y+v*h,z+d*r*cos(a+u/m)]
  if(!close){
   for(const side of [-1,1]){
    const tip=at(0,1.062,1.079),root=at(0,1.054,.283),arc=at(0,1.092,.637)
    const flank=at(3.043*side,.99,.663)
    g.quad(leaf,root,at(2.598*side,.924,.379),flank,arc)
    g.quad(edge,arc,flank,tip,arc)
   }
   continue
  }
  const profile=[[.098,.969,.9,.016],[.228,1.024,2.412,.048],
   [.394,1.08,3.016,.106],[.612,1.094,3.146,.094],
   [.778,1.061,2.614,.049],[.898,1.043,1.418,.021],
   [1,1.061,.537,.013],[1.079,1.093,0,0]]
  let lower
  const div=w>.7?6:4
  for(let j=0;j<profile.length;j++){
   const [t,r,angle,bulge]=profile[j]
   const low=profile[Math.max(0,j-1)],high=profile[Math.min(profile.length-1,j+1)]
   const row=[]
   for(let k=0;k<=div;k++){
    const u=2*k/div-1,bend=angle*u
    const p=at(bend,r-bulge*u*u,t)
    const turn=a+bend/m+Math.atan2(2*bulge*u,angle/m+.006)
    const lift=w*(low[1]-high[1]-(low[3]-high[3])*u*u)/(h*(high[0]-low[0]))
    const length=Math.hypot(1,lift)
    const norm=[sin(turn)/length,lift/length,cos(turn)/length]
    row.push({p,norm})
    if(lower&&k){
     const aa=lower[k-1],bb=lower[k],cc=row[k-1]
     const face=j<2?burnt:j>=6?edge:leaf
     g.quad(face,aa.p,bb.p,p,cc.p,undefined,null,[aa.norm,bb.norm,norm,cc.norm])
    }
   }
   lower=row
  }
  for(const side of [-1,1]){
   const path=profile.map(([v,r,u,b])=>[...at(u*side,r-b,v),.006])
   curl(g,path,edge,4)
  }
 }
}

export function nimbus(model,h,r){
 const {curve,disc,near}=model
 const ring=(v,t,p,n)=>disc(0,h,-.749+t,r*v,.032,p,n)
 ring(1,0,burnt,40)
 ring(.96,.033,edge,40)
 ring(.92,.067,green,40)
 ring(.818,.103,shadow,40)
 ring(.787,.137,leaf,40)
 if(!near)return
 for(let j=0;j<42;j++){
  const a=j*PI/21
  const at=(u,t,s)=>[r*t*sin(a+u),h+r*t*cos(a+u),-.662,s]
  curve([at(-.047,.826,.009),at(0,.894,.021),at(.047,.826,.009)],edge,5)
  curve([at(-.036,.971,.018),at(.022,1.064,.022),at(.012,1.141+.053*(j%3),.001)],leaf)
 }
}
