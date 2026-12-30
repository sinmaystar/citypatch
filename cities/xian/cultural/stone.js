import words from './words.json' with {type:'json'}
import {random,spotSeed} from '../../../src/engine/sampling.js'
import {paint} from '../heritage/finishes.js'
import {layers as L} from './prints.js'
import {M} from './material.js'
import {sides,band} from './timber.js'

const {PI,sin,cos,min,atan2,hypot}=Math
const carving=paint(0x847d70,.49,L.mottle,.059)
const ash=paint(0x615d53,.43,L.mottle,.21)
const scripts=words.verses.map((_,i)=>paint(0xe4dfd2,.74,L.verse+i,.17))

// Rings run through the long axis of each carving. Changing the centre as
// well as the radii defines the relief, necks, sleeves and facial profiles.
function profileNormals(rings,k,n){
  const [,,,w,d]=rings[k]
  const lo=rings[k-1]??rings[k],hi=rings[k+1]??rings[k]
  return Array.from({length:n},(_,i)=>{
    if(!w&&!d)return [0,k?1:-1,0]
    const angle=(i+.5)*2*PI/n,c=cos(angle),s=sin(angle)
    const dx=hi[1]-lo[1]+s*(hi[3]-lo[3])
    const dz=hi[2]-lo[2]+c*(hi[4]-lo[4])
    const dy=hi[0]-lo[0]
    const a=d*s*dy,b=-d*s*dx-w*c*dz,h=w*c*dy
    const r=hypot(a,b,h)||1
    return [a/r,b/r,h/r]
  })
}

export function carvingRings(g,p,rings,n=9){
  let prev,last
  for(const [k,[y,x,z,w,d]] of rings.entries()){
    const ring=[]
    const normals=p.layer===L.granite?profileNormals(rings,k,n):null
    for(let i=0;i<n;i++){
      const a=(i+.5)*2*PI/n
      ring.push([x+w*sin(a),y,z+d*cos(a)])
    }
    if(prev)for(let i=0;i<n;i++){
      const j=(i+1)%n
      const normal=normals?[last[i],last[j],normals[j],normals[i]]:undefined
      g.quad(p,prev[i],prev[j],ring[j],ring[i],[i/n,0,(i+1)/n,1],undefined,normal)
    }
    prev=ring
    last=normals
  }
}

const granite=[0xe9e1d4,0xbbb6ad,0xcec0af,0xe4d5c9,0xaba5a0].map(c=>paint(c,.471,L.granite,.049))
const pits=paint(0x59534b,.201,L.granite,.038)

export function hitchingPost(batch,s){
  const g=batch.facade(s)
  const k=s.variant,p=granite[k],y=s.h-.488
  const u=.119+.008*cos(k*1.897)
  g.box(0,-.031,0,2*s.w,.103,2*s.d,M.stone)
  g.box(0,.044,0,2*u,y-.019,.253,p)
  for(let j=0;j<4;j++){
    const f=batch.facade(s,j)
    const w=j%2?.126:u,d=j%2?u:.126
    const h=j+k*.217
    f.wall(-w,.057,w,y-.038,d+.006,p,[h,0,h+.414,2.103],[.712,.627,.923,.888])
  }
  if(batch.level<2){
    g.box(0,y,0,.26,.473,.283,p)
    return
  }
  const rand=random(spotSeed(s.x,s.z))
  for(let j=0;j<4;j++){
    const a=rand()*2*PI,r=.211+rand()*.138
    for(let b=0;b<9;b++){
      const x=r*sin(a)+rand()*.141-.07,z=r*cos(a)+rand()*.141-.07
      const u=x+rand()*.113-.053,v=z+rand()*.091-.046,h=.033+rand()*.102
      g.quad(M.grass,[x-.013,-.01,z],[x+.013,-.01,z],[u,h,v],[u,h,v],[0,0,1,1],[.4,.5,1,.91])
    }
  }
  const crouch=k%2===0
  const shoulder=crouch?.267:.301
  const r=crouch?.142:.109
  const dx=sin(k*4.33)*.029
  carvingRings(g,p,[
    [y-.046,0,0,.133,.139],[y+.008,0,0,.151,.16],
    [y+.047,0,-.037,.122,.113],[y+.119,0,-.042,.116,.134],
    [y+.19,dx,-.043,.091,.107],[y+shoulder,dx,0,r,.115],
    [y+.373,dx,.018,r*.923,.119],[y+.433,dx,.023,r*.721,.092],
    [y+.458,dx,.032,.027,.036],[y+.459,dx,.032,0,0]
  ],8)
  for(const a of sides){
    const leg=dx+a*.068
    g.rod([a*.062,y+.028,.079],[leg,y+.177,.049],.041,p,6,.048,false)
    g.rod([leg,y+.177,.049],[a*.057,y+shoulder,.03],.047,p,6,.054,false)
    g.rod([leg,y+.057,.088],[leg,y+.039,.146],.044,p,6,.029)
    g.rod([dx+r*.481*a,y+.382,.011],[dx+r*.709*a,y+.487,k===3?-.042:.018],.053,p,6,k===3?.017:.038)
    g.rod([dx+.036*a,y+.357,.123],[dx+.039*a,y+.356,.138],.014,pits,6,.011)
    g.rod([dx+.011*a,y+.388,.137],[dx+.077*a,y+.372,.109],.015,p,5,.022,false)
  }
  g.rod([dx,y+.312,.08],[dx,y+.307,.166],.072,p,7,.054)
  g.rod([dx-.045,y+.283,.158],[dx+.043,y+.287,.158],.009,pits,5)
  g.rod([dx,y+.34,.153],[dx,y+.329,.179],.024,pits,6,.017)
}

