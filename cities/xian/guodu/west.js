import {P,letters} from './material.js'
import {universityName} from './pavilion.js'

const sides=[-1,1]

export function westGate(g){
  if(g.level<0)return
  for(let i=-6;i<=6;i++){
    const x=i*.6
    for(let j=0;j<7;j++){
      const y=j*.594-.208
      g.wall(x-.296,y,x+.296,y+.583,.393,i%3===0?P.sand:P.facing)
    }
  }
  for(const sign of sides){
    g.box(sign*3.25,1.441,.544,.103,1.94,.081,P.cream)
    g.box(0,2.412+.901*sign,.545,6.52,.113,.08,P.cream)
  }
  letters(g,'xisu',0,2.131,.57,5.44,.91,P.vermilion)
  universityName(g,1.786,.571,5.37,.293,P.vermilion)
  g.box(-4.44,-.18,.32,1.1,.43,.33,P.iron)
  for(let i=0;i<6;i++){
    const x=-4.94+i*.193
    g.box(x,.17,.31,.052,1.23,.084,P.silver)
    g.box(x,1.37,.31,.059,.124,.087,P.ochre)
    if(i===5)continue
    for(const d of sides)g.beam(x,.66+d*.49,x+.193,.66-d*.49,.376,.046,.04,P.white)
  }
  if(g.level<2)return
  for(let i=0;i<5;i++){
    const x=3.85-.49*i
    g.beam(x,3.863,x-.47,3.82-.051*i,.423,.015,.013,P.bronze)
    g.beam(x,3.86,x-.168,3.58+.037*i,.428,.012,.011,P.bronze)
    g.beam(x-.168,3.58+.037*i,x-.44,3.47,.426,.012,.011,P.bronze)
  }
  g.box(-4.016,3.512,.22,.42,.052,.054,P.steel)
  g.box(-4.19,3.566,.22,.107,.134,.103,P.iron)
  g.rod([-4.19,3.636,.23],[-4.19,3.618,.33],.041,P.black,7)
}

export function campusWall(g,s){
  const {w}=s
  g.box(0,0,0,w,.39,.42,P.plinth)
  g.box(0,2.16,0,w+.18,.194,.67,P.tile)
  g.box(0,2.35,0,w+.21,.087,.43,P.tile)
  if(g.level<1)return
  const n=Math.ceil(w/4.8)
  for(let i=0;i<=n;i++){
    const u=w*(i/n-.5)
    g.box(u,-.094,0,.31,2.26,.47,P.cream)
    g.box(u,2.16,0,.41,.224,.71,P.tile)
  }
  g.rod([0,2.44,0],[0,3.45,0],.038,P.steel,6)
  g.rod([0,3.31,0],[0,3.31,.341],.034,P.steel,6)
  g.rod([0,3.23,.341],[0,3.11,.341],.119,P.ivory,8,.158)
  g.rod([0,3.11,.341],[0,2.98,.341],.151,P.slate,8,.066)
}

export function streetLight(g){
  g.rod([0,-.227,0],[0,6.12,0],.114,P.silver,7,.073)
  g.rod([0,5.61,0],[-.67,5.98,0],.046,P.silver,6)
  g.rod([-.67,5.98,0],[-1.18,6.07,0],.039,P.steel,6)
  g.box(-1.47,5.943,0,.687,.117,.276,P.steel)
  g.box(-1.47,5.918,0,.593,.042,.243,P.light)
}

export function kerbPost(g){
  g.rod([0,-.21,0],[0,.514,0],.241,P.amber,8,.216)
  for(const y of [.071,.318])g.rod([0,y,0],[0,y+.116,0],.241-.035*y,P.ink,8,.239-.035*y,false)
}
