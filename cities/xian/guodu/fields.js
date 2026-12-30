import {position} from '../heritage/layout.js'
import {P} from './material.js'

const {ceil}=Math

// The playing area, lines and runoff share a surface. Separate layers
// intersect when the crossfall changes within a single field.
export function acrylic(g,s){
  const {w,d,height,centre}=s
  const nx=ceil(w/5),nz=ceil(d/5)
  const at=(x,z)=>[x,height(...position(g.frame,x,z))-s.y,z]
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
    const x=w*(i/nx-.5),z=d*(j/nz-.5),u=x+w/nx,v=z+d/nz
    const [a,b]=centre??[0,0]
    g.quad(centre?P.playField:P.track,at(x,v),at(u,v),at(u,z),at(x,z),[x+a,v+b,u+a,v+b,u+a,z+b,x+a,z+b])
  }
}

export function volleyball(g,s,grille){
  for(const side of [-1,1]){
    const x=side*5.46
    g.box(x,-.069,0,.422,.152,.422,P.steel)
    g.rod([x,0,0],[x,2.64,0],.076,P.jade,g.level===2?8:4)
    if(g.level<2)continue
    for(const y of [.124,1.44,2.39,2.61])g.rod([x,y,0],[x,y+.057,0],.081,P.white,7)
    g.box(side*4.5,1.41,0,.049,1.763,.048,P.vermilion)
    for(let i=0;i<4;i++)g.box(side*4.5,2.49+.188*i,0,.051,.096,.051,P.white)
  }
  grille?.wall(-5.46,1.46,5.46,2.46,0,P.iron,[0,0,109,10])
  g.box(0,2.39,0,10.92,.071,.048,P.white)
  g.box(0,1.454,0,10.92,.049,.047,P.rail)
}

export function wire(g,s,grille){
  const {height,w}=s,n=ceil(w/3.6),top=s.chain?3.06:3.88
  const at=x=>height(...position(g.frame,x,0))-s.y
  for(let i=0;i<=n;i++){
    const x=w*(i/n-.5),y=at(x)
    g.box(x,y-.154,0,.096,top+.167,.096,P.frame)
    if(i===n)continue
    const a=x+w/n,b=at(a)
    const u=w/n*9.33,t=(top-.19)*9.33
    const cells=s.chain?[0,0,u,u,u+t,u-t,t,-t]:[0,0,48,0,48,17,0,17]
    grille?.quad(P.iron,[x,y+.15,0],[a,b+.15,0],[a,b+top-.04,0],[x,y+top-.04,0],cells)
    g.beam(x,y-.026,a,b-.026,0,.27,.174,P.rail)
    if(g.level>=1)g.beam(x,y+top-.06,a,b+top-.06,0,.044,.046,P.frame)
  }
}

export function flood(g){
  g.box(0,-.094,0,.437,.241,.442,P.cement)
  g.rod([0,0,0],[0,9.79,0],.156,P.silver,g.level===2?9:5,.08)
  g.box(0,9.481,0,2.37,.114,.142,P.steel)
  for(let i=-1;i<=1;i++){
    const x=i*.803
    g.box(x,9.508,0,.549,.578,.233,P.frame)
    g.quad(P.light,[x-.226,9.516,.123],[x+.226,9.516,.123],[x+.226,10.044,.314],[x-.226,10.044,.314])
    g.box(x,10.041,.146,.546,.047,.352,P.silver)
  }
}