export function tablet(batch,s){
  const g=batch.facade(s)
  const {w,d,h,verse,cap}=s
  const foot=min(.28,h*.13),edge=d*.68,width=.84*w
  const curved=cap===1&&batch.level>0,high=curved?h-width*.654:h
  g.box(0,foot,0,2*width,high-foot,edge*2,verse%3===2?M.limestone:ash)
  if(batch.level===0)return
  g.box(0,.014,0,w*2,foot-.013,d*2,M.limestone)
  for(const i of [0,2]){
    batch.facade(s,i).wall(-width*.92,foot+.072,width*.92,high-.059,edge+.006,scripts[verse])
  }
  if(batch.level!==2)return
  g.box(0,foot-.091,0,w*2+.042,.057,d*2+.043,carving)
  if(curved){
    const pt=(i,a)=>[width*cos(i*PI/8),high+sin(i*PI/8)*(h-high),a*edge]
    for(let i=0;i<8;i++){
      g.quad(ash,pt(i,1),pt(i,-1),pt(i+1,-1),pt(i+1,1))
      for(const a of sides){
        const c=[0,high,a*edge]
        g.quad(ash,c,pt(i,a),pt(i+1,a),c)
      }
    }
    g.wall(-width*.29,high,width*.29,high+width*.53,edge+.01,M.relief)
  }
  if(cap===2){
    g.box(0,h-.196,0,w*1.894,.211,d*1.624,carving)
    g.wall(-width,h-.179,width,h-.012,d*.818,M.polychrome,[0,0,2,1])
  }
}

function turtle(batch,s){
  const g=batch.facade(s)
  g.box(0,.01,0,1.57,.164,2.94,M.limestone)
  g.box(0,.648,-.117,1.245,3.448,.39,ash)
  if(batch.level===0)return
  carvingRings(g,carving,[
    [.23,0,-.06,.49,.79],[.381,0,-.06,.743,.893],[.529,0,-.06,.761,.971],
    [.76,0,-.09,.602,.714],[.877,0,-.12,.422,.299]
  ],10)
  carvingRings(g,M.limestone,[
    [.18,0,.762,.132,.191],[.42,0,.859,.217,.271],[.594,0,1.043,.179,.318],
    [.735,0,1.011,.208,.209],[.852,0,.989,.082,.074],[.865,0,.989,0,0]
  ])
  for(const a of sides){
    for(const z of [-.61,.58]){
      const x=a*.514
      g.rod([x,.293,z],[x,.184,z+.132],.169,M.limestone,6,.229,false)
      if(batch.level>1)for(let i=-1;i<=1;i++){
        g.rod([x+i*.098,.272,z+.19],[x+i*.11,.174,z+.399],.069,carving,5,.033,false)
      }
    }
    g.rod([a*.132,.658,1.124],[a*.155,.682,1.164],.037,M.shadows,6)
    g.rod([a*.135,.721,.96],[a*.244,.962,.713],.056,ash,5,.013,false)
    const f=batch.facade(s,a>0?0:2)
    f.wall(-.587,.975,.587,3.992,.204-a*.117,scripts[s.verse])
  }
  g.wall(-.088,.539,.088,.579,1.34,M.shadows)
  g.box(0,4.025,-.117,1.374,.131,.516,carving)
  carvingRings(g,ash,[[4.13,0,-.117,.74,.253],[4.39,0,-.117,.527,.193],[4.55,0,-.117,0,0]],10)
  g.wall(-.141,4.123,.141,4.398,.146,M.relief)
}

