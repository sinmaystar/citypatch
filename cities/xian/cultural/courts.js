import {face,position} from '../heritage/layout.js'
import {random,spotSeed} from '../../../src/engine/sampling.js'

const {PI,cos,sin,floor,round,hypot,atan2,min,max}=Math
const sides=[-1,1]
const axis=472.7

export function museumLot({left:l,right:r,top:t,bottom:b}){
  const beilin=l>=436&&r<510&&t>=500&&b<806||
    l>=510&&r<566&&t>=545&&b<=616.25||l===393&&t===551.375
  const academy=l>=152&&r<=193.25&&t>=606&&b<=707.25
  const temple=l>=-337.25&&r<=-291&&t>=720.375&&b<=759
  return beilin||academy||temple
}

function wall(q,x,z,u,v,h=2.56,tint='brick'){
  const s=q.site('wall',(x+u)/2,(z+v)/2,hypot(u-x,v-z)/2,.206,atan2(v-z,u-x))
  Object.assign(s,{h,tint})
  q.solid(s,0,0,s.w,s.d,h)
  return s
}

function hall(q,x,z,w,d,sign,style='gallery',angle=0,h=4.4){
  const open=style==='cloister',gate=style==='gate'
  const s=q.site('hall',x,z,w,d,angle,open?.27:.39)
  const gap=gate?1.87:style==='modern'?3.5:1.46
  const n=2*floor(w/(style==='modern'?6:3.6))+1
  const row=Array.from({length:n+1},(_,i)=>(w-.26)*(i*2/n-1))
    .filter(u=>open||Math.abs(u)>gap+.09)
  const through=gate||style==='gallery'||style==='modern'
  const col=d-.22,front=d-(gate?.6:.96)
  const steps=through?sides:[1]
  Object.assign(s,{h,style,sign,row,col,front,through,gap,steps})
  q.level(s,0,0,w,d)
  q.ceiling(s,w+.39,d+.56,h+(style==='modern'?2.63:min(3.8,.51*d+.67)),style==='faculty'||style==='templeWing'?3.04:h-.62)
  for(const a of sides){
    for(const u of row)q.solid(s,u,col*a,.16,.16,h)
    if(open)continue
    q.solid(s,(w-.11)*a,0,.11,front,h)
    const span=a===1||through?gap:0
    for(const b of sides)q.solid(s,b*(w+span)/2,front*a,(w-span)/2,.102,h)
  }
  if(!open)for(const a of steps)q.level(s,0,a*(d+.24),gap+.56,.24,-.129,true)
  return s
}

function marker(q,parent,kind,u,v,w,d,h,turn=0){
  const [x,z]=position(face(parent,0),u,v)
  const s=q.site(kind,x,z,w,d,parent.angle+turn)
  s.y=parent.y
  s.h=h
  q.solid(s,0,0,w,d,h)
  return s
}

function tablets(q,s,n,offset=0){
  const rand=random(spotSeed(s.x,s.z))
  const span=s.w-1.43
  const count=max(1,floor((span-1.56)/1.42)+1)
  for(let j=0;j<n;j++){
    const z=(j-(n-1)/2)*2.45
    for(const a of sides)for(let i=0;i<count;i++){
      const x=a*(2.01+(span-2.01)*i/max(1,count-1))
      const height=s.sign==='first'?2.38:1.76+rand()*max(.4,min(1.43,s.h-2.8))
      const t=marker(q,s,'tablet',x,z,.52+rand()*.106,.32,height)
      t.verse=s.sign==='first'?(i+j*2)%5:(offset+i+j*2)%12
      t.cap=s.sign==='first'?0:floor(rand()*3)
    }
  }
}

function grove(q,x,z,h,kind='pine',r=1.67){
  q.tree(x,z,h,kind,.27)
  const pit=q.site('bed',x,z,r,r)
  q.solid(pit,0,0,r,r,.42)
  for(let i=0;i<6;i++){
    const a=i*PI/3
    q.tree(x+cos(a)*r*.7,z+sin(a)*r*.7,.83+.16*cos(i*5),'shrub',.32)
  }
}

