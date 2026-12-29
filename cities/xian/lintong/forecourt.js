import {P,inscription} from './materials.js'
import {balcony,lawn} from './museum.js'
import {position} from '../heritage/layout.js'

const sides=[-1,1]
const {ceil}=Math

// The museum courts bridge a sloping agricultural terrace. Sample the
// same finished level as a pedestrian at each end of every stone course.
function pavement(g,l,b,r,f,material,step){
  const {site}=g.frame
  const point=(x,z)=>[x,site.height(...position(g.frame,x,z))-site.y,z]
  const nx=ceil((r-l)/step),nz=ceil((f-b)/step)
  for(let i=0;i<nx;i++){
    const x=l+(r-l)*i/nx,t=l+(r-l)*(i+1)/nx
    for(let j=0;j<nz;j++){
      const v=b+(f-b)*j/nz,w=b+(f-b)*(j+1)/nz
      g.quad(material,point(x,w),point(t,w),point(t,v),point(x,v))
    }
  }
}

export function promenade(batch,site){
  const g=batch.facade(site)
  const n=g.level>0?2.2:5.49
  pavement(g,-106.5,-48.5,-97.25,48.5,P.patio,n)
  pavement(g,97.25,-48.5,106.5,48.5,P.patio,n)
  pavement(g,-97.25,-48.5,97.25,-34.9,P.patio,n)
  pavement(g,-97.25,34.9,97.25,48.5,P.patio,n)
}

export function steps(batch,site){
  const {n,w,d,rise,run}=site,g=batch.facade(site)
  const outside=n>16
  for(let i=0;i<n;i++){
    const z=(i+.5)*run-d*.5
    g.box(0,-7,z,w,7-rise*i,run,outside?P.patio:P.tiles)
    if(g.level>=1){
      g.box(0,-rise*i-.035,z+run*.5,w,.035,.089,P.granite)
      g.box(0,-rise*i+.002,z+run*.5-.096,w,.003,.032,P.slate)
    }
  }
  if(!outside)return
  const point=(x,i,y)=>[x,y-rise*i,(i+.05)*run-d*.5]
  for(const side of sides){
    const x=side*13.4
    for(let i=0;i<=n;i+=4){
      const z=(i+.05)*run-d*.5,y=-i*rise
      g.box(x,-6,z,.45,7.04+y,.45,P.exterior)
      g.box(x,y+.923,z,.573,.14,.57,P.exterior)
      g.rod([x,y+1.063,z],[x,y+1.269,z],.283,P.exterior,8,.153)
      g.rod([x,y+1.269,z],[x,y+1.341,z],.153,P.exterior,8,.036)
      if(i<n){
        for(const h of [.17,.84])g.rod(point(x,i,h),point(x,i+4,h),.104,P.exterior,8)
        if(g.level>0)for(let j=1;j<4;j++)g.rod(point(x,i+j,.13),point(x,i+j,.83),.059,P.exterior,6)
      }
    }
  }
}

function lawnFence(g,side){
  const {site}=g.frame
  const {half,start,rail,x}=lawn
  const at=z=>site.height(...position(g.frame,z,x-158))-site.y
  const n=3,w=(half-start)/n
  for(let j=0;j<n;j++){
    const l=side*(start+j*w),r=l+side*w,a=at(l),b=at(r)
    for(const level of [.092,rail-.109])g.beam(l,a+level,r,b+level,x-158,.094,.094,P.fence)
    g.box(l,a,x-158,.101,rail+.065,.11,P.navy)
    g.box(l,a+rail+.01,x-158,.112,.121,.121,P.fence)
    for(let i=1;i<6;i++){
      const t=i/6
      g.box(l+(r-l)*t,a+(b-a)*t+.148,x-158,.061,rail-.218,.056,P.fence)
    }
  }
}

