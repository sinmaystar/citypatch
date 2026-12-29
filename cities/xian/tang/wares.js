import {paint} from '../heritage/finishes.js'
import {board} from './material.js'
import {turned} from './carpentry.js'

const {sin,cos,PI}=Math
const casework=paint(0x594234,.311,10,.194)
const felt=paint(0x433431,.257,0,.114)
const linen=paint(0xc5b398,.591,0,.223)
const light=paint(0xffdeb3,2.42)
const gold=paint(0xbd9464,.766,0,.631)
const tint=[0xd1c2a4,0x844744,0xb68154,0x658078,0x5f6277,0xab6459].map(c=>paint(c,.518,0,.418))
const names=['tea','silk','fan','seal']

function vessel(g,x,y,z,c){
  const n=g.level===2&&z> -10?9:5
  turned(g,x,y,z,[[0,.121],[.042,.14],[.081,.118],[.219,.183],[.347,.192],
    [.421,.141],[.447,.059],[.48,.064]],tint[c],n)
  if(g.level===2&&z> -10){
    g.rod([x,y+.178,z],[x,y+.198,z],.172,gold,n,.182,false)
    g.rod([x,y+.343,z],[x,y+.361,z],.198,linen,n,.188,false)
    g.rod([x,y+.095,z],[x,y+.107,z],.129,gold,n,.137,false)
  }
  g.rod([x,y+.459,z],[x,y+.493,z],.071,gold,n,.071,false)
  g.rod([x,y+.493,z],[x,y+.537,z],.036,tint[0],n)
}

function rolls(g,x,y,z,c){
  const n=z> -10?8:5
  for(let i=0;i<3;i++){
    const u=x+(i===0?-.144:i===1?.144:0),h=y+(i===2?.379:.134)
    g.rod([u,h,z-.322],[u,h,z+.327],.132,tint[(c+i)%tint.length],n)
    g.rod([u,h,z+.314],[u,h,z+.359],.069,gold,n)
    g.rod([u,h,z+.127],[u,h,z+.17],.139,linen,n,.139,false)
  }
}

function fan(g,x,y,z,c){
  g.box(x,y,z,.413,.081,.219,felt)
  const petal=(r,t)=>[x+sin(t)*r,y+.049+cos(t)*r,z]
  const n=g.level===2&&z> -10?11:6
  for(let j=0;j<n;j++){
    const a=(2*j/n-1)*1.124,b=(2*(j+1)/n-1)*1.124
    g.quad(tint[c],petal(.193,a),petal(.193,b),petal(.493,b),petal(.493,a))
    g.rod(petal(0,a),petal(.486,a),.011,gold,3,.007,false)
    g.rod(petal(.493,a),petal(.493,b),.013,gold,3,.013,false)
  }
}

function boxes(g,x,y,z,c){
  for(let j=0;j<3;j++){
    const u=x+(j-1)*.213,h=.184+.174*cos(c+j)**2
    g.box(u,y,z,.182,h,.227,tint[(c+j)%6])
    g.box(u,y+h,z,.207,.053,.241,gold)
    g.rod([u,y+h+.039,z],[u,y+h+.107,z],.037,tint[c],5)
  }
}

const objects=[vessel,rolls,fan,boxes]
export function showcase(g,x,i){
  if(g.level<0)return
  const width=9.708
  g.box(x,0,-13.627,width,3.643,.31,casework)
  g.box(x,0,-12.869,width,.719,1.826,linen)
  g.box(x,2.931,-12.751,width,.726,1.86,felt)
  g.wall(x-.878,3.001,x+.878,3.618,-11.813,board(names[i],1.286))
  g.box(x,0,-8.989,5.311,.713,1.259,casework)
  g.box(x,.706,-8.989,5.37,.113,1.291,linen)
  if(g.level===0){
    for(let j=0;j<3;j++){
      const y=.719+j*.731
      g.box(x,y,-12.868,width,.068,1.023,casework)
      g.box(x,y+.673,-12.719,width,.036,.049,light)
      for(let k=0;k<5;k++){
        const v=x+(k-2)*1.77
        g.rod([v,y+.07,-12.789],[v,y+.536,-12.789],.223,tint[(k+i+2*j)%6],5,.137,false)
      }
    }
    for(let j=0;j<4;j++){
      const v=x+(j-1.5)*1.19
      g.rod([v,.819,-8.991],[v,1.276,-8.991],.238,tint[(j+i)%6],5,.19)
    }
    return
  }
  for(const s of [-1,1]){
    g.box(x+s*4.781,.716,-12.833,.135,2.479,1.416,gold)
    g.box(x+s*1.551,.716,-13.169,.089,2.479,.686,linen)
  }
  for(let j=0;j<3;j++){
    const y=.719+j*.731
    g.box(x,y,-12.868,width,.068,1.023,casework)
    g.box(x,y+.673,-12.719,width,.036,.049,light)
    if(g.level===2)for(let k=0;k<7;k++){
      const u=x+(k-3)*1.288
      objects[i](g,u,y+.068,-12.789,(k+i+2*j)%6)
    }
  }
  for(let j=0;j<5;j++)objects[i](g,x+.989*(j-2),.819,-8.991,(j+i)%6)
}