function forecourt(q,x){
  const arch=q.site('arch',x,696.61,5.92,.569)
  arch.gate='academy'
  arch.posts=[-5.411,-2.491,2.491,5.411]
  for(const u of arch.posts)q.solid(arch,u,0,.314,.424,Math.abs(u)<4?8.463:7.143)
  q.solid(arch,0,0,2.491,.315,6.519,4.674)
  q.paving(x,705.56,2.187,7.943,0,'stone',.157)
  q.site('manhole',x-.896,712.54,.406,.406,0,.163)
  for(const a of sides){
    q.solid(arch,a*3.951,0,1.46,.297,5.162,4.037)
    q.solid(arch,a*1.947,-.651,.339,.271,1.276)
    q.paving(x+a*4.857,705.035,2.67,7.298,0,'verge',.223).inward=-a
    const side=hall(q,x+a*10.27,699.914,7.142,3.164,null,'faculty',a*PI/2,7.16)
    const corner=hall(q,x+a*10.77,710.248,3.23,3.114,null,'faculty',0,7.26)
    corner.returnFace=a<0?3:1
    for(let j=0;j<3;j++){
      const screen=marker(q,side,'tablet',(j-1)*4.74,-1.66,.81,.259,2.37)
      screen.verse=5+j
    }
    const lion=q.site('lion',x+a*5.372,708.624,.628,.711,0,.223)
    q.solid(lion,0,0,.628,.711,2.639)
    for(const z of [698.876,703.743]){
      grove(q,x+a*5.19,z,3.19,'scholar',.86)
    }
    for(let i=0;i<6;i++)q.tree(x+(4.349+.113*sin(3*i))*a,699.56+i*1.136,.93,'shrub',.235)
    for(const [u,z,lift] of [[1.92,711.616,.157],[3.68,710.824,.223],[4.691,709.713,.223]]){
      const bollard=q.site('bollard',x+u*a,z,.063,.063,0,lift)
      q.solid(bollard,0,0,.092,.092,.724)
    }
    const pot=q.site('pot',x+4.796*a,710.675,.284,.284,0,.223)
    q.solid(pot,0,0,pot.w,pot.d,.437)
    q.tree(pot.x,pot.z,a<0?1.91:.622,a<0?'scholar':'shrub',.508)
  }
  const founder=q.site('founder',x+4.817,705.939,.462,.629,-.203,.223)
  q.solid(founder,0,0,.47,.656,2.891)
  const board=q.site('marker',x-4.721,705.954,1.266,.274,.062,.223)
  q.solid(board,0,0,1.291,.271,2.762)
  const sign=q.site('noParking',x-4.259,713.479,.217,.178,-.149,.193)
  q.solid(sign,0,0,sign.w,sign.d,.713)
}

function academy(q){
  const x=172.79
  q.paving(x,659.6,13.38,53.92,0,'brick')
  forecourt(q,x)
  hall(q,x,690.22,6.01,2.47,'learning','gate',0,4)
  const lecture=hall(q,x,656.26,10.24,5.45,'lecture','study',0,4.89)
  marker(q,lecture,'desk',0,-2.37,1.48,.42,.89)
  for(const a of sides){
    for(const k of [0,1,2])for(const v of [-.35,1.83]){
      const desk=marker(q,lecture,'desk',a*(2.38+k*2.65),v,1.02,.43,.79)
      desk.lesson=k+(a>0?3:0)+(v>0?6:0)
      desk.stool={x:.172*sin(desk.lesson*3.66),z:.721}
      q.solid(desk,desk.stool.x,desk.stool.z,.507,.152,.471)
    }
    hall(q,x+a*11.6,675.09,10.35,2.5,null,'cloister',a*PI/2,3.87)
    hall(q,x+a*11.62,633.18,14.5,2.31,null,'cloister',a*PI/2,3.81)
    wall(q,x+14.08*a,713.25,x+14.08*a,609.4)
    wall(q,x+5.94*a,690.13,x+14.08*a,690.13)
    for(const [z,h] of [[684.47,11.7],[668.36,9.8],[621.15,12.8],[637.37,8.7]]){
      grove(q,x+a*5.4,z,h,z<650?'pine':'scholar',1.32)
    }
    for(let i=0;i<4;i++){
      const t=q.site('tablet',x+13.32*a,667.98+i*4.23,.57,.39,a*PI/2,.27)
      t.h=2.1
      q.solid(t,0,0,.57,.39,2.1)
      t.verse=i===0?13:4+i
    }
  }
  hall(q,x,611.8,11.69,5.11,'study','study',0,4.46)
  const hill=q.site('rock',x,639.13,3.05,2.64)
  q.solid(hill,0,0,hill.w,hill.d,2.33)
  q.path([171.87,716],[171.87,665.5],'college',8.43,8,19)
  q.path([180.31,646],[180.31,621.95],'college',11,8,19)
}

