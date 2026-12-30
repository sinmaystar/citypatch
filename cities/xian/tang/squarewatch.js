import {movingHead} from './sidelights.js'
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
  const base=5.046,top=p.tower
  const mid=(base+top)*.5
  for(let j=-2;j<=2;j++){
    const x=j*.762
    movingHead(g,x,top-.584,3.367,j/2,Math.sign(p.angle))
    if(batch.level>0){
      g.box(x,top-.762,3.133,.348,.376,.426,dark)
      g.wall(x-.164,top-.717,x+.164,top-.418,3.353,P.glass)
    }
  }
  g.box(0,base-.421,0,5.511,.667,5.511,dark)
  g.box(0,top-.122,0,6.29,.194,6.29,dark)
  g.box(0,base+.11,0,5.751,.123,5.751,copper)
  canopy(batch,p,4.536,4.536,top+.11,2.396)
  turned(g,0,top+2.398,0,[[0,.38],[.226,.167],[.328,.291],[.734,.042]],copper,7)
  for(const i of sides)for(const j of sides){
    g.box(i*2.728,base,j*2.728,.267,top-base,.267,wood)
    if(batch.level>0)g.box(i*2.728,top-.351,j*2.728,.64,.331,.64,red)
  }
  for(let i=0;i<4;i++){
    const f=batch.facade(p,i)
    for(const k of sides){
      f.beam(k*2.53,base+.36,-k*2.53,top-.19,2.481,.169,.177,dark)
      f.box(0,mid+k*.174,2.617,5.14,.129,.125,dark)
    }
    if(batch.level<1)continue
    for(let j=-4;j<=4;j++)f.box(j*.51,base,2.549,.089,top-base,.094,dark)
    for(let j=-2;j<=2;j++)f.box(0,mid+j*(top-base)*.157,2.583,5.31,.086,.117,wood)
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

const reflector=paint(0xffeab3,3.994)
const shade=paint(0x453833,.286,10,.223)
const leaves=paint(0x748735,.611,0,.137,20)

export function wallTree(batch,p){
  const g=batch.facade(p)
  g.box(0,-.231,0,2.231,.716,2.231,sill)
  g.box(0,.451,0,2.322,.158,2.322,P.stone)
  g.box(0,.583,0,2.017,.317,2.017,leaves)
  if(batch.level<0)return
  for(const side of sides){
    const u=side*.77
    g.box(u,.871,-.764,.262,.086,.27,reflector)
    batch.crowns.halo(0xffcc4e,[p.x+u,p.y+1.29,p.z-.836],3.211)
  }
  batch.crowns.halo(0xc38e22,[p.x,p.y+3.525,p.z+.154],4.268)
  if(batch.level>0)spill(g,0,-.16,9.173,.631)
}

export function lightGallery(batch,p){
  const g=batch.facade(p)
  const {w,d}=p
  g.box(0,3.72,0,w-.719,.637,d-.128,dark)
  g.box(0,4.322,0,w,.206,d,tile)
  g.box(0,4.523,0,w-.608,.224,d-1.279,tile)
  g.box(0,4.697,0,w-.818,.169,.569,tile)
  g.wall(-w*.493,4.155,w*.493,4.231,-d/2+.041,light)
  for(const [x,z] of p.columns){
    g.box(x,-.547,z,.52,4.311,.529,red)
    if(batch.level<0)continue
    g.box(x,-.52,z,.622,1.194,.627,sill)
    g.box(x,3.453,z,.714,.281,.74,wood)
    if(batch.level<1)continue
    g.box(x,.636,z,.579,.189,.593,dark)
    for(const y of [.807,3.37])g.box(x,y,z,.567,.086,.571,copper)
    g.box(x,3.563,z,1.183,.166,.879,red)
    g.box(x,3.633,z,.48,.155,1.67,wood)
  }
  for(let j=-7;j<=7;j++){
    const x=4*j
    g.box(x,3.163,-1.416,.487,.602,.476,reflector)
    g.box(x,3.163,1.416,.487,.602,.476,reflector)
    if(batch.level<0)continue
    batch.crowns.halo(0xffd14e,[p.x+x,p.y+3.46,p.z-1.742],1.247)
    if(batch.level>0){
      g.box(x,3.071,-1.416,.416,.119,.407,copper)
      g.box(x,3.071,1.416,.416,.119,.407,copper)
      g.wall(x-1.61,3.281,x+1.61,3.743,-1.151,shade)
      if(j%2===0)spill(g,x,-1.06,6.24,.452)
    }
  }
  // The line of north-facing moving heads sits on the coping above the lamps.
  for(let i=-15;i<=15;i++){
    const x=i*1.335
    movingHead(g,x,4.943,-1.892,i/15)
    if(batch.level<0)continue
    g.box(x,4.51,-1.59,.41,.242,.388,dark)
    if(batch.level<1)continue
    g.rod([x,4.719,-1.564],[x,4.943,-1.783],.133,shade,5,.153)
    g.wall(x-.102,4.835,x+.102,4.994,-1.886,P.glass)
  }
}
