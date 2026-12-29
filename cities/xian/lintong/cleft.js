import {random} from '../../../src/engine/sampling.js'
import {C} from './pigments.js'
import {sign} from './inscriptions.js'

const {cos,sin,PI}=Math

// Shared edge coordinates keep the deep joints between granite blocks
// closed when each flank breaks into smaller facets.
function facet(g,m,a,b,c,d,shade,n){
  const point=(u,v)=>{
    const q=i=>(1-v)*((1-u)*a[i]+u*b[i])+v*((1-u)*d[i]+u*c[i])
    const x=q(0),y=q(1),z=q(2)
    const chip=.094*sin(x*4.961+z*9.18)*cos(y*8.132-z)
    return [x+chip,y+.096*sin(x*5.3-y*4.32),z+.143*cos(x*3.83+y*5.41)+chip]
  }
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
    const l=i/n,r=(i+1)/n,u=j/n,v=(j+1)/n
    const bottom=shade-.131+.079*u,top=shade-.131+.079*v
    g.quad(m,point(l,u),point(r,u),point(r,v),point(l,v),undefined,[bottom,bottom,top,top])
  }
}

function boulder(g,x,z,w,d,h,n,rng,material){
  let first,last
  for(let i=0;i<=n;i++){
    const a=i*PI*2/n
    const u=w*sin(a),v=d*cos(a)
    const row=i===n?first:[
      [x+u*.94,-7.21,z+v],
      [x+u*(.83+.19*rng()),-.041+rng()*.947,z+v*.973],
      [x+u*(.91+.197*rng()),h*(.31+.22*rng()),z+v*(.86+.25*rng())],
      [x+u*(.77+.12*rng())+.31,h*(.64+.233*rng()),z+v*.87],
      [x+u*.65,h*(.84+.162*rng()),z+v*.624-.417],
      [x+.257,h,z-.381]
    ]
    if(!i)first=row
    else for(let j=1;j<row.length;j++){
      const shade=.63+.087*j
      const splits=h<3||g.level<=0?1:g.level===1?2:3
      facet(g,material,last[j-1],row[j-1],row[j],last[j],shade,splits)
    }
    last=row
  }
}

// The three inscriptions follow the dressed slope of a single rock.
const face=(x,y,d=0)=>[x,y,2.293+.023*x-.047*y+d]

function vertical(g,name,count,x,y,w){
  for(let i=0;i<count;i++){
    const t=y-i*w*1.083
    const l=x-w*.5,r=x+w*.5
    g.quad(sign(name,C.vermilion),face(l,t-w,.009),face(r,t-w,.009),face(r,t,.009),face(l,t,.009),
      [i/count,0,(i+1)/count,1])
  }
}

function inscriptionFace(g,rng){
  const xs=[-.61,-.19,.28,.57,.732,.94,1.12,1.73,2.66,2.87,3.19,3.476,4.344,4.63,4.96,5.46,6.24]
  const heights=[-.811,.471,1.14,1.92,2.38,2.67,3.37,4.248,4.652,5.034,5.669,6.541,7.32]
  let last
  for(let j=0;j<heights.length;j++){
    const y=heights[j],row=xs.map(x=>{
      const dressed=(x>=1.1&&x<2.69&&y>=.471&&y<4.66)||(x>3.45&&x<4.35&&y>2.36&&y<5.68)
      if(dressed)return [...face(x,y),.946]
      const joint=x===.57||x===2.87||x===4.63
      const recession=Math.max(0,y-5.15)
      const shoulder=Math.max(0,1.12-x,x-4.34)
      const a=x+(rng()-.5)*.241+.149*recession
      const b=y+(rng()-.5)*.276-recession*shoulder*.231
      const d=(rng()-.461)*.448-(joint?.173:0)-.657*recession-.71*shoulder
      return [...face(a,b,d),joint?.493:.672+rng()*.297]
    })
    if(last)for(let i=1;i<row.length;i++){
      const q=[last[i-1],last[i],row[i],row[i-1]]
      g.quad(C.granite,...q,undefined,q.map(p=>p[3]))
    }
    last=row
  }
  vertical(g,'rockMemorial',7,2.19,4.575,.496)
  vertical(g,'upright',4,1.404,3.27,.536)
  vertical(g,'spirit',4,3.918,5.491,.461)
  if(g.level<2)return
  vertical(g,'memorialYear',6,1.797,1.913,.119)
  vertical(g,'memorialApril',8,1.784,2.99,.096)
  for(const [x,y,z] of [[.734,1.27,2.114],[.49,3.45,1.771],[.877,4.654,1.954],[3.134,5.85,1.524]]){
    for(let i=0;i<37;i++){
      const u=x+.54*(rng()-.5),v=y+.74*(rng()-.5),w=z+.086*rng()
      const tip=[u+.158*(rng()-.5),v-.107,w+.081]
      g.quad(i%4?C.boxwood:C.topiary,[u,v,w],[u+.049,v-.031,w+.049],tip,[u-.047,v-.053,w+.054])
    }
  }
}

export function cleft(batch,p){
  const g=batch.facade(p),r=random(3721)
  const n=batch.level>=1?12:6
  boulder(g,-4.77,-1.63,4.2,3.37,7.29,n,r,C.greyGranite)
  boulder(g,4.7,-1.94,4.4,3.78,7.52,n,r,C.granite)
  boulder(g,1.91,-3.6,3.03,2.198,8.06,n,r,C.greyGranite)
  boulder(g,-2.11,.38,1.31,1.05,6.41,n,r,C.granite)
  boulder(g,2.79,.83,2.38,.942,4.95,n,r,C.granite)
  for(let j=0;j<9;j++){
    const x=-7.64+r()*14.19
    if(x<4.61&&x> -2.43)continue
    boulder(g,x,2.1+r(),1.46+r(),.61+r(),.99+r()*1.32,6,r,C.greyGranite)
  }
  if(batch.level>=1)inscriptionFace(g,r)
}
