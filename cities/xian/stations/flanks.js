import {roofLetter} from './letters.js'
import {deck,signs,gallery,platform} from './plan.js'
import {STONE,PANEL,BOARD,SMOKED,LIGHT,GRILLE} from './finishes.js'
import {boss,gutter} from './limestone.js'

// Across platforms 17 and 18 the traffic decks are at +7.04 m. Their
// inside curbs are 97.1 m west and 87.3 m east of the station axis.
const {reach,half,landing,soffit}=gallery
const door=81.78,face=83.54,head=16.83,stair=76.4
const buff=0xbfae95,bulkhead=0xa4a8a4,navy=0x233342,white=0xe9ede7,lead=0x444548

export function entrance(s,side){
  const edge=side<0?gallery.west:gallery.east
  const x=side*(door+edge)*.5
  const floor=landing-.58
  s.floor(x,0,edge-door,2*reach,floor,landing,STONE)
  s.floor(side*(door+stair)*.5,0,door-stair,2*half,floor,landing,STONE)
  s.block(side*edge,0,.13,2*reach,landing,landing+1.08)
  s.part('terraceRail',side*edge,0,{w:0,d:2*reach,y:landing,skew:0})
  for(const sign of signs){
    s.block(x,sign*reach,edge-door,.14,landing,landing+1.08)
    s.part('terraceRail',x,sign*reach,{w:edge-door,d:0,y:landing,skew:0})
    const u=side*(stair+door)*.5
    s.block(u,sign*half,door-stair,.13,landing,landing+1.08)
    s.part('terraceRail',u,sign*half,{w:door-stair,d:0,y:landing,skew:0})
    s.block(side*door,sign*(reach+half)*.5,.34,reach-half,landing,12.08)
    s.block(side*(door+.36),sign*5.52,1.05,2.42,landing,12.27)
    s.block(side*72.66,sign*reach,21.3,.27,13.21,head)
    s.stair(side*stair,sign*3.45,side*(s.half-stair),0,1.72,landing,deck)
    for(let i=1;i<=5;i++)s.block(side*82.66,sign*i*8,1.76,3.2,landing,13.83)
  }
  // Bear on the island platforms. Leave the transfer aisle and
  // catenary clear on either side of the walk to the stair.
  for(const [v] of s.islands)if(Math.abs(v)<reach){
    for(const u of side<0?[-84.74,-93.38]:[84.74]){
      const z=v+u*s.slope-2.17
      s.solid(u,z,1.16,1.11,platform,floor+.05,0xa8a699,PANEL)
      s.solid(u,z,1.78,1.71,floor-.54,floor+.03,0x8f9392,PANEL)
    }
  }
  const entry=s.stair(side*stair,0,side*(s.half-stair),0,4.9,landing,deck)
  s.path(side*85.1,0,side*(s.half-6),0,entry.height,4.67,true)
  s.block(side*72.77,0,21.54,2*reach,soffit,head)
  s.block(side*82.66,0,1.76,2*reach,13.61,16.14)
  s.block(side*82.34,0,1.12,2*reach,12.08,13.66)
  s.block(side*door,0,.39,2*half,landing+3.37,12.08)
  s.block(side*84.85,0,2.62,2*reach,soffit,head+.18)
  s.block(side*62.4,0,.43,8.39,deck+3.04,deck+4.8)
  s.path(side*85.1,-40,side*85.1,40,landing,6.87)
  s.part('flank',side*74,0,{side})
}

// Compose the eave in its own frontage frame. Its outward normal
// points east or west while the lettering remains upright.
function transverse(mesh,side){
  const at=([u,y,v])=>[side*v,y,-side*u]
  return {
    detail:mesh.detail,close:mesh.close,
    face:(a,b,c,d,...rest)=>mesh.face(at(a),at(b),at(c),at(d),...rest),
    beam:(a,b,...rest)=>mesh.beam(at(a),at(b),...rest),
    slab:(x,z,w,d,...rest)=>mesh.slab(side*z,-side*x,d,w,...rest),
    facing:(x,z,w,y,h,dir,...rest)=>mesh.facing(side*z,-side*x,w,y,h,dir*2*side,...rest),
    type:(key,x,z,w,y,h,dir,...rest)=>mesh.type(key,side*z,-side*x,w,y,h,dir*2*side,...rest)
  }
}