export function forecourt(batch,site){
  const g=batch.facade(site)
  const n=g.level>0?2.14:6.25
  pavement(g,-22,-31.5,-8,31.5,P.patio,n)
  pavement(g,-8,-31.5,22,-11,P.patio,n)
  pavement(g,-8,11,22,31.5,P.patio,n)
  pavement(g,-8,-11,22,11,P.turf,n)
  const face=batch.facade(site,-1)
  const y=site.plinth-site.y
  for(const j of sides){
    const z=-9+.6*j
    face.quad(P.marker,[-6.305,y,z],[6.305,y,z],[6.082,y+1.89,z],[-6.082,y+1.89,z])
    face.quad(P.marker,[6.305*j,y,-9.6],[6.305*j,y,-8.4],[6.082*j,y+1.89,-8.4],[6.082*j,y+1.89,-9.6])
  }
  face.floor(-6.082,-9.6,6.082,-8.4,y+1.89,P.marker)
  face.box(0,y-.55,-9,12.91,.657,1.39,P.slate)
  face.wall(-5.11,y+.36,5.11,y+1.57,-8.366,inscription('museum'))
  face.wall(5.11,y+.36,-5.11,y+1.57,-9.634,inscription('museum'))
  if(g.level<1)return
  for(const side of sides){
    lawnFence(face,side)
    for(let j=0;j<15;j++){
      const x=-8+j*2
      const a=x=>[x,site.height(...position(g.frame,x,side*11))-site.y,side*11]
      const [u,h,v]=a(x),[,H]=a(x+2)
      g.beam(u,h,u+2,H,v,.117,.223,P.granite)
      g.box(u,h,v,.064,.779,.064,P.white)
      for(const level of [.21,.73])g.beam(u,h+level,u+2,H+level,v,.048,.06,P.white)
      if(g.level===2)for(let i=1;i<=9;i++){
        g.box(u+i*.2,h+.214+(H-h)*i*.1,v,.014,.54,.018,P.white)
      }
    }
  }
  for(let j=0;j<5;j++){
    const x=(j-2)*2.31
    face.box(x,y+.06,-8.1,.42,.19,.26,P.steel)
    face.box(x,y+.24,-8.1,.36,.05,.21,P.lamp)
  }
}

export function wings(batch,site){
  const g=batch.facade(site,-1)
  for(const side of sides){
    const w=side*15.32
    g.box(w,-4,115.75,3.44,10.4,24,P.exterior)
    g.box(w,-3.97,115.95,3.51,5.43,23.88,P.slate)
    g.box(w,6.38,115.72,3.82,.86,24.08,P.exterior)
    g.box(side*14.8,7.12,115.34,5.17,.39,26.94,P.exterior)
    g.box(side*14.91,7.52,115.26,5.31,.48,27.31,P.black)
    g.box(side*21.71,-5,112.1,9.37,10.04,7.1,P.exterior)
    g.box(side*21.71,3.76,106.4,11.97,.68,20.04,P.granite)
    g.box(side*21.71,4.37,106.4,12.16,.29,20.16,P.black)
    for(const x of [99.6,106.4])g.box(side*26.72,-5,x,.66,9.41,.66,P.exterior)
    g.quad(P.eaves,[side*12.9,7.99,129.32],[side*17.69,7.99,129.32],
      [side*17.64,8.53,128.1],[side*12.9,8.53,128.1])
    g.quad(P.eaves,[side*15.6,4.67,116.45],[side*27.91,4.67,116.45],
      [side*26.76,5.84,113.02],[side*15.6,5.84,113.02])
    g.box(side*21.45,5.71,105.08,11.18,.22,16.21,P.eaves)
    if(g.level<0)continue
    g.box(side*21.74,-2.64,115.69,8.62,5.69,.087,P.glazing)
    for(let i=0;i<=8;i++){
      g.box(side*(17.5+1.06*i),-2.6,115.76,.112,5.81,.159,P.varnish)
    }
    g.box(side*21.74,1.13,115.76,8.6,.132,.159,P.varnish)
    for(let i=0;i<6;i++){
      g.box(w,balcony+i*.784,127.769,3.36,.019,.043,P.concrete)
    }
    g.box(w,1.74,127.779,1.12,2.92,.13,P.black)
    g.wall(w-.475,1.89,w+.475,4.5,127.854,P.label)
    g.wall(w-.366,2.064,w+.366,4.35,127.877,P.chart)
    if(g.level<2)continue
    for(let i=0;i<10;i++){
      const a=side*(17.1+i*1.17)
      g.box(a,3.79,116.39,.186,.274,.48,P.exterior)
    }
    for(let i=0;i<=14;i++){
      const x=side*(13.17+i*.29)
      g.rod([x,7.997,129.36],[x*.896,8.61,128.01],.092,P.black,5)
    }
  }
  if(g.level<1)return
  g.box(0,8.437,129.573,31.47,.124,.293,P.black)
  for(let i=-47;i<=47;i++){
    const x=i*.319
    g.box(x,8.278,129.471,.174,.126,.177,P.varnish)
    if(g.level>1)g.rod([x,8.585,129.64],[x*.732,10.29,125.66],.097,P.eaves,5)
  }
}