function xiangzi(q){
  const x=-314.73
  q.paving(-314.261,735.34,20.036,12.74,0,'brick')
  q.paving(-323.1,751.31,10.71,3.23,0,'brick')
  q.paving(-309.83,749.69,2.56,1.61,0,'brick')
  // The street swings away from the south wing. The walk ends 5.17 m
  // from the surveyed centreline, outside the 9.80 m road and 27 cm kerb.
  q.paving(-314.656,752.621,22.756,3.824,-.385055,'brick',.119)
  const gate=hall(q,x,750.963,4.35,2.27,'xiangzi','gate',-.067,3.64)
  gate.tao=true
  const shrine=hall(q,x,731.2,6.26,3.33,'immortal','sanctuary',-.055,4.33)
  marker(q,shrine,'altar',0,-1.11,2.94,.89,2.79)
  for(const s of [gate,shrine])for(const a of sides)for(const b of s.steps){
    q.solid(s,a*(s.gap+.18),b*(s.front-.67),.097,.536,2.806)
  }
  const burner=q.site('censer',x,741.5,.72,.72)
  q.solid(burner,0,0,.72,.72,1.62)
  // The enclosure steps in behind the street buildings. Keep the surveyed
  // oblique walls and the passage between the central hall and the burner.
  const boundary=[
    [-319,753],[-320.41,753.48],[-334.25,758.75],[-335.375,747.125],
    [-336.5,730.875],[-337.25,720.625],[-331.75,720.375],[-323.5,724.375],
    [-311.125,726.625],[-302.625,726.25],[-293.75,727.75],[-292.125,730.875],
    [-291.375,740.75],[-294.2,744.003],[-302,747.25],[-305.5,749.25],
    [-309.625,750.125],[-310.4,751.5]
  ]
  for(let j=1;j<boundary.length;j++){
    if(j===2)continue
    const s=wall(q,...boundary[j-1],...boundary[j],j===1||j>=13?3.05:2.75,'ochre')
    if(j>13){
      s.pier=true
      q.solid(s,-s.w,0,.25,.25,s.h)
    }
  }
  // The south wing and well shelter face a small court. Their rectangular
  // eaves approximate the stepped edges of ways 1290155774 and 1290155885.
  const south=hall(q,-327.395,753.948,7.218,2.863,null,'templeWing',PI-.18,6.721)
  const porch=hall(q,-306.084,745.958,3.664,2.916,null,'cloister',-.181,5.294)
  porch.temple=true
  q.solid(porch,0,0,porch.w-.191,porch.d-.394,porch.h-.56,porch.h-1.698)
  const well=q.site('well',-308.38,745.91,.68,.68,0,.27)
  q.solid(well,0,0,.68,.68,.899)
  q.solid(well,0,-.53,.138,.138,1.241,.872)
  const west=hall(q,-331.35,738.69,8.136,4.528,null,'cloister',-PI/2-.064,5.168)
  const inner=hall(q,-320.537,740.605,5.121,2.357,null,'cloister',-PI/2-.083,4.814)
  const east=hall(q,-294.371,735.985,4.887,2.517,null,'cloister',PI/2-.084,5.741)
  for(const wing of [west,inner,east]){
    wing.temple=true
    q.solid(wing,0,0,wing.w-.191,wing.d-.394,wing.h-.56,wing.h-1.698)
    const n=wing===west?2:1
    for(let j=-n;j<=n;j++){
      const stone=marker(q,wing,'tablet',j*2.431,.04,.63,.39,2.07+.18*cos(j*3.2))
      stone.verse=j%2===0?14:10
      stone.cap=1
    }
  }
  for(const a of sides){
    const t=marker(q,south,'tablet',a*4.91,-.862,.619,.298,2.19)
    t.verse=a<0?10:14
    t.cap=1
  }
  for(const [u,v,w,d,angle,h] of [
    [-331.724,725.535,4.679,4.434,-.047,6.196],
    [-324.951,726.884,1.623,2.164,-.036,4.754],
    [-305.72,728.498,2.571,1.967,-.049,3.17],
    [-298.26,728.446,4.151,1.278,.057,3.264]
  ]){
    const s=q.site('templeHouse',u,v,w,d,angle)
    s.h=h
    q.solid(s,0,0,w,d,h)
    q.ceiling(s,w+.34,d+.41,h+min(2.67,.51*d+.47),h-.31)
  }
  grove(q,-324.627,740.73,11.23,'cypress',1.011)
  grove(q,-307.2,738.53,10.74,'cypress',1.05)
  grove(q,-320.58,748.3,7.24,'pine',.91)
  q.path([-317.1,747.64],[-317.1,735.64],'temple',5)
}

