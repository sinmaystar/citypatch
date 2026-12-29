import {BAY} from '../blocks/atlas.js'
import {PAINT,LAMP} from '../blocks/glass.js'
import {point} from '../blocks/mesh.js'
import {plaque} from '../blocks/fittings.js'
import {seed} from '../blocks/layout.js'
import {sedan,trimCar,scooter} from './vehicles.js'

const {cos,sin}=Math
const steel=0x656e6e

function booth(shell,e){
  const {a,b,y,h,q}=e
  const roof=y+h
  const paint=q<.5?0x485b6b:0x797a73
  shell.box(e,-a,a,y-.28,roof-.143,-b,b,0xbfbdb4,BAY.steel)
  shell.box(e,-a-.136,a+.136,roof-.24,roof,-b-.099,b+.211,paint)
  const sides=[e,{...e,c:-e.s,s:e.c},{...e,c:-e.c,s:-e.s},{...e,c:e.s,s:-e.c}]
  for(let i=0;i<4;i++){
    const face=sides[i],w=i%2?b:a,d=i%2?a:b
    const u=w-.167
    shell.panel(face,-w,w,y,y+.27,d+.009,PAINT,paint)
    if(i===1){
      shell.panel(face,-u,u,y,roof-.351,d+.017,BAY.entry,0xb2b4b1)
    }else{
      shell.panel(face,-u,u,y+.96,y+2.128,d+.011,i===0?BAY.guard:BAY.hall,0xb9b8ab)
      shell.band(face,-u-.038,u+.038,y+.93,y+.979,d-.01,d+.118,steel)
      shell.panel(face,-.022,.022,y+.98,y+2.143,d+.029,PAINT,0xbebdb7)
      shell.panel(face,-u,u,y+1.847,y+1.897,d+.029,PAINT,0xbebdb7)
      shell.panel(face,-u,u,y+2.038,y+2.098,d+.021,LAMP,0xffe9cb)
      if(i===0)plaque(shell,e,0,y+2.145,d+.023,.821,q<.73?5:6)
    }
  }
}

function pad(shell,e,y,w,d,kind){
  shell.box(e,-w,w,y-.224,y-.009,-d,d,0x938f86)
  shell.face(point(e,-w,y,d),point(e,w,y,d),point(e,w,y,-d),point(e,-w,y,-d),kind,0xffffff)
}

function rack(shell,e){
  const {a,b,h,y,q}=e
  const tint=q>.63?0x557681:0x618474
  const top=y+h
  pad(shell,e,y+.065,a,b,BAY.stand)
  for(const x of [-a+.078,a-.078]){
    shell.box(e,x-.059,x+.059,y,top-.072,-b+.18,-b+.31,steel)
    shell.band(e,x-.071,x+.071,top-.235,top-.139,-b+.115,b,steel,true)
  }
  const l=point(e,-a-.09,top-.115,b),r=point(e,a+.09,top-.115,b)
  const u=point(e,-a-.09,top,-b-.06),v=point(e,a+.09,top,-b-.06)
  shell.face(l,r,v,u,BAY.steel,tint,2.5,.92)
  shell.face(u,v,r,l,PAINT,0xb9beb6)
  shell.panel(e,-a-.09,a+.09,top-.241,top-.115,b,PAINT,tint)
  shell.box(e,-a-.09,a+.09,top-.112,top,-b-.064,-b+.062,tint)
  for(const u of [-.544,.544])shell.box(e,u-.029,u+.029,y+1.319,top-.012,-b+.118,-b+.182,steel)
  shell.box(e,-a,a,y+.859,y+1.33,-b+.081,-b+.243,steel)
  for(let i=0;i<4;i++)scooter(shell,e,i-1.5,seed(e.x+i,e.z),false)
}

function chargers(shell,e){
  const {y,h,b}=e
  const top=y+h
  for(let i=0;i<4;i++){
    const x=i-1.5
    const q=seed(e.x+i,e.z)
    scooter(shell,e,x,q,true)
    shell.panel(e,x-.123,x+.123,y+.972,y+1.221,-b+.251,PAINT,0x9da599)
    shell.panel(e,x-.052,x+.052,y+1.129,y+1.181,-b+.263,LAMP,q<.7?0x61b961:0xcd643c)
  }
  shell.box(e,-1.18,1.18,top-.186,top-.028,-.476,-.235,0xb0b49a)
  shell.panel(e,-1.13,1.13,top-.166,top-.125,-.228,LAMP,0xecebd4)
  shell.box(e,-.723,.723,y+1.41,y+2.136,-b+.09,-b+.215,0x365656)
  plaque(shell,e,0,y+1.417,-b+.224,1.419,7)
}

function garden(shell,e){
  const {a,b,y,h}=e
  const upper=y+h
  shell.box(e,-a,a,y-.17,upper-.096,-b,b,0xb2aa9d,BAY.stone)
  shell.box(e,-a,a,upper-.096,upper,-b,b,0xbeb7ab)
  shell.face(point(e,-a+.2,upper+.012,b-.239),point(e,a-.2,upper+.012,b-.239),
    point(e,a-.2,upper+.012,-b+.176),point(e,-a+.2,upper+.012,-b+.176),BAY.earth,0x725d41,2.7,1)
}

function planting(shell,e){
  const {x,z,a,b,y,h,q}=e,top=y+h
  for(const sign of [-1,1]){
    const l=sign===1?.24:-a+.13
    const r=sign===1?a-.13:-.24
    for(let i=0;i<4;i++){
      const end=b-.109*i
      shell.box(e,l,r,top,top+.054,end-.096,end,0x95704b)
    }
    for(let j=0;j<8;j++){
      const u=sign*(.31+seed(x+j,z+q)*1.64)
      const v=seed(x-q,z+j)*.63-.526
      for(let k=0;k<9;k++){
        const t=k*2.39+j*.5
        const r=.23+seed(j+u,k+v)*.27
        const p=point(e,u,top-.013,v)
        const a=point(e,u+cos(t)*r*.42,top+r*.72,v+sin(t)*r*.42)
        const b=point(e,u+cos(t+.67)*r*.42,top+r*.72,v+sin(t+.67)*r*.42)
        const c=point(e,u+cos(t+.39)*r,top+r*.85,v+sin(t+.39)*r)
        const ink=k%3===0?0x64793b:k%3===1?0x445927:0x54652e
        shell.face(p,b,c,a,PAINT,ink)
      }
    }
  }
}

export function drawCourtyard(shell,detail,items){
  for(const site of items){
    const {kind,x,z,y}=site
    if(kind==='car'){
      pad(shell,site,y,site.a+.273,site.b+.269,BAY.bay)
      sedan(shell,site)
      if(!detail.compact)detail.local(x,y,z,trimCar,site)
    }else if(kind==='garden'){
      garden(shell,site)
      if(!detail.compact)detail.local(x,y,z,planting,site)
    }else if(kind==='rack'){
      rack(shell,site)
      detail.local(x,y,z,chargers,site)
      detail.emitters.push({x,y,z,r:4.78,k:1,gain:.33})
    }else{
      booth(shell,site)
      detail.emitters.push({x,y,z,r:5.4,k:2,gain:.44})
    }
  }
}
