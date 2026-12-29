import {random} from '../../../src/engine/sampling.js'
import {P,inscription} from './materials.js'
import {bed} from './museum.js'

const {sin,cos,PI,max,ceil,abs,floor}=Math
const signs=[-1,1]
export const spacing=5.42,bench=-.62
const berms=[18,23,21,22,17,19,9,5,11,13]
const palettes=[P.dirt,P.loess,P.crust,P.chalk,P.cut]

// Sections of rammed earth and collapsed transverse logs. Adjacent
// samples share their edges. Erosion increases toward the crest.
function divider(g,z,from,to,w,seed){
  const rng=random(seed),rough=g.level>1
  const len=to-from,count=ceil(len/(rough?.186:.81))
  const base=bed-.055,top=-2.02
  const section=rough?[
    [-1.15,0,.46],[-1.07,.14,.64],[-1.036,.48,.76],[-1,.78,.89],
    [-.94,.94,.97],[-.82,.983,.99],[-.53,1.012,1],[-.23,1,1],[.14,1,.98],
    [.46,1.01,1],[.77,.98,.96],[.94,.95,.9],[1,.84,.85],[1.04,.57,.79],
    [1.09,.25,.64],[1.16,0,.49]
  ]:[[-1.13,0,.53],[-1,.85,.91],[-.8,1,1],[.8,1,1],[1,.82,.89],[1.12,0,.55]]
  const breaks=[]
  for(let j=0;j<len*.421;j++){
    const s=(rng()<.5?-1:1)*(.58+.43*rng())
    breaks.push({x:from+rng()*len,s,d:.134+.369*rng()})
  }
  let prev
  for(let i=0;i<=count;i++){
    const x=from+len*i/count
    const edge=sin(1.13*x+seed)*.052+.031*cos(x*.59+seed)
    const hump=.091*sin(x*1.7+z)+.104*sin(x*.48+z*.67)+.061*cos(x*2.4-z)
    // Transverse impressions continue over each rounded shoulder.
    // Where the edge has fallen in, expose a lower shelf of darker fill.
    const log=.107*sin(x*13.74+.61*sin(x*2.38)+seed)+.083*(rng()-.5)
    const split=.117*cos(x*5.94+seed)+.069*sin(x*2.26-z)
    const tilt=sin(x*1.22-z)*.08
    const current=[]
    for(const [v,t,shade] of section){
      let erosion=0
      if(t>.59)for(const crack of breaks){
        const k=max(0,1-1.213*abs(crack.x-x)-1.645*abs(crack.s-v))
        erosion+=k*crack.d
      }
      const crown=max(0,t-.72)*3.4
      const lip=max(0,1-(count-i)*.182)
      const shoulder=max(0,1-3.73*abs(abs(v)-.897))
      const channel=shoulder*crown*max(0,.073-split*1.524)
      const undercut=shoulder*(.719*erosion+.57*channel)
      const seam=.061*sin(v*17.14+.56*cos(x*2.91)+seed)
      const a=x+.042*sin(v*9+seed)+.083*(rng()-.5)+.074*t*v
        +lip*(.694-1.39*t-.131*abs(v)+.16*sin(seed+v*3.97))
      const edgeHeight=top-base+hump+tilt*v-.26*lip+seam
      const y=base+t*edgeHeight+crown*(log-erosion)+(rng()-.5)*.186*t-channel
      const b=z+edge+v*(w-undercut)+.116*(rng()-.5)+.11*t*sin(2.04*x+v)
        +t*(split+seam*.491)*abs(v)
      current.push({point:[a,y,b],shade:shade*(.891+.109*rng()-.46*channel-.31*erosion)})
    }
    if(prev){
      for(let j=1;j<section.length;j++){
        const a=prev[j-1],b=prev[j],d=current[j-1],c=current[j]
        const p=section[j][1]>.88?P.crust:P.loess
        g.quad(p,a.point,b.point,c.point,d.point,undefined,[a.shade,b.shade,c.shade,d.shade])
      }
    }
    if(i===count&&rough)brokenEnd(g,current,rng)
    else if(i===0||i===count){
      const cap=[x,base+1.31,z]
      for(let j=0;j<current.length;j++){
        const a=current[j],b=current[(j+1)%current.length]
        g.quad(P.cut,a.point,b.point,cap,cap,undefined,[a.shade,b.shade,.74,.74])
      }
    }
    prev=current
  }
}

