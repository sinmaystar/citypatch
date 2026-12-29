import {P} from './material.js'
import {inscription,lantern,spill,turned} from './carpentry.js'

const sides=[-1,1]
const {PI,sin,cos,round}=Math

function books(g){
  for(let j=0;j<4;j++){
    const y=.45+j*.468
    g.box(0,y,0,4.16,.074,1.26,P.copper)
    for(let i=0;i<12;i++){
      const x=(i-5.5)*.329
      const p=[P.jade,P.green,P.copper][(j*7+i)%3]
      const h=.287+.091*sin(j*14+i*11)
      g.box(x,y+.074,.21,.308,h,.52,p)
      g.wall(x-.154,y+.074,x+.154,y+.074+h,.477,P.spines,[i*4,j,i*4+4,j+1])
    }
  }
}

function teacup(g,x,y,z,r){
  turned(g,x,y,z,[[0,.56*r],[r*.168,.53*r],[r*.655,r],[r*.728,1.03*r]],P.ivory)
  g.rod([x,y+r*.654,z],[x,y+r*.674,z],r*.943,P.copper,8)
}

function tea(g){
  g.box(0,.84,0,4.2,.124,1.28,P.ochre)
  for(const s of sides){
    const x=s*.99
    g.box(x,.97,0,1.71,.07,.932,P.ink)
    turned(g,x,1.04,0,[[0,.149],[.181,.307],[.315,.262],[.363,.201],[.441,.035]],P.green)
    g.rod([x-.13,1.16,0],[x-.41,1.35,0],.113,P.green,8,.039)
    g.rod([x,1.48,0],[x,1.539,0],.072,P.ochre)
    const at=i=>[x+.23+.153*sin(i*PI/6),1.233+.14*cos(i*PI/6),0]
    for(let k=0;k<6;k++)g.rod(at(k),at(k+1),.036,P.green,6,.036,false)
    for(let k=0;k<4;k++)teacup(g,x+(k-1.5)*.346,1.04,.334,.124)
  }
}

function wares(g,textiles){
  for(const h of [.94,1.86]){
    g.box(0,h,0,4.2,.104,1.24,P.ochre)
    const n=textiles?11:6
    for(let i=0;i<n;i++){
      const x=(i+.5-n*.5)*3.83/n,y=h+.104
      const tint=[P.green,P.ivory,P.copper,P.column,P.gilding][(i+round(3*h))%5]
      if(textiles){
        g.rod([x,y+.148,-.47],[x,y+.148,.54],.145,tint,8,.145,false)
        g.wall(x-.147,h-.64,x+.147,h+.213,.63,tint)
        g.wall(x-.137,h-.53,x+.137,h-.26,.642,P.bloom)
      }else{
        const b=.58+.064*cos(i*5+h)
        turned(g,x,y,0,[[0,.118],[.044,.146],[b*.65,.24],[b*.82,.092],[b,.108]],tint)
        g.rod([x,y+b-.024,0],[x,y+b+.019,0],.126,P.ochre,8,.126,false)
      }
    }
  }
}

// The two showcases face each other across an open central aisle.
export function gallery(g,room){
  const {site}=g.frame
  const {front:z,back,d,w}=room
  const h=w*.5
  const y=(x,v)=>{
    const [a,b]=g.batch.district.point(site,x,v)
    return room.height(a,b)-site.y
  }
  g.quad(P.flag,[-h,y(-h,z),z],[h,y(h,z),z],[h,y(h,back),back],[-h,y(-h,back),back],[1,.28,2,.09])
  g.floor(-h,back,h,z,3.81,P.soffit,[0,0,8,6])
  g.wall(-h,-.69,h,3.81,back,P.beam)
  g.wall(-h,3.81,h,4.44,z,P.column)
  g.wall(-h+.29,.71,h-.29,3.32,back+.042,P.screen,[0,0,7,1])
  inscription(g,site.name,0,1.77,back+.24,4.96,.91)
  for(const s of sides){
    g.wall(1.79*s,-.64,h*s,3.81,z,P.screen,[0,0,2,1])
    g.box(s*1.84,-.49,z,.22,4.21,.283,P.column)
    g.quad(P.beam,[h*s,-.8,back],[h*s,-.8,z],[h*s,3.81,z],[h*s,3.81,back])
    const [x,v]=g.batch.district.point(site,3.56*s,back+d*.5)
    const f=g.batch.facade({x,z:v,y:site.y,angle:site.angle+s*PI*.5})
    f.box(0,-.64,0,4.2,1.09,1.27,P.ink)
    f.box(0,.412,0,4.22,.069,1.31,P.copper)
    f.wall(-2.37,.57,2.37,2.81,-1.12,P.screen,[0,0,3,1])
    for(const u of [-2,2])f.box(u,.45,-.18,.126,2.16,.52,P.copper)
    if(g.level<1)continue
    const beam=site.name==='book'||site.name==='porcelain'
    for(let i=0;i<3;i++){
      const u=(i-1)*1.69
      f.box(u,3.43,.16,.041,.38,.043,P.copper)
      lantern(f,u,3.18,.16,.328,beam)
    }
    spill(f,0,0,7,.75,2)
    if(g.level<2)continue
    if(site.name==='book')books(f)
    else if(site.name==='tea')tea(f)
    else wares(f,site.name==='silk')
  }
}
