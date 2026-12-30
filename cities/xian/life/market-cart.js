import {tau} from '../../../src/models/structures/kit.js'

const tube=0x4a3732,edge=0x736055,plate=0x635555,black=0x211e1c
const tyre=0x464142,zinc=0x939290,chrome=0xd6d3ca,glass=0x514744
const tile=0x56585b,glaze=0x777678,clay=0x929294
const sides=[-1,1]
const {cos,sin}=Math

function wheels(k,x,z){
  k.rod(tyre,[x-.028,.082,z],[x+.028,.082,z],.082,.082,16)
  for(const side of sides){
    const hub=x+.028*side,axle=hub+.016*side
    k.rod(tyre,[hub,.082,z],[hub+.003*side,.082,z],.082,.052,16)
    k.rod(chrome,[hub+.003*side,.082,z],[hub+.006*side,.082,z],.053,.008,16)
    k.rod(zinc,[hub+.003*side,.082,z],[axle,.082,z],.014,.014,8)
    k.rod(black,[axle,.082,z],[axle+.002*side,.082,z],.014,0,8)
    k.box(zinc,axle,.132,z-.019,.007,.118,.047)
  }
  k.box(zinc,x,.185,z-.022,.122,.017,.092)
  k.box(black,x,.198,z-.023,.081,.021,.071)
}

function end(k,x,y){
  const lip=.06
  const ring=(i,r,z)=>[x+r*cos(i*tau/16),y+r*sin(i*tau/16),z]
  for(let i=0;i<16;i++){
    k.face(tile,ring(i,lip,-.972),ring(i+1,lip,-.972),ring(i+1,lip,-1.031),ring(i,lip,-1.031))
    k.face(clay,ring(i,lip,-1.031),ring(i+1,lip,-1.031),ring(i+1,.051,-1.033),ring(i,.051,-1.033))
    k.face(tile,ring(i,.051,-1.033),ring(i+1,.051,-1.033),[x,y,-1.032])
    const r=.036+(i%2)*.012,R=.048-(i%2)*.012
    k.face(glaze,ring(i,r,-1.034),ring(i+1,R,-1.034),[x,y,-1.04])
    if(i%2===0){
      // A scalloped rosette stands proud of the dark ground of the tile.
      const a=ring(i+.32,.017,-1.041),b=ring(i+1,.043,-1.04)
      const c=ring(i+1.68,.017,-1.041),d=ring(i+1,.005,-1.044)
      const mid=ring(i+1,.021,-1.047)
      k.face(clay,a,b,mid)
      k.face(glaze,b,c,mid)
      k.face(tile,c,d,mid,a)
    }
  }
}

function roof(k){
  // Lightweight moulded tiles wrap the metal canopy. Keep the underside
  // level across the retractable shutters.
  k.box(black,0,2.49,0,2.482,.041,1.929)
  for(const side of sides){
    k.face(tile,[-1.258,2.573,0],[1.258,2.573,0],[1.258,2.493,.997*side],[-1.258,2.493,.997*side])
    k.face(tile,[1.252*side,2.573,0],[1.252*side,2.482,.988],[1.252*side,2.482,-.988])
    k.box(tube,1.212*side,2.486,0,.067,.059,1.928)
    for(let i=0;i<18;i++){
      const x=.14*i-1.19
      for(let j=0;j<6;j++){
        const sample=(n,z)=>[x+.056*cos(n*tau/12),2.563+.057*sin(n*tau/12)-.071*z,z*side]
        k.face((j===1||j===4)?glaze:tile,sample(j,0),sample(j+1,0),sample(j+1,1.02),sample(j,1.02))
      }
      if(side<0)end(k,x,2.497)
    }
  }
  k.rod(tile,[-1.257,2.561,0],[1.257,2.561,0],.076,.076,12)
  for(const side of sides)k.rod(glaze,[side*1.254,2.561,0],[side*1.275,2.561,0],.078,.002,12)
}

