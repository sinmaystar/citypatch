import {position} from '../heritage/layout.js'
import {P,letters} from './material.js'

const sides=[-1,1]

export function windshield(g){
  for(const sign of sides){
    g.quad(P.clear,[.475,.968,0],[.472,.968,.259*sign],
      [.232,1.752,.341*sign],[.231,1.75,0])
  }
}

export function bays(g,s){
  const {w,d,n,height}=s
  const at=(x,z)=>[x,height(...position(g.frame,x,z))-s.y,z]
  for(let i=0;i<n;i++){
    const a=w*(i/n-.5),b=a+w/n
    g.quad(P.bay,at(a,d/2),at(b,d/2),at(b,-d/2),at(a,-d/2))
  }
}

export function stopper(g){
  g.box(0,-.033,0,1.69,.129,.168,P.iron)
  for(const sign of sides)g.box(sign*.413,.044,0,.337,.055,.178,P.amber)
}

export function parkingSign(g,s){
  g.rod([0,-.39,0],[0,2.19,0],.064,P.steel,7)
  g.box(0,1.99,0,.89,.99,.107,P.silver)
  for(const side of [g,g.batch.facade(s,2)]){
    side.wall(-.418,2.023,.418,2.946,.061,P.indigo)
    letters(side,'parking',0,2.121,.069,.539,.738,P.white)
  }
}