// Join the ragged sides of the section, keeping every edge vertex shared.
// The loose fill bulges below the scarp and falls away at the crown.
function brokenEnd(g,section,rng){
  let previous
  const corner=4,across=section.length-1-2*corner
  const point=i=>section[i].point
  const rows=corner*4
  function side(j,left){
    const k=floor(j/4),t=j/4-k,d=left?1:-1
    const n=left?k:section.length-k-1,a=point(n),b=point(n+d)
    return a.map((v,i)=>v+(b[i]-v)*t)
  }
  const flutes=Array.from({length:across},()=>rng()-.5)
  for(let j=0;j<=rows;j++){
    const l=side(j,true),r=side(j,false)
    const row=[l]
    for(let i=1;i<across;i++){
      const t=i/across
      const x=l[0]+(r[0]-l[0])*t,y=l[1]+(r[1]-l[1])*t,z=l[2]+(r[2]-l[2])*t
      const fill=(1-j/rows)**1.785
      row.push(j===rows?point(corner+i):[
        x+.154*(rng()-.45)+fill*.64*sin(PI*t)+.227*flutes[i],
        y+(rng()-.66)*.109,z+.122*(rng()-.49)
      ])
    }
    row.push(r)
    if(previous)for(let i=0;i<across;i++){
      const shade=.512+j*.0229+.046*flutes[i]
      g.quad(P.cut,previous[i],row[i],row[i+1],previous[i+1],undefined,
        [shade-.09,shade,shade,shade-.09])
    }
    previous=row
  }
  for(let j=0;j<37;j++){
    const a=point(0),b=point(section.length-1)
    const t=rng(),z=a[2]+(b[2]-a[2])*t
    const h=rng()**1.8*1.52
    const x=a[0]+(b[0]-a[0])*t+.27*sin(PI*t)-.62*h+.58*(rng()-.5)
    fragment(g,x,bed+h-.273,z,.17+.41*rng(),.17+.217*rng(),.132+.29*rng(),rng,P.loess)
  }
}

// Broken blocks, ridge fragments and irregular heaps left in place.
function fragment(g,x,y,z,r,h,d,rng,p){
  const n=g.level>1?6:4
  const cap=[x-.18*r,y+h,z+.19*d]
  const phase=rng()*PI
  let first,a
  for(let j=0;j<=n;j++){
    const t=phase+2*PI*j/n
    const dx=r*cos(t),dz=d*sin(t)
    const b=j===n?first:[[x+dx,y-.046,z+dz],[x+dx*.69,y+h*(.42+.59*rng()),z+dz*.66]]
    if(j){
      g.quad(p,a[0],b[0],b[1],a[1],undefined,[.42,.46,.8,.88])
      g.quad(p,a[1],b[1],cap,cap,undefined,[.93,.87,.98,.98])
    }else first=b
    a=b
  }
}

function remains(g){
  const rng=random(48100)
  for(let i=0;i<berms.length;i++){
    const z=(i-4.5)*spacing
    divider(g,z,berms[i],72.68+rng()*1.28,1.185+.067*rng(),3511+i)
  }
  for(let i=-5;i<=5;i++){
    const z=i*spacing
    const edge=max(berms[i+4]??0,berms[i+5]??0)
    const limit=30+rng()*11
    for(let k=0;k<4;k++){
      const low=k===0?edge-6:edge+(k-1)*(limit-edge)/4
      const high=edge+k*(limit-edge)/4
      const h=bed+(.65+.54*rng())*(1.53-k*.31)
      g.box((high+low)*.5,bed,z,high-low,h-bed,3.69,P.soil)
      for(let j=0;j<(g.level>1?21:4);j++){
        fragment(g,low+rng()*(high-low),h,z+(rng()-.5)*3.1,.16+.46*rng(),.11+.44*rng(),
          .19+.32*rng(),rng,palettes[j%palettes.length])
      }
    }
    if(g.level>1)for(let j=0;j<55;j++){
      const x=limit-3+rng()*(76-limit)
      const r=.031+.22*rng()
      fragment(g,x,bed,z+(rng()-.5)*3.08,r,.05+.158*rng(),r*1.15,rng,j%2?P.loess:P.dust)
    }
  }
}

function rim(g){
  const rng=random(23460)
  for(const side of signs){
    for(let i=0;i<2;i++){
      const x=79.791-i*.182
      const h=-1.43-.48*i
      for(let j=0;j<17;j++){
        const z=side*(6.44+j*1.42)
        fragment(g,x,bed,z,.313+.057*rng(),h-bed+.39*rng(),1.33+rng()*.33,rng,j%2?P.loess:P.dirt)
      }
    }
    for(let i=0;i<75;i++){
      const x=74.09+rng()*.74,z=side*(1.63+5.42*floor(i/15)+rng()*2.1)
      fragment(g,x,bed,z,.08+.39*rng(),.24+.51*rng(),.086+.215*rng(),rng,P.cut)
    }
  }
}