function eave(m){
  const edge=face+2.729,h=head
  m.slab(0,face+1.04,2*reach,2.08,h-.61,h+.02,0xb1b9bc,PANEL)
  m.slab(0,edge-.37,2*reach,.74,h-.09,h+.06,0xadbfbe,SMOKED)
  gutter(m,reach,edge,h+.041)
  if(!m.detail)return
  for(let i=-66;i<=66;i++){
    const x=i*.656
    m.facing(x,face+.031,.128,h-1.97,h-1.11,1,0x47423d,GRILLE)
    m.facing(x,face+.053,.074,h-1.955,h-1.138,1,0xa39680,STONE)
  }
  for(let i=0;i<64;i++){
    const l=reach*(i/32-1),r=l+reach/32
    m.beam([l,h-.46,edge-.73],[l,h+.061,edge],.096,bulkhead,PANEL,.17)
    const a=face+.06,b=face+2.07
    for(const z of [a,b])m.beam([l,h-.649,z],[r,h-.649,z===a?b:a],.036,lead)
    if(i%8!==4)continue
    const u=l+.22
    m.slab(u,face+.14,.42,.25,h-.91,h-.61,bulkhead)
    m.facing(u,face+.279,.37,h-.87,h-.662,1,0xfff0d1,LIGHT)
  }
}

function letters(m){
  // First four supports are on eight-metre centres. Leave the wider
  // opening between the two halves of the portico over the stairs.
  const lip=face+1.81
  for(const [i,key] of ['xi','an','bei','zhan'].entries()){
    const x=-30.53+i*3.872
    if(m.detail)for(const sign of signs){
      const u=x+sign*.47
      m.slab(u,lip-.12,.057,.062,head,19.36,lead)
      m.beam([u,head,lip-1.32],[u,19.34,lip-.12],.069,lead)
      m.beam([u,head+.14,lip-.13],[u-sign*.92,19.13,lip-.13],.063,lead)
    }
    roofLetter(m,key,x,lip,2.33,18.69,2.02,1,0xab302b)
  }
  m.type('newName',5.7,face+.071,15.26,14.28,.86,1,0xe9ae76)
}

export function flank(mesh,{side}){
  const m=transverse(mesh,side)
  m.slab(0,72.77,2*reach,21.54,soffit,head,0xb9bdbd,PANEL)
  m.slab(0,82.66,2*reach,1.76,13.61,16.16,buff,STONE)
  m.slab(0,82.34,2*reach,1.12,12.08,13.66,buff,STONE)
  eave(m)
  letters(m)
  for(const sign of signs){
    m.slab(sign*(reach+half)*.5,door,reach-half,.34,landing,12.16,0x728490,SMOKED)
    m.slab(sign*reach,72.66,.27,21.3,13.21,head,bulkhead,PANEL)
    m.slab(sign*5.52,door+.36,2.42,1.05,landing,12.27,buff,STONE)
    for(let i=1;i<=5;i++){
      const x=sign*i*8
      m.slab(x,82.66,3.2,1.76,landing,13.83,buff,STONE)
      if(!m.detail)continue
      boss(m,x,face,13.13,1)
      m.facing(x,face+.048,.164,landing+.18,11.96,1,0x6a5a46,GRILLE)
      m.slab(x,face+.091,.21,.22,11.49,12.02,lead)
      m.facing(x,face+.218,.121,11.53,11.98,1,0xffdb9a,LIGHT)
      const u=x+4*sign
      if(i===5)continue
      m.slab(u,door+.22,5.1,.21,10.44,10.61,lead)
      m.slab(u,door+.22,.14,.18,landing,12.14,lead)
    }
  }
  if(mesh.level<0)return
  const number=side<0?7:8
  for(const [u,y,width] of [[door,landing+3.37,8.61],[62.4,deck+3.04,8.39]]){
    m.slab(0,u,width,.39,y,y+1.77,navy,BOARD)
    m.slab(0,u,width+.12,.45,y+1.7,y+1.79,bulkhead)
    if(u===door)m.type(number,-3.18,u+.229,.84,y+.87,1.29,1,0xffd38e)
    m.type(u===door?'entry':'gate',0,u+.229,u===door?3.58:2.77,y+1.12,.84,1,white)
    m.type(u===door?'entryEn':'gateEn',0,u+.229,2.67,y+.437,.457,1,white)
    m.type('dropoff',0,u-.22,5.41,y+.87,.79,-1,white)
    if(u===door)continue
    for(const sign of signs){
      const x=sign*2.813
      m.slab(x,u+.248,2.48,.14,y+.31,y+1.48,navy,BOARD)
      m.type(sign>0?'right':'left',x+sign*.872,u+.345,.533,y+.893,.74,1,white)
      m.type(sign===side?18:17,x-sign*.294-.217,u+.345,.764,y+.893,.704,1,white)
      m.type(side>0?'A':'B',x-sign*.294+.418,u+.345,.405,y+.893,.704,1,white)
    }
  }
  if(!m.detail)return
  for(const u of [66,72,78]){
    m.slab(0,u,9.68,.49,15.62,16.14,bulkhead)
    m.slab(0,u,8.71,.32,15.57,15.63,0xfff5dc,LIGHT)
  }
}
