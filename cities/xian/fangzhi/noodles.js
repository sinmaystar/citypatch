import {P,board} from './finish.js'

function meals(g){
  for(const side of [-1,1]){
    const x=side*2.78,z=-2.13
    g.box(x,0,z,.217,.773,.282,P.dark)
    g.box(x,.744,z,1.281,.092,.777,P.oak)
    for(const dir of [-1,1]){
      g.box(x,0,z+.839*dir,1.12,.417,.369,P.oxide)
      g.box(x,.408,z+.839*dir,1.143,.039,.382,P.tan)
      if(g.level<2)continue
      const c=x+dir*.231
      g.rod([c,.836,z],[c,.981,z],.061,P.white,9,.136,false)
      g.rod([c,.945,z],[c,.962,z],.115,P.tan,9)
      for(const dx of [0,.053])g.rod([c-.133,.944,z+dx],[c+.218,1.104,z+dx],.011,P.brass,4)
    }
  }
  g.box(0,0,-4.149,5.141,.956,.856,P.indigo)
  g.box(0,.954,-4.149,5.244,.084,.942,P.zinc)
  g.box(0,.796,-3.672,5.143,.107,.093,P.tan)
  g.box(0,.236,-3.706,2.327,.508,.057,P.claret)
  board(g,'noodles',0,.276,-3.671,.879,.422,P.claret)
  g.box(0,1.914,-5.686,5.091,.838,.144,P.claret)
  g.box(0,2.734,-5.643,5.213,.113,.32,P.steel)
  board(g,'menu',0,2.061,-5.608,4.059,.511,P.claret)
  if(g.level<1)return
  service(g)
  for(const x of [-2.52,0,2.52]){
    g.box(x,3.203,-2.452,1.687,.142,.249,P.iron)
    g.box(x,3.167,-2.452,1.52,.042,.161,P.strip)
  }
}

export function eatery(batch,s){
  const {x,w,d}=s.eat
  const g=batch.facade(s),a=w/2,z=s.d/2
  const l=x-a,r=x+a
  g.wall(-s.w/2,-1.44,l,3.36,z,P.brick)
  g.wall(r,-1.44,s.w/2,3.36,z,P.brick)
  g.wall(l,2.89,r,3.36,z,P.tile)
  g.wall(l,0,r,1.89,z-d,P.porcelain)
  g.wall(l,1.89,r,3.36,z-d,P.plaster)
  g.floor(l,z-d,r,z,3.36,P.cement)
  g.floor(l,z-d,r,z,0,P.inside)
  g.wall(l,-1.14,r,0,z,P.base)
  for(const dir of [-1,1]){
    const b=x+dir*a
    g.quad(P.porcelain,[b,0,z],[b,0,z-d],[b,1.38,z-d],[b,1.38,z])
    g.quad(P.plaster,[b,1.38,z],[b,1.38,z-d],[b,3.36,z-d],[b,3.36,z])
    const c=x+dir*(a-.894)
    g.box(c,0,z,1.788,2.91,.154,P.patina)
    g.wall(c-.744,.69,c+.744,2.749,z+.085,P.glass,[0,0,3,3])
    g.box(c-dir*.849,0,z+.067,.151,2.91,.128,P.brass)
  }
  const c=g.frame.c,b=g.frame.s
  meals(batch.facade({...s,x:s.x+c*x-b*z,z:s.z+b*x+c*z}))
}

function service(g){
  // A stack of bamboo steamers, a condiment station and a serving shelf.
  for(let i=0;i<4;i++){
    const y=1.038+i*.117
    g.rod([-1.982,y,-4.16],[-1.982,y+.117,-4.16],.338,P.tan,14)
    g.rod([-1.982,y+.083,-4.16],[-1.982,y+.118,-4.16],.342,P.oak,14,.342,false)
  }
  g.rod([-1.982,1.506,-4.16],[-1.982,1.569,-4.16],.341,P.tan,14,.247)
  g.box(-1.982,1.572,-4.16,.158,.047,.039,P.oak)
  for(const x of [-1.113,1.45]){
    g.rod([x,1.038,-3.93],[x,1.197,-3.93],.062,P.oxide,8,.091,false)
    for(let j=0;j<7;j++){
      const a=Math.sin(j*2.43),b=Math.cos(j*2.43)
      g.rod([x+a*.034,1.067,-3.93+b*.034],[x+a*.086,1.33,-3.93+b*.079],.009,P.tan,4,.009,false)
    }
  }
  for(const [x,h] of [[-1.322,1.214],[1.693,1.251]]){
    g.rod([x,1.038,-3.989],[x,h,-3.989],.086,P.claret,9,.102)
    g.rod([x,h,-3.989],[x,h+.036,-3.989],.108,P.zinc,9,.067)
  }
  for(let j=0;j<5;j++){
    const y=1.04+j*.043
    g.rod([2.167,y,-4.212],[2.167,y+.127,-4.212],.084,P.white,10,.171,false)
  }
  g.box(2.054,1.198,-5.53,.896,.109,.445,P.oak)
  for(const sign of [-1,1]){
    const x=sign*3.06
    g.box(x,.135,-5.483,1.62,.797,.424,P.verdigris)
    g.box(x,.934,-5.39,1.737,.093,.76,P.zinc)
    g.rod([x-.614,1.811,-5.62],[x+.614,1.811,-5.62],.029,P.iron,5)
    for(let j=-1;j<=1;j++){
      const u=x+j*.301
      g.rod([u,1.82,-5.62],[u,1.419,-5.6],.016,P.iron,5)
      g.rod([u,1.411,-5.638],[u,1.411,-5.548],.116,P.steel,10,.048)
    }
  }
  g.box(-3.123,2.183,-5.407,1.51,.356,.68,P.steel)
  g.box(-3.123,2.532,-5.471,.563,.807,.424,P.zinc)
  g.box(3.109,1.935,-5.661,.796,1.037,.128,P.iron)
  g.wall(2.759,1.971,3.458,2.931,-5.582,P.paperArt)
}
