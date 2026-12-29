import {C} from './pigments.js'
import {sign} from './inscriptions.js'
import {lathe} from './woodwork.js'

const {cos,sin,PI}=Math

// A slight turn toward the raised hand continues through the bun.
function pose([x,y,z,r]){
  const a=Math.max(0,Math.min(1,(y-2.61)/.26))*.297
  return [(x+.04)*cos(a)-(y-2.683)*sin(a)-.04,(y-2.683)*cos(a)+(x+.04)*sin(a)+2.683,z,r]
}

// A stylised robed court attendant in white marble. Carve the folds
// directly into the sections, including the turned-back hems and sash.
function form(g,profile,drape=0,material=C.marble){
  const n=g.level===2?24:g.level>0?14:7
  let previous
  for(const [y,x,z,w,d,fold=1] of profile){
    const row=[]
    for(let i=0;i<n;i++){
      const a=2*PI*i/n,t=a+y*.264
      const s=sin(t*11)-.351*cos(t*6)
      const r=drape*s*fold
      row.push(pose([x+sin(a)*(w+r),y,z+cos(a)*(d+r),.936+.051*s]))
    }
    if(previous)for(let i=0;i<n;i++){
      const j=(i+1)%n
      const a=previous[i],b=previous[j],c=row[j],d=row[i]
      g.quad(material,a,b,c,d,undefined,[a[3],b[3],c[3],d[3]])
    }
    previous=row
  }
}

function cord(g,points,r,p=C.marble){
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i]
    g.rod(pose(a),pose(b),a[3]??r,p,7,b[3]??r,false)
  }
}

function figure(g){
  form(g,[
    [.63,0,.016,.49,.367],[.66,0,.023,.469,.36],[.699,-.043,.017,.408,.338],
    [.772,-.049,.019,.354,.315],[.894,-.059,.023,.331,.275],
    [1.319,-.036,.016,.287,.256],[1.682,-.034,.014,.242,.239],
    [1.962,-.012,.003,.264,.215],[2.128,.042,.004,.276,.219],
    [2.31,.061,.002,.194,.182,.31],[2.436,.048,.018,.229,.192,.31],
    [2.578,.019,.027,.276,.197,.29],[2.656,.003,.014,.307,.157,.19],
    [2.736,-.017,.014,.18,.137,.09],[2.769,-.059,.012,.114,.093,.03]
  ],.032)
  for(const j of [-1,1]){
    const out=j>0
    form(g,[
      [.627,j*.359,-.062,.219,.24],[.679,j*.411,-.079,.174,.211],
      [.794,j*.357,-.084,.141,.158],[1.26,j*.351,-.071,.128,.177],
      [1.694,j*.397,.016,.143,.197],[1.937,j*.42,.05,.126,.148],
      [2.132,j*.379,.037,.142,.149],[2.433,j*.334,.02,.136,.169],
      [2.578,j*.266,.007,.149,.156],[2.675,j*.194,.001,.081,.076],
      [2.722,j*.137,.014,.049,.046]
    ],.013)
    const wrist=out?[.427,1.878,.194,.049]:[-.276,1.995,.274,.054]
    const palm=out?[.489,1.769,.223,.049]:[-.209,1.901,.322,.048]
    cord(g,[[j*.267,2.586,.012,.108],[j*.382,2.303,.076,.097],
      [j*.403,2.126,.149,.079],wrist,palm],.067)
    if(g.level>0)for(let i=0;i<4;i++){
      const [x,y,z]=palm
      const shift=(i-1.5)*.021
      cord(g,[[x+shift,y+.022,z,.013],[x+shift+.037,y-.054,z+.027,.014],
        [x+shift+.049,y-.099+.008*i,z+.024,.007]],.013)
    }
    cord(g,[[j*.082,2.768,.066],[j*.182,2.655,.153],[j*.148,2.58,.201],
      [-j*.051,2.383,.214],[-j*.144,2.305,.173]],.022)
    cord(g,[[.004,2.22,.242],[j*.143,2.097,.286],[j*.128,1.823,.254],
      [j*.218,1.374,.253],[j*.224,1.19,.281]],.028)
  }
  if(g.level>0){
    cord(g,[[-.254,1.931,.29,.067],[-.182,1.841,.27,.08],
      [-.181,1.211,.269,.045],[-.113,.736,.369,.047]],.068)
    cord(g,[[-.142,2.698,.119],[-.081,2.652,.168],[.013,2.631,.189],
      [.116,2.659,.149],[.158,2.692,.116]],.014)
  }
  g.rod(pose([-.037,2.671,.009]),pose([-.091,2.921,.069]),.111,C.marble,12,.093)
  form(g,[
    [2.788,-.057,.171,.046,.038],[2.826,-.069,.111,.106,.113],
    [2.906,-.089,.084,.143,.172],[3.004,-.099,.076,.149,.179],
    [3.071,-.098,.056,.139,.148],[3.133,-.108,.046,.093,.117],
    [3.164,-.108,.043,.037,.039]
  ])
  form(g,[
    [2.871,-.089,-.018,.124,.091],[2.969,-.107,-.043,.163,.139],
    [3.082,-.109,.01,.186,.188],[3.174,-.116,.028,.155,.144],
    [3.201,-.134,.019,.071,.105],[3.244,-.13,.016,.131,.111],
    [3.337,-.136,.011,.097,.112],[3.401,-.149,.019,.002,.002]
  ],.008,C.white)
  if(g.level<1)return
  for(const j of [-1,1]){
    const v=j*.037
    cord(g,[[-.093+v*.6,2.973-v,.25],[-.09+v*1.36,2.964-v*.51,.245],
      [-.091+v*2.34,2.974-v*.26,.224]],.008,C.rail)
    cord(g,[[-.099+v*.6,3.006-v*.32,.25],[-.096+v*1.36,3.019-v*.34,.242],
      [-.097+v*2.59,3.011-v*.24,.208]],.011)
  }
  g.rod(pose([-.094,2.994,.236]),pose([-.076,2.929,.271]),.014,C.marble,7,.024)
  cord(g,[[-.112,2.868,.231],[-.077,2.864,.243],[-.034,2.872,.235]],.007,C.rail)
  if(g.level===2)for(let i=-4;i<=4;i++){
    const x=i*.026-.13,z=.113-.0023*i*i
    g.rod(pose([x,3.224,z]),pose([x,3.256,z]),.019,C.marble,5,.016)
  }
}

