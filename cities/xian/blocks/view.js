import {chanbaSchool,schoolWall} from './chanba-school.js'
import {clad,facadeTone} from './cladding.js'
import {drawCourtyard} from '../courtyards/view.js'
import {shopfront} from '../render/spill.js'
import {design,seed} from './layout.js'
import {BAY} from './atlas.js'
import {glazing,LAMP,PAINT,TITLE} from './glass.js'
import {Shell} from './mesh.js'
import {display,signs} from './letters.js'
import {localFittings} from './local.js'
import {edgeOf} from './bays.js'
import {arcade} from './arcades.js'
import {residential} from './homes.js'
import {roofs} from './roofs.js'
import {storefront,cabin,eaves,loadingBay,portal,gallery} from './fronts.js'

const {floor,round,min,max,abs}=Math
const cache=new WeakMap()
const old=[0xb6a699,0xc7b4a2,0xb3aea3,0xd5cbbd,0xbcb8b0,0xbea68e,0xa79d90,0xc5b5aa]
const stone=[0xe4d5be,0xdcd9d0,0xc4bdb1,0xd3c7ba,0xc1c2ba,0xe3d7c7]
const apartment=[0xc0b9b0,0xd9c4b0,0xb3aba1,0xd3d0c8,0xcdb299,0xe5dccb,0xb5b3b1,0xc2b297]
const clay=[0xdaae98,0xd9c2b2,0xe4b9a9,0xe3c6b7,0xd7bbab]
const metals=[0x969e9f,0xb5bdc2,0x6b8a9c,0x9dacae,0x929999]
const porcelain=[0xebe4da,0xf7ebe3,0xd8dedc,0xe6d9c9,0xd4c8b5,0xc2b6aa]
const cement=[0x9e9b8f,0xb2aca2,0x888783,0x99968c,0x777775]
const curtain=[0xbacbd2,0x648893,0x8996a8,0x6c797a,0x7d9190,0xdfd1bf]
const styles={
  ruin:   {wall:'earth',step:3,bay:3.57,colors:[0x8d806d,0xa8937e,0xa38c75]},
  parking:{wall:'parking',step:3.33,bay:5.3,colors:porcelain},
  dealer: {wall:'ribbon',step:4.2,bay:4.3,colors:metals},
  museum: {wall:'avenue',step:4.25,bay:4.7,colors:stone},
  cover:  {wall:'steel',step:4.4,bay:4,colors:metals},
  shed:   {wall:'warehouse',step:6.2,bay:5.2,colors:metals},
  court:  {wall:'timber',step:3.3,bay:3.16,colors:old},
  lane:   {wall:'lane',step:3.2,bay:3.37,colors:old},
  avenue: {wall:'avenue',step:3.5,bay:3.72,colors:porcelain},
  gallery:{wall:'campus',step:3.65,bay:4.54,colors:stone},
  brick:  {wall:'barred',step:3.15,bay:3.47,colors:clay},
  slab:   {wall:'lane',step:3.12,bay:3.46,colors:porcelain},
  campus: {wall:'campus',step:3.58,bay:4.26,colors:stone},
  tower:  {wall:'apartment',step:3.05,bay:3.63,colors:apartment},
  office: {wall:'office',step:3.92,bay:3.25,colors:curtain},
  mall:   {wall:'hotel',step:4.43,bay:3.74,colors:stone}
}
const pick=(list,r)=>list[floor(list.length*r)]

