import {M,paint} from '../../heritage/finishes.js'
import {roof} from '../../heritage/roof.js'
import {column,bracket,beam,window,wood,clay,ochre,sage} from '../timber.js'
import {paper} from '../print.js'

const {cos,sin,PI}=Math
const rug=paint(0xc6b79d,.612,paper.rug,.19)
const ceiling=paint(0x9e886b,.59,paper.coffer,.18)
const lacquer=paint(0x633422,.42,3,.251)
const low=paint(0x343127,.34,3,.178)
const timber=paint(0x643c2c,.51,3,.292)
const white=paint(0xc2bcb2,.531,3,.148)
const brass=paint(0xb48b53,.722,3,.62)
const cutout=paint(0xd2b88a,.612,15,.143)
const shadow=paint(0x17221e,.137,0,.233)
const teal=paint(0x2a504a,.697,3,.298)

// A suspended octagon steps from the four main beams to a smaller
// pointed ceiling. The interlocking timbers turn by half a bay at each tier.
function lantern(g){
  const point=(i,r,y,offset)=>{
    const a=(i+offset)*PI/4
    return [r*cos(a),y,r*sin(a)]
  }
  for(let j=0;j<5;j++){
    const h=5.987+j*.354,r=3.132-j*.513
    const at=(i,y,d=0)=>point(i,r+d,h+y,.5*j)
    for(let i=0;i<8;i++){
      const a=at(i,0),b=at(i+1,0),c=at(i+1,.197),d=at(i,.197)
      g.quad(j%2?teal:timber,a,b,c,d)
      const e=at(i+.5,.354,-.513),f=at(i+1.5,.354,-.513)
      g.quad(M.fret,d,c,f,e)
      g.quad(j%2?sage:timber,a,b,at(i+1,.053,.183),at(i,.053,.183))
      if(g.level!==2)continue
      g.rod(a,b,.053,brass,5,.053,false)
      g.rod(d,e,.056,ochre,4,.056,false)
      g.rod(d,at(i-.5,.354,-.513),.068,timber,4,.068,false)
    }
  }
  g.rod([0,7.741,0],[0,8.406,0],.63,M.brocade,8,.022)
  if(g.level<1)return
  g.rod([0,5.67,0],[0,7.792,0],.028,brass,5)
  g.rod([0,5.44,0],[0,5.669,0],.357,M.lamp,8,.171)
  g.rod([0,5.382,0],[0,5.45,0],.22,brass,8,.364)
}

function niche(g,s){
  const v=.927-s.back
  g.box(0,s.deck,v-.341,3.787,4.143,.788,timber)
  if(g.level<0)return
  g.wall(-1.652,.579,1.652,4.386,v+.078,cutout,[0,0,3,4])
  g.wall(-1.236,.621,1.236,3.769,v+.096,shadow)
  g.wall(-1.093,.657,1.093,2.706,v+.135,teal)
  const n=g.level===2?16:8
  for(let i=0;i<n;i++){
    const a=PI*i/n,b=PI*(i+1)/n
    const arch=t=>[1.093*cos(t),2.702+1.132*sin(t),v+.146]
    g.quad(teal,arch(a),arch(b),[0,2.701,v+.146],arch(a))
    if(g.level>0)g.rod(arch(a),arch(b),.068,brass,6,.068,false)
  }
  if(g.level<1)return
  for(const side of [-1,1]){
    column(g,1.572*side,v+.177,.494,4.276,.12,teal)
    g.box(1.104*side,.572,v+.152,.121,2.142,.132,brass)
    g.box(1.923*side,.5,v+.093,.126,4.091,.209,wood)
  }
  g.box(0,4.268,v+.265,4.041,.221,.389,wood)
  g.wall(-1.89,4.286,1.89,4.46,v+.466,M.border,[0,0,5,1])
}

function interior(g,t,s){
  const {w,d,deck:y,half,back}=s
  const front=d-1.617
  t.floor(-w,-d,w,front,y+.015,rug,[0,0,23,10])
  t.floor(-half,-back,half,-d,y+.015,rug,[0,0,11,9])
  for(let j=0;d-3.027-1.423*j> -back+.181;j++){
    const z=d-3.027-1.423*j,r=z<=-d?half:w
    g.floor(-r,z-.039,r,z+.039,y+.021,teal)
    if(g.level>0)g.floor(-r,z-.012,r,z+.012,y+.026,M.border,[0,0,r,1])
  }
  // Leave an opening between four beams. The timber lantern is
  // visible from the entrance as well as directly below the coffer.
  const top=6.406,a=3.177
  for(const side of [-1,1]){
    t.floor(side*a,-d,side*w,d,top,ceiling,[0,0,8,12])
    t.floor(-a,side*a,a,side*d,top,ceiling,[0,0,5,4])
    g.box(side*a,5.787,0,.259,.621,d*2,wood)
    g.box(0,5.937,side*a,w*2,.433,.32,wood)
    g.wall(-w,6.007,w,6.341,side*a+.176,M.beam,[0,0,8,1])
  }
  t.floor(-half,-back,half,-d,6.064,ceiling,[0,0,9,9])
  if(!s.dapi)for(const x of [-1,1])for(const z of [-1,1]){
    const p=[x*a,top,z*a],r=[x*a,top,0],q=[0,top,z*a]
    g.quad(timber,p,r,q,p)
  }
  if(s.dapi){
    t.floor(-a,-a,a,a,top,ceiling,[0,0,4,4])
    for(const side of [-1,1]){
      g.box(0,5.881,a*side/2,a*2,.421,.256,timber)
      if(g.level<1)continue
      for(const x of [-a/2,a/2]){
        const z=a*side/2
        g.rod([x,5.344,z],[x,5.892,z],.031,brass,5)
        g.rod([x,5.134,z],[x,5.357,z],.311,M.lamp,8,.244)
        g.rod([x,5.087,z],[x,5.144,z],.157,brass,8,.333)
      }
    }
  }else lantern(g)
  if(g.level<1)return
  for(const z of [-15.021,-d,-4.179,3.058]){
    const span=z<=-d?half:w
    g.box(0,5.634,z,span*2,.45,.371,timber)
    g.wall(-span,5.683,span,5.968,z+.192,M.beam,[0,0,span*.716,1])
    if(g.level===2)g.box(0,5.601,z,span*2,.041,.409,brass)
  }
  for(const x of [-4.276,4.276]){
    g.box(x,5.609,-7.152,.369,.422,26.3,timber)
  }
  // Timber dado returns around the rear bay. Keep the mihrab clear.
  g.wall(-half,y,half,1.322,-back+.181,timber,[0,0,half,1])
  g.box(0,1.271,-back+.187,2*half,.091,.124,wood)
  for(const side of [-1,1]){
    g.box(side*(half-.185),y,-(back+d)/2,.061,.835,back-d,timber)
    g.box(side*(half-.197),1.271,-(back+d)/2,.119,.091,back-d,wood)
    g.box(side*(half-.213),5.281,-(back+d)/2,.171,.298,back-d,teal)
  }
  g.box(0,5.281,-back+.212,2*half,.298,.177,teal)
  g.wall(-half,5.304,half,5.545,-back+.309,M.beam,[0,0,7,1])
}

