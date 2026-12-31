import {M,label} from './finishes.js'
import {hall} from './miniatures.js'

const sides=[-1,1]
const {sin,cos,ceil,PI}=Math

function local(f,s,{u,v},angle=0){
  return f.batch.facade({x:s.x+u,y:s.y,z:s.z+v,angle})
}

// A 3.3 m table with Hanyuan's three terraces and paired projecting
// wings. The buildings here are museum models at about 1:65.
function reconstruction(f){
  f.box(0,0,0,3.27,.73,3.27,M.wood)
  f.box(0,.73,0,3.3,.06,3.3,M.linen)
  f.box(0,.789,-.37,1.85,.18,.78,M.brickwork)
  f.box(0,.967,-.42,1.23,.039,.68,M.limestone)
  hall(f,0,-.42,.54,.27,.5,1.005,true)
  for(const k of sides){
    f.box(0,.785,.11+k*.063,1.52,k<0?.12:.065,.126,M.ash)
    f.box(1.13*k,.785,-.37,.58,.181,.109,M.ash)
    f.box(1.25*k,.785,.01,.18,.18,.73,M.ash)
    f.box(1.23*k,.785,.363,.555,.249,.392,M.brick)
    hall(f,1.23*k,.363,.13,.098,.32,1.034)
    f.quad(M.paper,[.799*k,.793,.903],[.94*k,.793,.903],[.94*k,.969,0],[.799*k,.969,0])
    if(f.level<2)continue
    for(let i=-5;i<=5;i++)f.box(i*.098,1.01,-.42+k*.281,.018,.32,.018,M.lacquer)
  }
  for(const k of sides)f.wall(-k*.51,.38,k*.51,.59,k*1.644,label('hanyuan'))
}

// A small interpretive cutaway. The photographed water channel has a
// tiled bottom, loose upstands, earthen shoulders and an upper gallery.
// Its original location has not been confirmed.
function section(f){
  f.box(0,0,0,3.31,.189,5.39,M.soil)
  f.box(0,.187,-2.491,3.31,.682,.41,M.soil)
  f.box(0,.187,2.492,3.31,.812,.41,M.soil)
  for(const k of sides){
    f.box(1.474*k,.18,0,.361,.873,5.39,M.ochre)
    f.box(.999*k,.18,.09,.579,.487,4.63,M.soil)
    f.box(.599*k,.18,0,.28,.133,4.57,M.clay)
    f.box(1.442*k,1.038,0,.428,.076,5.39,M.linen)
    for(const y of [1.29,1.59,1.91])f.box(1.41*k,y,0,.049,.04,5.38,M.steel)
    for(let i=-2;i<=2;i++)f.box(1.41*k,1.11,1.32*i,.051,.8,.061,M.steel)
  }
  f.box(0,1.04,-2.6,3.31,.29,.174,M.linen)
  f.box(0,1.88,-2.6,3.31,.05,.112,M.steel)
  f.box(0,1.21,-2.61,2.45,.084,.086,M.iron)
  f.wall(.84,.41,-.84,.84,-2.699,label('section'))
  if(f.level<1)return
  for(let i=0;i<16;i++){
    const z=-2.18+i*.283
    for(let j=-1;j<=1;j++)f.box(.207*j,.18,z,.198,.087+.009*sin(i+j),.273,M.brick)
    for(const k of sides){
      const chipped=sin(i*4.7+k)>.72
      const x=.452*k
      f.box(x,.182,z,.265,.344+.046*cos(i*1.3),.279,M.brickwork)
      if(!chipped){
        f.quad(M.brick,[x-k*.127,.483,z-.132],[x-k*.127,.483,z+.132],
          [x+k*.255,.714,z+.131],[x+k*.255,.714,z-.133])
        f.box(x,.517,z,.254,.039,.26,M.ash)
      }else f.box(.692*k,.314,z,.236,.154,.204,M.ash)
      const r=.076*cos(i*1.9+k)
      f.box((1.023+r)*k,.66,z,.499-r,.162+r,.311,M.soil)
    }
  }
  for(const v of [-1.47,.78])f.rod([0,.26,v],[0,.31,v],.044,M.steel,9)
}

function object(f,x,z,y,i){
  const m=i%2?M.ash:M.clay
  if(i%3){
    f.rod([x,y,z],[x,y+.129,z],.059,M.biscuit,8,.117)
    f.rod([x,y+.129,z],[x,y+.197,z],.117,m,8,.044)
    f.rod([x,y+.197,z],[x,y+.263,z],.044,m,8,.057)
    f.rod([x,y+.263,z],[x,y+.272,z],.039,M.mahogany,8)
  }else{
    f.box(x,y,z,.321,.076,.226,M.ash)
    f.rod([x,y+.214,z-.062],[x,y+.214,z+.054],.155,m,12)
    if(f.level<2)return
    for(let j=0;j<8;j++){
      const a=PI*j/4
      f.rod([x,y+.214,z+.059],[x+.121*cos(a),y+.214+.121*sin(a),z+.063],.012,M.brick,5,.024)
    }
  }
}