// Stacked skins share their boundaries, avoiding layered coplanar panels
// at long sightlines. Keep the same floor datum on both sides of a corner.
function envelope(shell,edge,m,skin,levels,detail,y,v,col,phase){
  const {wall,bays}=skin,{first,top,count}=levels,{w}=edge
  const course=(l,r,b,t,lo,hi,kind,color)=>shell.panel(edge,l,r,b,t,0,clad(m,kind),color,
    phase+round(bays*r/w),hi,phase+round(bays*l/w),lo)
  const office=m.style==='office'
  if(count<8||!office&&m.style!=='tower'||detail.level<0&&(!office||count<16)){
    course(0,w,y,top,v,count,wall,col)
    return
  }
  const q=office?m.r:m.group
  const step=(top-first)/(count-1)
  const base=office&&count>13?3:2
  const lower=first+(base-1)*step
  const upper=count-(office&&q>.68&&count>24?2:1)
  const high=first+(upper-1)*step
  const metal=pick(metals,q)
  const glass=office&&w>2.4&&!skin.end
  const frame=glass?metal:pick(clay,q)
  const portal=glass?wall===BAY.hotel?BAY.ribbon:BAY.metal:wall
  course(0,w,y,lower,v,base,portal,glass?0xb6afa5:q>.48?0xb6aa9a:0xa99584)
  if(glass&&bays>=7&&detail.level>=0){
    const strip=round(bays*(q>.65?.13:.19))
    const inset=q<.38?strip:round(bays*.49-strip*.5)
    const l=inset*w/bays,r=(inset+strip)*w/bays
    const contrast=wall===BAY.metal?BAY.office:BAY.metal
    course(0,l,lower,high,base,upper,wall,col)
    course(l,r,lower,high,base,upper,contrast,q>.68?0x456274:0x959286)
    course(r,w,lower,high,base,upper,wall,col)
  }else course(0,w,lower,high,base,upper,wall,col)
  const crown=glass?q<.32?BAY.hotel:q>.73?BAY.vent:BAY.ribbon:wall
  course(0,w,high,top,upper,count,crown,frame)
  if(skin.end&&w>5.3&&q<.89&&detail.level>=0){
    const center=w*(q<.36?.31:.65),radius=min(w*.148,1.45)
    const side=pick(cement,m.group)
    shell.panel(edge,center-radius,center+radius,first,high,.094,BAY.stairs,side,1,upper-1)
    if(detail.close&&!detail.compact)for(const x of [center-radius,center+radius]){
      shell.band(edge,x-.082,x+.082,first,high,0,.166,side,true)
    }
  }
  if(office&&detail.level>=0){
    const lamp=q<.34?0xffbd83:q<.71?0xc4e4e5:0x80b4d9
    shell.panel(edge,0,w,high-.245,high+.22,.174,PAINT,0x494748)
    if(q>.26)shell.panel(edge,0,w,high-.028,high+.179,.195,LAMP,lamp)
    if(detail.close)shell.band(edge,0,w,lower-.34,lower+.38,0,.281,metal)
    else shell.panel(edge,0,w,lower-.34,lower+.38,.18,PAINT,metal)
  }
}

function facade(m,edge){
  const {style,r}=m,{w,c,s}=edge
  const row=style==='tower'||style==='brick'||style==='slab'
  const end=row&&m.length>m.width*1.68&&abs(c*m.c+s*m.s)<.22
  const type=styles[style]
  const bays=max(1,round(w/type.bay))
  let wall=BAY[type.wall]
  if(style==='ruin')return {wall,bays}
  if(w<1.51||end||m.height<2.53||style==='court'&&w<2.89)wall=style==='brick'||style==='court'?BAY.brick:BAY.plaster
  else if(style==='office'){
    if(m.finish===3)wall=BAY.office
    else if(m.finish===4)wall=BAY.metal
    else if(m.use==='hotel'||r<.18)wall=BAY.hotel
    else if(r<.39)wall=BAY.ribbon
    else if(r>.66)wall=BAY.metal
  }
  else if(style==='court'&&!m.scholars&&!m.promenade&&r>.51)wall=BAY.barred
  else if(m.promenade&&style==='gallery')wall=BAY.avenue
  else if(style==='gallery')wall=r>.72?BAY.hotel:r>.53?BAY.campus:BAY.enclosed
  else if(style==='avenue'&&r<.14)wall=BAY.hotel
  else if(style==='lane'&&r>.67)wall=BAY.barred
  else if(style==='mall')wall=r>.79?BAY.ribbon:r>.61?BAY.metal:r>.42?BAY.campus:BAY.hotel
  else if(style==='tower'&&c>.36&&m.group<.42)wall=BAY.loggia
  else if(row&&style!=='tower'&&c>.57&&r<.46)wall=BAY.enclosed
  return {wall,bays,end,row}
}

