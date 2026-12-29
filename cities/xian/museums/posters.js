import {P,lettering} from './finishes.js'

const sides=[-1,1]

// A pen drawing of a high-footed cup against the red exhibition cloth.
function cup(g,x,z){
  const rim=[[1.45,.487],[1.52,.474],[1.63,.163],[1.703,.102],
    [1.946,.103],[2.014,.279],[2.21,.674],[2.44,.811],[2.874,.866],[2.918,.913]]
  for(let i=1;i<rim.length;i++){
    const [a,w]=rim[i-1],[b,r]=rim[i]
    g.quad(i===7?P.foil:P.copper,[x-w,a,z],[x+w,a,z],[x+r,b,z],[x-r,b,z])
  }
  g.wall(x-.866,2.715,x+.866,2.84,z+.008,P.border,[0,0,12,1])
  for(const s of sides)g.wall(x+s*.29,2.341,x+s*.343,2.682,z+.012,P.foil)
  g.wall(x-.769,2.41,x+.769,2.467,z+.012,P.foil)
}

function palace(g,z){
  const roof=(x,y,w,h)=>{
    for(const s of sides){
      const a=x+s*w,b=x+s*w*.772
      g.quad(P.copper,[x,y,z],[a,y,z],[b,y+h,z],[x,y+h,z])
      g.quad(P.foil,[a,y,z],[a+s*.132,y+.113,z],[a,y+.095,z],[b,y+.08,z])
      g.wall(x,y-.061,a,y+.049,z+.01,P.foil)
    }
    g.wall(x-w*.815,y+h-.012,x+w*.815,y+h+.067,z+.01,P.foil)
    g.wall(x-w*.72,y-.424,x+w*.72,y,z-.006,P.poster)
    for(let i=-2;i<=2;i++){
      const j=x+w*i*.337
      g.wall(j-.032,y-.411,j+.032,y-.059,z+.007,P.copper)
    }
  }
  const x=3.78
  g.wall(.098,1.05,7.52,1.576,z-.023,P.copper)
  roof(x,2.662,1.341,.479)
  roof(x,1.985,1.654,.486)
  for(const s of sides){
    roof(x+s*2.563,1.938,.88,.311)
    g.wall(x+s*1.14,1.608,x+s*1.997,1.817,z-.013,P.copper)
    g.wall(x+s*1.14,1.804,x+s*1.997,1.883,z+.017,P.foil)
  }
}

function collection(g,z){
  lettering(g,'gallery',3.75,2.614,z,6.68,.567,P.label)
  lettering(g,'dynasties',3.75,1.775,z,6.18,.374,P.label)
  const rows=[['zhou','tripod','chimes'],['qin','warrior','tiger'],
    ['han','tiles','tree'],['tang','camel','horse']]
  for(const [i,row] of rows.entries())for(const [j,key] of row.entries()){
    lettering(g,key,[-6.1,-3.89,-1.541][j],2.99-i*.511,z,j===2?2.53:2,.26,j?P.copper:P.foil)
  }
}

export function poster(g,site){
  const edge=site.d/2+.295,treasures=site.name==='treasures'
  g.box(0,.763,edge,15.47,3.13,.164,P.bronze)
  const z=edge+.097
  g.wall(-7.593,.866,0,3.796,z,treasures?P.poster:P.inkBoard)
  g.wall(0,.866,7.593,3.796,z,treasures?P.inkBoard:P.poster)
  if(g.level<1)return
  for(const y of [.967,3.642])g.wall(-7.48,y,7.48,y+.026,z+.009,P.foil)
  if(treasures){
    lettering(g,'treasures',-4.907,2.393,z+.03,4.37,.759,P.foil)
    lettering(g,'hejiacun',-4.907,1.654,z+.03,4.37,.338,P.label)
    cup(g,-1.648,z+.031)
    palace(g,z+.048)
  }else collection(g,z+.036)
  if(g.level<2)return
  for(const x of [-7.593,0,7.593])g.box(x,.842,z,.034,2.979,.054,P.bronze)
  for(const x of [-5.85,-1.99,1.99,5.85]){
    g.box(x,3.926,z-.166,.075,.058,.7,P.bronze)
    g.box(x,3.892,z+.148,.836,.087,.126,P.bronze)
    g.floor(x-.386,z+.101,x+.386,z+.191,3.887,P.linear)
  }
}