function showcase(f,box){
  const {width,depth,work,height}=box
  const continuous=work==='long',w=width*.5,d=depth*.5
  f.box(0,0,0,width,.7,depth,M.mahogany)
  f.box(0,.678,0,width,.051,depth,M.linen)
  if(continuous){
    f.box(0,height-.11,0,width,.11,depth,M.wood)
    const n=ceil(width/1.67)
    if(f.level>0){
      for(let i=0;i<n;i++){
        const x=width*((i+.5)/n-.5)
        f.box(x,height-.134,0,1.18,.027,.071,M.warm)
        f.box(x,.722,0,.68,.18,.41,M.ash)
        object(f,x,.026,.911,i)
        f.box(x,.742,.386,.416,.118,.038,M.linen)
        if(i%3===0)f.wall(x-.194,.751,x+.194,.849,.408,label('end'))
      }
    }
  }else if(f.level>0)object(f,0,0,.734,work==='small'?1:0)
  for(const k of sides){
    f.box(0,height-.032,k*(d-.02),width,.032,.04,M.bronze)
    for(const a of sides)f.box(k*(w-.02),.68,a*(d-.02),.04,height-.68,.04,M.iron)
  }
}

export function study(f,s){
  const {w,d}=s
  f.box(0,3.77,0,w*2,.44,d*2,M.plaster)
  f.box(0,4.21,0,w*2,.2,d*2,M.stone)
  f.box(0,-.66,7.8,30.5,4.43,5.6,M.plaster)
  for(const k of sides){
    f.box(k*19.825,-.66,0,9.15,4.43,2*d,M.brickwork)
    f.box(k*8.825,-.66,-10.39,12.85,4.43,.42,M.ochre)
    f.box(k*2.442,0,-10.62,.086,3.54,.12,M.bronze)
    if(f.level<0)continue
    f.box(k*2.54,3.23,-10.38,1.74,.31,.92,M.wood)
    f.box(k*11.5,1.02,-10.615,5.6,1.33,.093,M.iron)
    for(let i=0;i<5;i++)f.box(k*(9.34+1.08*i),1.14,-10.677,.982,1.07,.12,M.louver)
  }
  f.box(0,2.74,-10.67,6.6,.751,.245,M.mahogany)
  f.wall(2.67,2.81,-2.67,3.43,-10.8,label('study'))
  if(f.level<0)return
  f.wall(2.11,2.74,-2.11,3.47,4.987,label('exhibit'))
  for(const k of [-2,-1,0,1,2]){
    const x=k*6.22
    f.box(x,3.51,-2.53,.097,.27,14.74,M.iron)
    for(let i=-3;i<=3;i++){
      f.box(x,3.39,-2.53+i*2.17,.26,.21,.39,M.ash)
      f.box(x,3.37,-2.53+i*2.17,.223,.024,.328,M.warm)
    }
  }
  for(const b of s.boxes){
    // Face the objects and their labels into the room on all three walls.
    const side=b.width<b.depth
    const turn=side?Math.sign(b.u)*PI/2:PI
    const face=local(f,s,b,b.work==='long'?turn:0)
    if(b.work==='section')section(face)
    else if(b.work==='reconstruction')reconstruction(face)
    else showcase(face,side?{...b,width:b.depth,depth:b.width}:b)
  }
}

export function studyGlass(f,s){
  for(const {work,u,v,width,depth,height} of s.boxes){
    if(work==='section'){
      f.wall(u-1.41,1.31,u+1.41,1.91,v-2.58,M.glass)
      for(const k of sides){
        const x=u+1.4*k
        f.quad(M.glass,[x,1.11,v+2.61],[x,1.11,v-2.61],[x,1.91,v-2.61],[x,1.91,v+2.61])
      }
    }else{
      const a=width/2,b=depth/2,low=work==='reconstruction' ? .78 : .725
      for(const k of sides){
        f.wall(u-k*a,low,u+k*a,height,v+k*b,M.glass)
        const x=u+a*k
        f.quad(M.glass,[x,low,v+b],[x,low,v-b],[x,height,v-b],[x,height,v+b])
      }
      if(work!=='long')f.floor(u-a,v-b,u+a,v+b,height,M.glass)
    }
  }
}