function upper(shell,edge,m,levels,col,trim,skin,detail){
  const {w}=edge,{first,top,count}=levels,{wall,bays,end}=skin
  if(count<=1||w<2.5)return
  const high=m.style==='tower'
  const pitch=w/bays
  const office=m.style==='office'
  const metal=pick(metals,m.group)
  if(office||high||m.style==='mall'){
    if(bays<2)return
    const fascia=office?metal:trim
    const every=office?m.r>.72?2:4:5
    for(let i=0;i<=bays;i+=every){
      const size=office?m.r<.57?.244:.126:.165
      const a=min(w-size,max(size,i*pitch))
      if(detail.close&&!detail.compact)shell.band(edge,a-size,a+size,first,top,0,.13,fascia,true)
      else shell.panel(edge,a-size,a+size,first,top,.045,PAINT,fascia)
      if(office&&m.r>.58&&i===0)shell.panel(edge,a-.083,a+.083,first,top,.173,LAMP,0xabcce3)
    }
    const interval=office&&m.r>.42?5:8
    for(let i=interval;i<count-1;i+=interval){
      const y=first+(top-first)*i/(count-1)
      shell.panel(edge,0,w,y-.32,y+.12,.09,PAINT,fascia)
    }
  }else if(detail.close&&!detail.compact&&m.style!=='shed'){
    const h=(top-first)/(count-1)
    if(m.style==='court'||m.style==='avenue'){
      for(let i=0;i<=bays;i++){
        const a=i*pitch
        shell.band(edge,a-.084,a+.084,first,top-.34,0,.173,0x563124,true)
      }
      shell.band(edge,0,w,first+.035,first+.238,0,.235,0x643626)
    }else if(w>4.3){
      shell.band(edge,.22,.342,first,top,.0,.14,0x9a9a90,true)
      if(end||wall===BAY.campus||wall===BAY.enclosed)return
      for(let i=0;i<min(3,bays);i++){
        const a=(i+.31)*pitch,y=first+h*.048
        if(i%2===0&&a+1.01<w)shell.band(edge,a,a+.886,y,y+.55,.0,.274,0xd6d1c7,true,BAY.fan)
      }
    }
  }
}

function drawWall(shell,data,edge,f,m,levels,detail,letters,col,trim){
  const {w,x,z}=edge,{bottom,base,first,top,count}=levels
  const {level,close}=detail
  if(m.school)return schoolWall(shell,edge,levels,detail,m.school)
  if(m.cabin)return cabin(shell,edge,levels,detail)
  const skin=facade(m,edge)
  const {wall,bays}=skin
  const phase=floor(seed(x,z)*487)
  const h=(top-first)/(count-1)||top-base
  const elevated=f.bot||f.type===5||m.style==='ruin'
  const lit=m.promenade&&m.zone===2&&['gallery','avenue','court','mall'].includes(m.style)
  const rounded=lit&&w<1.54
  let separate=level>=1&&!elevated&&(rounded||w>1.48)&&first-base>2.38
  if(separate){
    const {c,s}=edge
    const adjacent=data.inside(x+c*w*.5-s*.36,z+s*w*.5+c*.36)
    if(adjacent&&adjacent!==f&&adjacent.h>=m.height-.06)separate=false
  }
  // At the last detailed level, flatten the balcony returns but keep
  // the same window grid and stairwells on high-rise apartments.
  if(level===0&&m.style==='tower'&&!elevated&&w>1.48&&count>2){
    return residential(shell,edge,m,levels,detail,false,col,phase)
  }
  const home=separate&&!m.venue&&(skin.row||m.style==='lane')
  const y=separate?first:bottom
  const v=separate?1:count-(top-y)/max(.1,h)
  // The curved corners here are many short survey edges. Carry one
  // window grid around the bend instead of squeezing a bay into each edge.
  if(!home&&y<top-.001){
    if(rounded)shell.panel(edge,0,w,y,top,0,BAY.avenue,col,(edge.arc+w)/3.24,count,edge.arc/3.24,v)
    else envelope(shell,edge,m,skin,levels,detail,y,v,col,phase)
  }
  if(!separate)return
  if(lit)gallery(shell,edge,levels,detail,skin,m)

  const custom=data.quarter?.front(f,edge.end)
  const front=custom||storefront(shell,data,edge,f,m,base,first,detail,letters)
  if(front&&!custom)shopfront(detail.emitters,edge,base,m.old)
  if(home)return residential(shell,edge,m,levels,detail,front,col,phase)
  const groundKind=front?BAY.stone:m.venue?BAY[m.venue]:m.style==='tower'&&!skin.end?BAY.lane:
    m.style==='office'||m.style==='mall'||m.style==='dealer'?BAY.hall:m.style==='court'?BAY.timber:
    m.style==='lane'&&m.r<.36?BAY.shutter:wall
  if(front)shell.panel(edge,0,w,bottom,first,0,BAY.stone,0x49423c,bays,1,0,-1)
  else if(rounded)shell.panel(edge,0,w,bottom,first,0,m.venue?groundKind:BAY.hall,col,
    (edge.arc+w)/4.47,1,edge.arc/4.47,(bottom-base)/(first-base))
  else shell.panel(edge,0,w,bottom,first,0,clad(m,groundKind),m.style==='tower'?trim:col,phase+bays,1,phase,(bottom-base)/(first-base))
  if(m.style==='shed')loadingBay(shell,edge,base,first,detail)
  else if(!front&&(m.venue&&w>12||['campus','office','mall','museum','dealer'].includes(m.style))){
    portal(shell,edge,base,first,detail,m.style,col)
  }
  if(w<2.05)return
  if(close||m.height>13)eaves(shell,edge,m,top,first,detail,trim)
  if(count>1&&close&&!detail.compact&&m.style!=='court'&&m.style!=='avenue'){
    shell.band(edge,-.028,w+.028,first-.069,first+.088,-.02,.196,trim)
  }
  upper(shell,edge,m,levels,col,trim,skin,detail)
}