export function statue(batch,p){
  const g=batch.facade(p)
  g.box(0,0,0,2.347,.162,1.925,C.greyGranite)
  g.box(0,.16,0,2.398,.074,1.98,C.granite)
  g.box(0,.227,0,1.913,.173,1.387,C.greyGranite)
  g.box(0,.394,0,1.24,.116,1.02,C.rail)
  g.box(0,.506,0,1.19,.132,.953,C.marble)
  const f=batch.facade(p,2)
  figure(f)
  if(batch.level<1)return
  const point=(x,y,z=0)=>[x,.236+y,.97-y*.444+z]
  f.quad(C.walnut,point(-.986,0),point(-.493,0),point(-.493,.332),point(-.986,.332))
  for(const [i,label] of ['walk','photo','visit'].entries()){
    const y=.218-.092*i
    f.quad(sign(label,C.white),point(-.944,y,.007),point(-.533,y,.007),
      point(-.533,y+.085,.007),point(-.944,y+.085,.007))
  }
  for(let i=0;i<4;i++){
    const f=batch.facade(p,i)
    const x=f.frame.w*.5,z=f.frame.d*.5
    for(let j=-1;j<1;j++){
      lathe(f,x*j,0,z,[[0,.144],[.034,.137],[.064,.028],[.688,.019],[.697,.042],
        [.711,.022],[.736,.023],[.754,.039],[.781,.041],[.807,.029],[.819,.003]],C.brass,9)
      let last=[x*j,.713,z]
      for(let k=1;k<=10;k++){
        const b=[x*(j+k/10),.706-.337*sin(k*PI/10),z]
        f.rod(last,b,.023,C.rope,5,.023,false)
        last=b
      }
    }
  }
}