function octagon(q,x,z,kind,verse){
  const large=kind==='filial'
  const r=large?3.59:4.38
  const s=q.site('pavilion',x,z,r,r,0,.295)
  const n=large?4:8
  const posts=[]
  for(let i=0;i<n;i++){
    const a=(i+.5)*2*PI/n,radius=large?r*1.17:r*.821
    const u=cos(a)*radius,v=sin(a)*radius
    posts.push([u,v])
    q.solid(s,u,v,.18,.18,4.24)
  }
  if(large)for(const a of sides){
    for(const b of sides){
      posts.push([a*1.653,b*2.967])
      q.solid(s,a*1.653,b*2.967,.18,.18,4.24)
      q.solid(s,a*2.344,b*2.987,.716,.069,.758)
    }
    q.solid(s,a*2.985,0,.069,2.982,.758)
  }
  s.posts=posts
  s.filial=large
  q.level(s,0,0,r-.2,r-.2)
  q.ceiling(s,r,r,large?11.31:8.3,large?5.23:4.27)
  const t=marker(q,s,kind,0,0,large?1.79:.78,large?1.82:1.47,large?5.72:4.55)
  t.verse=verse
}

function panPool(q){
  const s=q.site('pool',axis,773.97,15.65,15.24)
  const points=[]
  for(let i=0;i<=24;i++){
    const a=PI*i/24
    points.push([s.w*cos(a),s.d*sin(a)])
  }
  s.rim=points
  for(const side of sides){
    const a=side>0?points.slice(0,12):points.slice(13)
    for(let i=0;i<a.length-1;i++){
      const [x,z]=a[i],[u,v]=a[i+1]
      const block={x:axis+(x+u)/2,y:s.y,z:s.z+(z+v)/2,angle:atan2(v-z,u-x)}
      q.solid(block,0,0,hypot(u-x,v-z)/2+.03,.16,1.08)
    }
    q.solid(s,side*(s.w+2)/2,0,(s.w-2)/2,.15,1.07)
    q.solid(s,side*2.016,s.d/2,.097,s.d/2,1.12)
  }
  q.level(s,0,s.d/2,2,s.d/2+.28,.158,true)
}

function display(q,hall,u,v,w){
  const dark=marker(q,hall,'backdrop',u,v,w,.288,5.61)
  dark.spacing=hall.sign==='sculpture'?5.94:6.88
}

// In the collection yard the passage from the gallery door stays clear
// between the northern group of carved posts and the southern portico.
function stoneCourt(q){
  const gallery=hall(q,397.9375,580.3125,28.9375,4.9375,'stone','gallery',-PI/2,5.17)
  hall(q,415,556.3125,12.125,4.9375,null,'cloister',0,4.03)
  hall(q,414.75,604.5625,11.875,4.6875,null,'cloister',0,4.03)
  gallery.rail=gallery.row.filter(u=>u>4&&u<24)
  for(let i=1;i<gallery.rail.length;i++){
    const a=gallery.rail[i-1],b=gallery.rail[i]
    q.solid(gallery,(a+b)/2,gallery.col,(b-a)/2,.064,.674)
  }
  const rand=random(1264363968)
  for(let i=0;i<4;i++)for(let j=0;j<9;j++){
    const x=405.03+1.629*i+.094*(rand()-.5)
    const z=563.71+1.573*j+.094*(rand()-.5)
    const t=q.site('hitchingPost',x,z,.171,.177,-PI/2+.15*(rand()-.5))
    t.h=1.673+rand()*.442
    t.variant=(3*i+j*7)%5
    q.solid(t,0,0,.145,.146,t.h)
  }
  return gallery
}