export function drawBlocks(root,data,tile,level,uniforms){
  let state=cache.get(uniforms)
  if(!state){
    const letters=signs(data)
    cache.set(uniforms,state={letters,material:glazing(uniforms,letters)})
  }
  const shell=new Shell(),detail={level,close:level===2,compact:!!uniforms.compact?.value,emitters:root.userData.emitters??=[]}
  if(detail.close)detail.local=localFittings(root,state.material,detail.compact)
  for(const f of tile.buildings){
    if(level===-2&&f.h<24)continue
    const items=detail.close&&data.courtyards?.get(f)
    if(items)drawCourtyard(shell,detail,items)
    const m=design(data,f),type=styles[m.style]
    if(!f.name&&!f.bot&&f.h<5.8&&f.type!==5&&!m.old&&!m.promenade&&m.area<59&&!state.letters.byBuilding.has(f)){
      const street=data.road(f.x,f.z,21)
      m.cabin=street&&street.f.type<=18&&street.d<street.f.h*.5+7.35
    }
    if(m.style==='campus')m.school=chanbaSchool(f,m)
    const floorY=data.base(f)
    const base=floorY+f.bot
    const top=floorY+f.h-(m.plant?0:m.rise)
    const bottom=f.type===5&&!f.bot?top-.23:f.bot?base:min(floorY-6,data.land(f.x,f.z)-1.5)
    const h=top-base
    const count=max(1,round(h/type.step))
    const first=count===1?top:base+min(h*.58,type.step+.36)
    const levels={bottom,base,first,top,count,measured:!!(f.flags&4)}
    const row=m.style==='tower'||m.style==='slab'||m.style==='brick'
    m.finish=f.profile>>>16&15
    m.palette=data.neighbourhoods?.meta.palette
    const color=facadeTone(f,pick(type.colors,row?m.group:m.r),row?m.group:m.r)
    const trim=pick(cement,row?m.group:m.r)
    roofs(shell,f,m,top+m.rise,bottom,detail,color)
    if(f.arcade)arcade(shell,data,f,m,floorY,detail,state.letters,color,trim,drawWall)
    const p=f.pts
    const title=level>=0?state.letters.titles.get(f.name):undefined
    if(m.promenade&&level>=1){
      m.assigned=new Set()
      if(title!==undefined){
        const kind=display(f.name,m,.72)
        m.venue=kind==='retail'?'hall':kind
      }
    }
    let frontage,score=6.2,arc=0
    for(let j=0,i=p.length-2;j<p.length;i=j,j+=2){
      const edge=edgeOf(p,m.reverse,i,j)
      if(!edge)continue
      const {w}=edge
      if(m.promenade){edge.arc=m.reverse?-arc-w:arc;arc+=w}
      drawWall(shell,data,edge,f,m,levels,detail,state.letters,color,trim)
      if(title!==undefined&&w>6.2){
        const weight=m.promenade&&edge.s*(f.x-1526)>0?1+abs(edge.s)*4:1
        if(w*weight>score){frontage=edge;score=w*weight}
      }
    }
    if(frontage){
      const width=min(frontage.w*.78,max(6.1,f.h*.33),19),a=(frontage.w-width)/2
      const y=top-min(1.5,f.h*.066)
      shell.band(frontage,a,a+width,y-width*.213,y,0,.266,0x343836,true)
      shell.sign(frontage,a,a+width,y-width*.213,y,.285,TITLE,0x2d3437,title)
    }
    if(f.innerRings)for(const ring of f.innerRings){
      const p=ring.pts
      let arc=0
      for(let j=0,i=p.length-2;j<p.length;i=j,j+=2){
        const edge=edgeOf(p,false,i,j)
        if(!edge)continue
        edge.arc=arc
        arc+=edge.w
        drawWall(shell,data,edge,ring,m,levels,detail,state.letters,color,trim)
      }
    }
  }
  shell.put(root,state.material,level)
}