function doors(g,s){
  const {w,d,entry}=s
  const plane=d-1.61
  g.box(0,4.188,plane,w*2,2.398,.326,low)
  for(const side of [-1,1]){
    g.box(side*(w+entry)/2,s.deck,plane,(w-entry),3.75,.204,low)
    if(g.level<0)continue
    const n=5,bay=(w-entry)/n
    for(let i=0;i<n;i++){
      const x=side*(entry+bay*(i+.5))
      window(g,x,s.deck+.058,plane+.116,bay/2-.026,3.619)
      g.wall(x-bay*.472,1.72,x+bay*.472,3.94,plane-.123,M.lattice,[0,0,3,3])
    }
    g.box(side*(entry+.041),s.deck,plane,.171,3.768,.436,timber)
  }
  if(g.level<0)return
  g.wall(-w,4.282,w,5.232,plane+.191,cutout,[0,0,23,1.3])
  beam(g,w,5.927,d)
  for(let i=0;i<=5;i++){
    const x=w*(2*i/5-1)
    bracket(g,x,6.267,d-.011)
    if(g.level>0&&i<5){
      g.box(x+w/5,5.284,d-.43,w*.384,.053,.071,brass)
      g.box(x+w/5,5.235,d-.411,.751,.049,.079,M.lamp)
    }
  }
  g.floor(-w,plane,w,d+.836,6.484,M.soffit)
}

export function sanctuary(batch,letters,s){
  const {w,d,back,half}=s
  const g=batch.facade(s)
  for(const {x,z,w,d,h} of s.slabs){
    g.box(x,-.163,z,2*w,h+.163,d*2,M.stone)
    if(g.level>=0)g.floor(x-w,z-d,x+w,z+d,h+.006,M.walk,[0,0,w,d])
  }
  for(const side of [-1,1]){
    g.box(side*w,.207,0,.324,6.399,d*2,white)
    g.box(side*half,.207,-(back+d)/2,.324,5.976,back-d,white)
    g.box(side*(w+half)*.5,.207,-d,w-half,6.367,.324,white)
  }
  g.box(0,.207,-back,2*half,5.976,.331,white)
  doors(g,s)
  niche(g,s)
  for(const [x,z] of s.posts)column(g,x,z,s.deck,z< -d?5.942:6.038,.227,lacquer)
  roof(batch,s,s.cover)
  roof(batch,s.annex,s.annex.cover)
  if(s.rear){
    const f=batch.facade(s.rear)
    f.box(0,-.195,0,2*s.rear.w,5.697,2*s.rear.d,M.brick)
    roof(batch,s.rear,s.rear.cover)
  }
  if(g.level<0)return
  for(const i of [1,3]){
    const f=batch.facade(s,i)
    f.wall(-d,.467,d,6.566,w+.192,M.brick,[0,-2.45,d*.873,0])
    f.wall(-d,.465,d,1.427,w+.211,M.dark,[0,-.53,d*.873,0])
    f.wall(-d,.452,d,1.372,w-.187,timber,[0,0,d,1.21])
    f.box(0,1.253,w-.222,d*2,.121,.133,wood)
    f.box(0,5.387,w-.275,d*2,.224,.282,sage)
    for(let j=-2;j<=2;j++){
      const x=j*(s.dapi?2.663:2.92)
      window(f,x,2.23,w+.214,1.127,2.861)
      f.wall(x-1.144,2.281,x+1.144,4.983,w-.171,shadow)
      f.wall(x-1.021,2.416,x+1.021,4.872,w-.191,cutout,[0,0,3,3])
      if(f.level<1)continue
      for(const u of [x-1.073,x,x+1.073])f.box(u,2.283,w-.234,.087,2.71,.161,timber)
      f.box(x,2.17,w-.281,2.479,.156,.297,M.stone)
      f.box(x,4.231,w-.292,2.174,.076,.093,timber)
    }
  }
  for(const [x,z] of s.posts)if(z<d-1.72){
    bracket(g,x,z< -d?5.734:5.816,z,clay)
  }
  interior(g,letters.facade(s),s)
}
