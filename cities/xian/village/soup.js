import {p} from './palette.js'

function pot(g,x,y,z,r){
  g.rod([x,y,z],[x,y+.241,z],r-.056,p.chrome,12,r)
  g.rod([x,y+.241,z],[x,y+.288,z],r+.013,p.frame,12)
  g.rod([x,y+.288,z],[x,y+.292,z],r-.009,p.flour,12)
  for(const side of [-1,1])g.box(x+side*r,y+.193,z,.143,.039,.067,p.black)
  for(let i=0;i<16;i++){
    const a=i*2.38,d=r*.747*Math.sqrt(i/16)
    const u=x+d*Math.cos(a),v=z+d*Math.sin(a)
    const tone=[p.tea,p.sage,p.crust,p.bamboo][i%4]
    g.box(u,y+.288,v,.04,.013,.024,tone)
  }
  g.rod([x+.024,y+.291,z-.076],[x+.163,y+.534,z-.219],.012,p.lead,5)
}

export function soup(g,{u,v,w,h}){
  const y=h
  const x=u-w*.267
  g.box(x,y,v,.649,.116,.587,p.cast)
  pot(g,x,y+.116,v,.293)
  g.box(u+.247,y,v+.014,.716,.036,.531,p.wood)
  for(let j=-1;j<=1;j++){
    for(let i=0;i<4;i++){
      const a=u+.248+j*.174,z=v+.052+(j%2)*.061
      g.rod([a,y+.037+.071*i,z],[a,y+.11+.071*i,z],.074,i%2?p.crust:p.flour,8)
    }
  }
  for(let j=0;j<2;j++){
    const a=u+w*.379,z=v-.124+j*.264
    for(let i=0;i<=j+2;i++){
      g.rod([a,y+.038*i,z],[a,y+.117+.038*i,z],.064,p.white,9,.13)
      g.rod([a,y+.117+.038*i,z],[a,y+.119+.038*i,z],.121,p.plaster,9)
    }
  }
}