function beilin(q){
  q.paving(axis,702.15,31,102.47)
  q.paving(472.6,547.57,39.26,52.1,0,'brick')
  q.paving(413.07,580.54,20.27,30.34)
  q.paving(538.92,580.54,27.06,35)
  q.paving(514.25,701.5,10.44,103.16,0,'brick',.118)
  for(const a of sides){
    const left=a<0
    const z=734.44
    const offset=a*21.4
    const portico=hall(q,axis+offset,z,27.85,5.38,left?'exhibit':'store','cloister',a*PI/2,4.11)
    const wing=hall(q,axis+a*28.13,651.38,34.8,2.93,left?'west':'east','cloister',a*PI/2,3.79)
    for(const s of [portico,wing]){
      wall(q,s.x+a*(s.d-.24),s.z-s.w,s.x+a*(s.d-.24),s.z+s.w,3.95)
      for(let u=-s.w+2;u<s.w-1;u+=3.88){
        const t=marker(q,s,'tablet',u,-s.d+1.13,.67,.35,2.28)
        t.verse=round(u+40)%12
        t.cap=1
      }
    }
    for(const [i,z] of [681.87,661.12,635.59].entries())octagon(q,axis+11.81*a,z,'turtle',6+i+(left?0:3))
    const edge=axis+a*30.48
    const gallery=wall(q,edge,685.26,edge,704.55,3.2)
    gallery.rowOfStones=left?'standing':'horizontal'
    q.tree(edge-a*.643,687.91,9.96,'scholar')
    q.tree(edge-a*.673,695.05,8.34,'pine')
    const shed=hall(q,axis+a*25.91,691.49,3.16,3.18,null,'cloister',0,4.03)
    marker(q,shed,left?'horse':'bell',0,0,1.32,.88,left?2.04:3.43)
    hall(q,axis+16.68*a,700.45,8.32,2.74,null,'study',0,3.89)
    wall(q,axis+6*a,700.16,axis+9*a,700.16,3.19,'red')
    for(const z of [722,734.03,753.15])grove(q,axis+9.46*a,z,z===734.03?12.62:10.54,'pine',2.26)
    for(const z of [627.22,648.58,671.71,690.47])grove(q,axis+17.68*a,z,10.82,'scholar',1.99)
    for(const z of [615.41,602.92])grove(q,axis+10.98*a,z,11.17,'pine')
    grove(q,axis+10.981*a,588.09,11.81,left?'pine':'scholar')
    grove(q,axis+15.05*a,587.17,10.67,left?'pine':'ginkgo')
    for(const z of [611.47,625.97,649.24,671.44])q.tree(axis+7.71*a,z,9.18,'scholar')
    for(let i=0;i<9;i++)q.tree(axis+(7.96+i*1.337)*a,585.31,1.3+.183*cos(i*3.1),'shrub')
    for(let i=0;i<8;i++)q.tree(axis+(7.31+i*1.127)*a,589.97,.941+.113*cos(i*2.4),'shrub')
    wall(q,axis+a*24.7,802.54,axis+a*13.95,802.54,2.94,'red')
    if(left){
      const gate=q.site('museumGate',442.25,792.8125,7.5625,1.625,PI/2)
      q.solid(gate,0,0,gate.w,gate.d,7.53)
      q.solid(gate,0,0,gate.w-1.77,1.27,9.51,7.53)
      wall(q,440.84,802.54,440.84,800.375,3.54)
      wall(q,440.84,785.25,440.84,769.8,3.54)
      wall(q,440.84,802.54,448,802.54,3.09)
    }else wall(q,axis+a*30.71,802.54,axis+a*30.71,769.8,2.72,'red')
    wall(q,axis+a*30.71,760.32,axis+a*30.71,708.4,2.72,'red')
    hall(q,axis+a*11.03,802.49,3.2,1.34,left?'westDoor':'eastDoor','gate',0,3.91)
    q.path([axis+a*5.7,755],[axis+a*5.7,707])
    q.path([axis+a*4.36,696],[axis+a*4.36,588],'temple',6.36)
    q.path([axis+a*21.47,685],[axis+a*21.47,612],'temple',7.6)
  }
  octagon(q,484.1,714.74,'turtle',8)
  for(const side of sides){
    const s=q.site('huabiao',axis+side*4.66,742.33,.62,.62)
    q.solid(s,0,0,s.w,s.d,6.42)
  }
  const star=q.site('arch',axis,763.93,13.18,.88)
  star.gate='star'
  star.portals=[[0,1.936,3.31],[-11.32,1.587,2.86],[11.32,1.587,2.86]]
  for(const [x,w,h] of star.portals){
    for(const a of sides)q.solid(star,x+w*a,0,.399,1.088,h+.973)
    q.solid(star,x,0,w,.419,h+1.144,h)
  }
  for(const a of sides)q.solid(star,a*5.78,0,3.91,.237,3.54)
  wall(q,464.81,802.5,480.71,802.5,4.59,'screen')
  const arch=q.site('arch',axis,792.65,7.67,1.24)
  Object.assign(arch,{posts:[-6.81,-3.24,3.24,6.81],gate:'harmony',clearance:3.58})
  for(const u of arch.posts)q.solid(arch,u,0,.37,.68,4.82)
  q.solid(arch,0,0,7.15,.83,6.92,3.58)
  panPool(q)
  hall(q,axis,701.21,6.54,3.41,'great','gate',0,4.63)
  octagon(q,472.6,586.84,'filial',0)
  tablets(q,hall(q,axis,568.99,26.37,4.93,'first','gallery',0,4.81),2)
  for(const a of sides){
    const wing=hall(q,axis+23.61*a,584.6,10.43,2.74,null,'cloister',a*PI/2,3.74)
    for(let i=-5;i<=5;i++){
      const t=marker(q,wing,'tablet',i*1.91,-1.31,.62,.34,2.38)
      t.verse=(i+5)%5
    }
    for(const z of [545,519])grove(q,axis+(z===519?4.66:11.12)*a,z,9.52,'pine',1.41)
  }
  for(const [i,[x,z,w,d,sign]] of [
    [axis,553.1,8.21,3.36,'second'],[axis,530.4,10.08,5.63,'third'],[axis,505.84,8.3,4.48,'fourth'],
    [447.69,506.66,8.79,4.81,'fifth'],[447.69,534.44,8.72,4.86,'sixth'],[447.69,553.08,8.74,3.49,'seventh']
  ].entries())tablets(q,hall(q,x,z,w,d,sign),d>4.7?2:1,i+5)
  for(const x of [439.01,456.27,463.84,480.81,492,506.74]){
    const d=x<460?7.84:x>490?4.46:5.4
    hall(q,x,x<460?520.43:x>490?519.8:518.31,d,1.48,null,'cloister',PI/2,3.41)
  }
  for(const z of [509.6,530.3])hall(q,499.4,z,8.73,4.78,z<520?'library':null,'study',0,3.94)
  const west=stoneCourt(q)
  const east=hall(q,541.29,581.41,28.51,17.78,'sculpture','modern',PI/2,7.23)
  for(const side of sides)for(let i=0;i<4;i++){
    marker(q,west,'horse',side*(4.73+i*5.28),-2,1.41,.77,1.84,side>0?PI:0)
    const statue=marker(q,east,'buddha',side*(4.46+i*5.94),-5.94,1.33,1.13,3.89)
    statue.standing=i!==1
    statue.variant=(side>0?3:0)+i
  }
  for(const side of sides){
    display(q,east,side*13.37,-7.96,11.88)
    for(let i=0;i<3;i++){
      marker(q,east,'tablet',side*(6.31+i*6.13),6.94,1.22,.53,3.38).verse=i+6
    }
  }
  for(const x of [418.83,428.75,515])for(const z of [568.37,593.84])grove(q,x,z,9.6,'pine')
  q.path([411,580],[445.67,580])
  q.path([496,601],[523,601])
  q.path([471.99,564],[471.99,498])
  northCourt(q)
}