function filial(batch,s){
  const g=batch.facade(s)
  for(let j=0;j<3;j++){
    const w=1.79-.254*j
    g.box(0,j*.274,0,2*w,.274,2*w,carving)
    g.box(0,j*.274+.158,0,2*w+.091,.082,2*w+.091,M.limestone)
  }
  g.box(0,.822,0,1.92,3.56,1.92,ash)
  g.box(0,4.32,0,2.22,.217,2.22,M.limestone)
  if(batch.level===0)return
  for(let i=0;i<4;i++){
    const f=batch.facade(s,i)
    f.wall(-.876,1.063,.876,4.22,.973,scripts[5])
    f.box(0,.948,1.002,.418,.171,.131,M.bronze)
    for(const a of sides)f.box(a*.918,.826,.968,.068,3.449,.057,M.limestone)
    for(let j=-2;j<=2;j++){
      const x=j*.453
      f.wall(x-.157,.588,x+.157,.721,1.29,M.relief)
    }
  }
  band(g,0,0,4.465,[1.31,.166,1.13,.238,.972,.149,.673,.18,.82,.22,.52,.306,.128],M.limestone,12)
  if(batch.level<2)return
  for(let j=0;j<12;j++){
    const a=j*PI/6
    const pt=(r,y)=>[r*cos(a),y,r*sin(a)]
    for(const [r,y] of [[1,4.73],[.721,5.166]]){
      g.rod(pt(r-.316,y-.11),pt(r+.214,y+.294),.204,carving,6,.057,false)
      g.rod(pt(r-.216,y-.047),pt(r+.251,y+.311),.051,ash,5,.039,false)
    }
  }
}

function huabiao(g){
  g.box(0,-.191,0,1.265,.62,1.265,M.limestone)
  band(g,0,0,.42,[.71,.185,.651,.284,.462,.144,.48,.1,.386,4.21,.32,.181,.428,.161,.414,.103,.293,.314,.33,.28,.22,.177,.061],M.stone,10)
  if(g.level<1)return
  g.box(0,4.752,0,2.41,.454,.32,M.pale)
  for(const a of sides){
    g.rod([a*.88,5.233,0],[a*1.288,5.359,0],.23,M.stone,7,.069,false)
    g.wall(a*.502,4.772,a*1.061,5.193,.169,M.relief)
  }
  if(g.level<2)return
  for(let j=0;j<41;j++){
    const pt=i=>{
      const r=.424-i*.0017
      return [r*cos(i*.36),1.13+i*.084,r*sin(i*.36)]
    }
    g.rod(pt(j),pt(j+1),.085,M.pale,5,.087,false)
    if(j%3===1)g.rod(pt(j),pt(j+1),.1,M.stone,5,.095,false)
  }
}

// The survey places the flat side of the Pan pond to the north. Both rail
// openings use the same two-metre half width as the walkable stone bridge.
function pool(g,s){
  const {rim,d,w}=s
  const water=.081
  for(let i=0;i<24;i++){
    const [x,z]=rim[i],[u,v]=rim[i+1]
    const a=[x,water,z],b=[u,water,v],c=[0,water,0]
    g.quad(M.water,c,a,b,c,[0,0,x*.169,z*.169,u*.169,v*.169,0,0])
  }
  g.box(0,-.17,d/2,4,.327,d+.56,M.stone)
  g.floor(-2,-.28,2,d+.28,.16,M.courtyard,[0,0,1.34,d*.39])
  if(g.level<1)return
  function rail(points,base){
    for(const [i,[x,z]] of points.entries()){
      g.box(x,-.166,z,.231,base+.99,.231,M.stone)
      g.box(x,base+.75,z,.281,.108,.282,M.pale)
      if(g.level===2)band(g,x,z,base+.856,[.097,.103,.132,.134,.056,.021,0],M.stone,7)
      if(i===0)continue
      const [u,v]=points[i-1]
      const angle=atan2(v-z,u-x)
      const a=cos(angle),b=sin(angle),r=hypot(u-x,v-z)
      for(const [h,t] of [[.129,.207],[.671,.119]]){
        const p=(k,y,l)=>[x+k*a-l*b,base+y,z+k*b+l*a]
        const y=h-t
        for(const sign of sides)g.quad(M.stone,p(0,y,.097*sign),p(r,y,.097*sign),p(r,h,.097*sign),p(0,h,.097*sign))
        g.quad(M.pale,p(0,h,.097),p(r,h,.097),p(r,h,-.097),p(0,h,-.097))
      }
      if(g.level===2)for(let j=1;j<5;j++)g.box(x+a*j*r/5,base+.116,z+b*j*r/5,.084,.464,.084,M.stone)
    }
  }
  for(const sign of sides){
    rail(Array.from({length:8},(_,i)=>[sign*(w-(w-2)*i/7),0]),0)
    rail(Array.from({length:9},(_,i)=>[sign*2,d*i/8]),.157)
    rail(rim.slice(0,12).map(([x,z])=>[sign*x,z]),.014)
  }
}

export function stone(batch,s){
  switch(s.kind){
    case 'tablet':return tablet(batch,s)
    case 'turtle':return turtle(batch,s)
    case 'filial':return filial(batch,s)
    case 'huabiao':return huabiao(batch.facade(s))
    case 'pool':return pool(batch.facade(s),s)
  }
}
