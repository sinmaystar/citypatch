import {paint} from '../heritage/finishes.js'
import {P} from './material.js'
import {spill,turned} from './carpentry.js'

const sides=[-1,1]
const dark=paint(0x3b2921,.123,10,.167)
const wood=paint(0x633a32,.211,10,.177)
const red=paint(0x84382a,.381,10,.169)
const copper=paint(0x8e693b,.517,0,.372)
const tile=paint(0x373635,.088,2,.161,29)
const sill=paint(0x8a8379,.154,9,.124)
const light=paint(0xf2b965,2.51)

function canopy(batch,p,w,d,y,h){
  const run=Math.min(w,d)
  const n=batch.level<0?2:6
  const pitch=batch.level>0?[0,.48,.82,1]:[0,1]
  for(let k=0;k<4;k++){
    const f=batch.facade(p,k)
    const r=k%2?d:w,b=k%2?w:d
    const pt=(u,t,v=0)=>[u*(r-run*t),y+h*t*(.448+.552*t)+.384*(1-t)**2*u**6+v,b-run*t]
    for(let i=0;i<n;i++){
      const u=i*2/n-1,v=(i+1)*2/n-1
      for(let j=1;j<pitch.length;j++){
        const a=pitch[j-1],c=pitch[j]
        f.quad(tile,pt(u,a),pt(v,a),pt(v,c),pt(u,c),[u*r*4,a*9,v*r*4,c*9])
      }
      if(batch.level<0)continue
      f.quad(dark,pt(u,0,-.19),pt(v,0,-.19),pt(v,0),pt(u,0))
      f.quad(wood,pt(u,0,-.19),pt(v,0,-.19),pt(v,.48,-.19),pt(u,.48,-.19))
    }
  }
}

function lanternTower(batch,p){
  const g=batch.facade(p)
  const base=4.846,top=10.792
  g.box(0,base-.421,0,5.511,.667,5.511,dark)
  g.box(0,top-.122,0,6.29,.194,6.29,dark)
  g.box(0,base+.11,0,5.751,.123,5.751,copper)
  canopy(batch,p,4.029,4.029,top+.11,1.912)
  turned(g,0,top+1.923,0,[[0,.38],[.226,.167],[.328,.291],[.734,.042]],copper,7)
  for(const i of sides)for(const j of sides){
    g.box(i*2.593,base,j*2.593,.267,top-base,.267,wood)
    if(batch.level>0)g.box(i*2.593,top-.351,j*2.593,.64,.331,.64,red)
  }
  for(let i=0;i<4;i++){
    const f=batch.facade(p,i)
    for(const k of sides){
      f.beam(k*2.53,base+.36,-k*2.53,top-.19,2.481,.169,.177,dark)
      f.box(0,base+2.79+k*.174,2.617,5.14,.129,.125,dark)
    }
    if(batch.level<1)continue
    for(let j=-4;j<=4;j++)f.box(j*.51,base,2.549,.089,top-base,.094,dark)
    for(let j=-1;j<=1;j++)f.box(0,base+2.84+j*1.412,2.583,5.31,.086,.117,wood)
    f.box(0,top-.22,2.883,6.24,.316,.46,red)
  }
}

export function serviceHall(batch,p){
  const {w,d,h,tower}=p
  const top=tower?3.84:h-.923
  const g=batch.facade(p)
  g.box(0,-.42,0,w,.981,d,sill)
  g.box(0,.541,0,w-.081,top-.44,d-.081,red)
  g.box(0,top-.163,0,w+.263,.192,d+.287,dark)
  canopy(batch,p,w*.5+.705,d*.5+.742,top+.216,tower?1.193:.702)
  if(tower)lanternTower(batch,p)
  if(batch.level<0)return
  for(let i=0;i<4;i++){
    const f=batch.facade(p,i),r=f.frame.w/2,b=f.frame.d/2
    const n=Math.ceil(r*.713)
    for(let j=0;j<=n;j++){
      const x=(2*j/n-1)*(r-.114)
      f.box(x,.488,b-.11,.193,top-.61,.224,wood)
      if(!j||i===2&&!tower)continue
      const a=x-2*(r-.114)/n
      const tint=tower||j%2?P.loggia:P.screen
      f.wall(a+.219,1.019,x-.218,top-.526,b-.023,tint,[0,0,1,1],[.56,.53,.381,.403])
    }
    if(batch.level>0){
      f.box(0,top-.456,b+.021,2*r,.156,.237,wood)
      f.wall(-r+.136,top-.346,r-.136,top-.312,b+.143,light)
    }
    if(batch.level>1&&i===0)spill(f,0,b+.532,7.335,.767)
  }
}