// A modern courtyard at the north extension POI. The older core survey has
// an empty lot between the fourth room and the Dongxianmen carriageway.
function northCourt(q){
  q.paving(472.5,445,75,50.45,0,'brick')
  const main=hall(q,472.61,443.57,32.17,13.53,'north','modern',PI,8.76)
  for(const a of sides){
    const wing=hall(q,472.61+50.9*a,444.28,34.12,12.6,null,'modern',a*PI/2,8.08)
    for(let i=-4;i<=4;i++)if(i){
      const work=marker(q,wing,i%2?'buddha':'tablet',i*6.88,-3.77,1.46,.92,3.85)
      work.verse=i+6
      work.standing=i<0
      work.variant=i+6
    }
    for(const side of sides)display(q,wing,side*17.2,-6.02,13.76)
    for(let j=0;j<3;j++){
      grove(q,axis+a*(11+9*j),418.52,11.49,'ginkgo',1.82)
      grove(q,axis+a*(11+9*j),478.91,9.88,'pine',1.85)
    }
  }
  for(let i=-4;i<=4;i++)if(i)marker(q,main,'tablet',i*6.7,-3.64,1.3,.62,4.67).verse=i+6
  q.path([471.6,401],[471.6,493])
}

export function courtyards(q){
  academy(q)
  xiangzi(q)
  beilin(q)
}