function squares(g){
  const rng=random(9)
  g.box(-18,bed,0,75,1.03,58.9,P.soil)
  for(const side of signs){
    g.box(-1,bed,side*29.27,175,4.59,.72,P.cut)
    g.box(-1,-.42,side*29.4,175,.41,.28,P.concrete)
    for(let i=0;i<11;i++){
      const z=(i-5)*spacing
      const end=side<0?berms[max(0,i-1)]:12
      const start=side<0?-14:-58
      const last=side<0?end:-14
      const h=side<0?-.96-.86*rng():-1.94-.41*rng()
      g.box((last+start)*.5,bed,z,last-start,h-bed,5.44,P.cut)
      if(i%3===2)g.box((last+start)*.5,h,z,last-start,.39,5.44,P.crust)
      for(let j=0;j<(g.level>1?13:4);j++)fragment(g,start+(last-start)*rng(),h,z+(rng()-.5)*4.8,
        .56+rng(),.17+.26*rng(),.44+rng(),rng,P.dirt)
    }
  }
  g.box(10,bed,-12,3.81,4.43,34,P.dirt)
  g.box(-17,bed,0,2.31,4.38,58,P.dirt)
  g.box(-43,bed,0,2.54,4.18,58,P.dirt)
  g.box(-14,bed,-3.14,88,4.45,3.89,P.dirt)
  g.box(-22,bed,10.95,93,4.09,1.26,P.dirt)
  if(g.level>1){
    for(let i=0;i<19;i++){
      const x=-57+i*4.39
      for(const side of signs)g.box(x,-.55,-3.14+side*1.85,.04,.86,.041,P.steel)
      if(i<18)g.box(x+2.195,.22,-1.29,4.39,.032,.024,P.steel)
    }
  }
}

function restoration(g){
  g.box(-72.9,bed,0,30.27,bench-bed,58.9,P.dust)
  g.box(-55.84,bed,0,4.74,bench-bed-.038,58.9,P.loess)
  if(g.level<2)return
  for(const side of signs){
    for(let i=0;i<4;i++){
      const z=side*(19.22+2.54*i)
      g.box(-58.15,bench,z,2.76,2.29,2.5,P.plaster)
      g.box(-58.15,bench+2.29,z,2.84,.15,2.59,P.steel)
      g.box(-59.56,bench+.41,z,.035,1.63,1.98,P.glazing)
    }
    for(let j=0;j<10;j++){
      const x=-84.32+2.71*j
      g.box(x,bench,side*23.8,.04,.96,.04,P.steel)
      if(j<9)g.box(x+1.355,bench+.924,side*23.8,2.71,.053,.025,P.barrier)
    }
  }
  for(let j=0;j<18;j++){
    const z=(j-8.5)*2.8
    g.box(-84.31,bench,z,.04,.96,.04,P.steel)
    g.rod([-84.31,bench,z],[-84.31,bench+.043,z],.18,P.rubber,7)
    if(j<17)g.box(-84.31,bench+.91,z+1.4,.024,.053,2.8,P.barrier)
  }
  for(let j=0;j<5;j++){
    const z=j*9-16.4
    g.box(-82.61,bench,z,1,.54,1.6,P.plaster)
    g.box(-82.61,bench+.53,z,1.02,.068,1.62,P.slate)
    for(let i=0;i<4;i++)g.box(-82.61+.16*sin(i),bench+.6,z+(i-2)*.31,.19,.18+.14*cos(i*5),.237,P.dirt)
  }
  const west=g.batch.facade(g.frame.site,1)
  for(const z of [-18,18]){
    west.box(z,bench,84.34,1.73,1.17,.11,P.label)
    west.wall(z-.76,bench+.7,z+.76,bench+1.02,84.412,inscription('restoration',P.ink))
    west.wall(z-.62,bench+.22,z+.62,bench+.51,84.412,inscription('noEntry',P.velvet))
  }
}

export function dig(batch,site){
  const g=batch.facade(site)
  g.floor(-88,-29.5,83,29.5,bed,P.brick)
  if(g.level<1)return
  squares(g)
  remains(g)
  rim(g)
  restoration(g)
}