function urn(k,x){
  const z=.538
  function layer(c,y,r,h,R=r){
    k.rod(c,[x,y,z],[x,y+h,z],r,R,22)
  }
  layer(black,.926,.173,.036)
  layer(zinc,.962,.166,.402,.174)
  layer(plate,1.314,.179,.022)
  layer(black,1.36,.179,.023)
  layer(chrome,1.383,.177,.024,.039)
  layer(black,1.407,.038,.034)
  layer(black,1.441,.041,.004,0)
  for(const side of sides)k.box(black,x+side*.187,1.31,z,.046,.034,.129)
  k.box(plate,x,1.045,z-.19,.038,.037,.084)
  k.box(black,x,1.041,z-.226,.028,.072,.032)
  k.box(0xaa2722,x,1.091,z-.213,.021,.015,.067)
  k.box(0xefd5ad,x,1.212,z-.176,.109,.093,.008)
  for(let j=0;j<3;j++)k.box(glass,x,1.231-j*.021,z-.182,.076-.01*j,.009,.004)
}

export function marketCart(k,lamp){
  for(const s of sides){
    for(const z of [-.746,.759]){
      wheels(k,1.127*s,z)
      const x=1.186*s
      k.box(tube,x,1.332,z,.058,2.292,.056)
      k.box(edge,x+s*.029,1.479,z,.005,1.927,.012)
      for(const y of [.322,.817,2.077,2.461])k.box(zinc,x,y,z-.03,.017,.013,.005)
    }
    k.box(tube,1.183*s,.233,0,.064,.061,1.682)
    k.box(tube,1.19*s,.583,0,.048,.651,1.728)
    k.box(edge,1.216*s,.586,0,.007,.551,1.522)
    k.box(tube,1.22*s,.586,0,.006,.523,1.494)
    k.box(tube,1.191*s,2.27,0,.071,.439,1.841)
    k.box(edge,1.228*s,2.266,0,.013,.364,1.751)
    k.box(tube,1.236*s,2.266,0,.007,.343,1.731)
    k.box(tube,1.198*s,1.987,0,.024,.096,1.727)
    k.box(zinc,1.197*s,1.941,0,.021,.011,1.717)
    k.box(glass,.585*s,.604,.822,1.144,.698,.029)
    k.box(zinc,s*.107,.701,.841,.112,.023,.023)
  }
  k.box(tube,0,.228,0,2.452,.066,1.749)
  k.box(tube,0,.529,-.898,2.432,.731,.093)
  k.box(tube,0,2.272,-.899,2.428,.487,.11)
  k.box(tube,0,2.253,.823,2.416,.442,.068)
  k.box(tube,0,.872,-.496,2.438,.102,.844)
  k.box(chrome,0,.919,-.499,2.456,.021,.889)
  k.box(zinc,0,.901,.533,2.34,.043,.619)
  k.box(chrome,0,.926,.533,2.359,.008,.626)
  for(const y of [.181,.88,2.045,2.481])k.box(edge,0,y,y>1?-.955:-.946,2.403,.016,.011)
  for(const z of [-.585,.348]){
    k.box(tube,0,2.047,z,1.565,.063,.077)
    lamp.box(0xf7ede1,0,2.012,z,1.53,.021,.05)
  }
  roof(k)
  urn(k,-.876)
  urn(k,-.413)
  for(let i=0;i<4;i++){
    const x=.517+i*.172,z=.639
    k.rod(i%2?0x8d3e23:0x603b26,[x,.931,z],[x,1.14,z],.068,.075,12)
    k.rod(black,[x,1.141,z],[x,1.169,z],.076,.076,12)
    k.rod(plate,[x,1.169,z],[x,1.17,z],.076,0,12)
    k.rod(0xecc9a0,[x,1.003,z],[x,1.081,z],.075,.075,12)
  }
}
