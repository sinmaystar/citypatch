import * as T from 'three'
import {key,closest,contains} from '../../../src/engine/survey/data.js'
import labels from './inscriptions.json' with {type:'json'}

const traditional=new Set([...labels.bazaar,...labels.craft])
export const traditionalSlots=traditional.size
const shops=new Set(['shop','restaurant','fast_food','cafe','pharmacy','marketplace'])
const category=new RegExp(labels.survey)
const title=new RegExp(labels.title)
const qujiang=new Set(labels.qujiang)
const studio=new RegExp(labels.studio)
const cakes=new RegExp(labels.cakes)
const produce=new RegExp(labels.produce)
const repairs=new RegExp(labels.repairs)
const cafe=new RegExp(labels.cafe)
const tables=new RegExp(labels.tables)
const dining=new RegExp(labels.dining)
const pastry=new RegExp(labels.pastry)
const {floor,ceil}=Math

// Attach a local name once, to its nearest plausible doorway. Do not
// promote nearby chain branches, an entire mall or a distant map label.
function frontage(data,x,z){
  let score=Infinity,best
  for(let i=floor((x-6)/64);i<=floor((x+6)/64);i++)
  for(let j=floor((z-6)/64);j<=floor((z+6)/64);j++)
  for(const f of data.walls.get(key(i,j))??[]){
    if(!f.type||f.type>3||f.bot||f.h<3)continue
    const interior=contains(f,x,z)
    const hit=closest(f,x,z,interior?14**2:6**2,true)
    if(!hit)continue
    const weight=hit.d2+(interior?0:16)
    if(weight<score){score=weight;best=hit}
  }
  return best
}

export function signs(data){
  const byBuilding=new Map(),slots=new Map(),counts=new Map()
  for(const group of [traditional,labels.kitchen,labels.everyday,labels.retail]){
    for(const text of group)if(!slots.has(text))slots.set(text,slots.size)
  }
  for(const [,,kind,name] of data.places)if(shops.has(kind))counts.set(name,(counts.get(name)??0)+1)
  for(const [x,z,kind,name] of data.places){
    if(!shops.has(kind)||counts.get(name)>2||!category.test(name)||!/^\p{Script=Han}{2,8}$/u.test(name))continue
    const hit=frontage(data,x,z)
    if(!hit)continue
    if(!slots.has(name))slots.set(name,slots.size)
    const {f,i,t}=hit
    if(!byBuilding.has(f))byBuilding.set(f,[])
    byBuilding.get(f).push({i,t,name})
  }
  const titles=new Map(),venues=[]
  for(const {name,h,x,z} of data.buildings){
    if(name&&h>=12&&/^\p{Script=Han}{3,8}$/u.test(name)&&title.test(name)&&!titles.has(name)){
      titles.set(name,titles.size)
    }
    if(name&&x>1300&&x<1700&&z>4800&&z<6350&&qujiang.has(name))venues.push(name)
  }
  for(const text of labels.promenade)if(!slots.has(text))slots.set(text,slots.size)
  for(const name of venues)if(!titles.has(name))titles.set(name,titles.size)
  return {byBuilding,slots,titles}
}

export function localName(m,food,r){
  const group=m.scholars?labels.craft:m.bazaar?labels.bazaar:m.promenade?labels.promenade:
    food?labels.kitchen:
    m.style==='mall'||m.style==='office'||m.south?labels.retail:labels.everyday
  return group[floor(r*group.length)]
}

export function display(text,m,r){
  if(m.promenade&&studio.test(text))return 'curio'
  if(m.promenade&&cakes.test(text))return 'pastry'
  if(m.bazaar&&pastry.test(text))return 'pastry'
  if(produce.test(text)||repairs.test(text))return 'retail'
  if(cafe.test(text)||tables.test(text))return 'dining'
  if(dining.test(text))return r<.48?'counter':'dining'
  return m.scholars||labels.craft.includes(text)?'curio':'retail'
}

// Each shop has four interior panels. Keep the upper bits of the
// doorway index for the window lighting and the low bits for stock.
export function shopDoor(text,kind,q){
  const door=floor(q*173),first=door-door%4
  if(kind==='retail'){
    if(produce.test(text))return first+2
    if(repairs.test(text))return first+3
    return first+door%2
  }
  if(kind==='dining')return first+(cafe.test(text)?2:0)+door%2
  return door
}

// Two channels hold the horizontal and upright typesetting. High lettering
// on public and commercial buildings uses a smaller, single-channel sheet.
export function lettering(slots,high=false){
  const canvas=document.createElement('canvas')
  const w=high?128:256,h=w/4
  canvas.width=2048
  canvas.height=maxRows(slots,high)*h
  const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true})
  const layers=high?1:2
  const bytes=new Uint8Array(canvas.width*canvas.height*layers)
  for(let k=0;k<layers;k++){
    ctx.fillStyle='black'
    ctx.fillRect(0,0,canvas.width,canvas.height)
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='white'
    for(const [text,i] of slots){
      const serif=!high&&(i<traditionalSlots||i%4===1)
      const x=(i*w)%canvas.width,y=floor(i*w/canvas.width)*h
      const size=Math.min(h*(high||k||serif?.72:.77),w*.84/text.length)
      const dx=Math.min(h*.89,w*.9/text.length)*(high||k?1:.88)
      ctx.font='bold '+size+'px '+(serif?'"Noto Serif CJK SC",STSong,serif':'"Noto Sans CJK SC","Microsoft YaHei",sans-serif')
      for(let j=0;j<text.length;j++){
        const u=x+w/2+dx*(j-(text.length-1)/2)
        ctx.save()
        ctx.translate(u,y+h*.52)
        if(k)ctx.rotate(-Math.PI/2)
        else if(!high)ctx.scale(.71,1)
        ctx.fillText(text[j],0,0)
        ctx.restore()
      }
      if(high)continue
      ctx.lineWidth=1.65;ctx.strokeStyle='#dfdfdf'
      if(k||serif)ctx.strokeRect(x+5,y+5,w-10,h-10)
      if(i%4===1||i<traditionalSlots&&i%3===1)ctx.strokeRect(x+9,y+9,w-18,h-18)
    }
    const rgba=ctx.getImageData(0,0,canvas.width,canvas.height).data
    for(let i=0;i<rgba.length;i+=4)bytes[i/4*layers+k]=rgba[i]
  }
  const map=new T.DataTexture(bytes,canvas.width,canvas.height,high?T.RedFormat:T.RGFormat)
  map.generateMipmaps=true
  map.minFilter=T.LinearMipmapLinearFilter
  map.magFilter=T.LinearFilter
  map.anisotropy=4
  map.needsUpdate=true
  return map
}

function maxRows(slots,high){
  return Math.max(1,ceil(slots.size/(high?16:8)))
}
