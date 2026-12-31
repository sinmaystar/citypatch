import {frame} from '../zhonglou/architecture.js'
import {M,room} from '../mall/material.js'
import {display} from '../mall/retail.js'
import {poster} from '../mall/art.js'
import {paint} from '../heritage/finishes.js'
import {street} from './decks.js'
import {basalt,labels,trim} from './surfaces.js'
import words from './lettering.json' with {type:'json'}

const {min,max,round,ceil}=Math
const west=[[3,3,9],[2,1,8],[0,13,4],[9,13,12]]
const east=[[9,5,12],[2,1,8],[3,3,9],[1,2,10],[6,6,11]]
const shelves=room(0x81552b,.15,7)

export function crescent(wall){
  const {x,z}=wall
  if(z>4839&&x>=1324.625&&x<1342)return 1
  if(z>4822&&x>1365)return 2
  return 0
}

function marque(batch,tape,base,left,width,height,key,colour,energy){
  const label=41+labels.indexOf(words[key]??key)
  let length=0
  for(const f of tape){
    const {x,z,angle,span}=f
    const s=max(left,length),e=min(left+width,length+span)
    if(s<e){
      const m=frame(batch,x,street,z,angle)
      const uv=[(s-left)/width,0,(e-left)/width,1]
      const a=s-length-span/2,b=e-length-span/2
      m.wall(a,base-.11,b,base+height-.11,.165,paint(0x393332,.06,label),uv)
      m.wall(a,base,b,base+height,.272,paint(colour,energy,label,0,2),uv)
    }
    length+=span
  }
}

export function ribbon(batch,clear,site,id){
  const tape=site.walls.filter(w=>crescent(w)===id)
  const width=tape.reduce((total,w)=>total+w.span,0)
  const middle=width*(id===1?.543:.485)
  const letter=id===1?'wordmark':'name'
  const w=id===1?10.23:9.957
  marque(batch,tape,11.83,middle-w*.5,w,id===1?1.742:3.01,letter,0xb53032,1.37)
  if(id===2)marque(batch,tape,10.26,middle-4.86,9.72,1.054,'wordmark',0x923435,1.44)
  const sections=id===1?west:east
  const step=width/sections.length,count=sections.length
  for(let i=0;i<count;i++){
    const title=id===1?words.westArc:words.eastArc
    const key=title[i%title.length]
    const size=min(step*.71,key.length*.677)
    marque(batch,tape,4.19,(i+.5)*step-size*.5,size,.535,key,0xffefdb,1.86)
  }
  let length=0
  for(const [piece,{x,z,span,angle}] of tape.entries()){
    const w=span/2
    const m=frame(batch,x,street,z,angle)
    const e=length+span
    const index=Math.floor((length+w)/step)
    const [category,ad,stock]=sections[index]
    const back=[M.teak,M.ivory,M.column,M.board,M.champagne][index]
    const border=category===9?M.teak:category===1?M.dark:trim
    m.wall(-w,-1.62,w,.312,.02,basalt)
    m.wall(-w,3.87,w,4.94,.064,border)
    m.wall(-w,3.78,w,3.864,.09,M.cove)
    if(batch.level===0){
      m.wall(-w,.264,w,3.846,0,back)
      if(span>1.19)m.wall(-w+.14,.55,w-.14,2.83,.039,poster(ad))
    }else{
      const g=frame(clear,x,street,z,angle)
      const depth=1.73
      m.floor(-w-.11,-depth,w+.11,.042,3.85,M.ceiling)
      m.floor(-w-.077,-depth,w+.077,.053,.24,M.base)
      m.wall(-w-.13,.205,w+.13,3.867,-depth,back,undefined,[.63,.63,.94,.94])
      for(const u of [-w,w]){
        m.quad(M.edge,[u,.205,-depth],[u,.205,0],[u,3.83,0],[u,3.83,-depth])
      }
      m.wall(-w,3.42,w,3.59,-depth+.033,M.champagne)
      m.wall(-w,3.64,w,3.7,-depth+.094,M.cove)
      const bays=ceil(span/3.07)
      const width=span/bays
      for(let j=0;j<bays;j++){
        const centre=(j+.5)*width-w
        const r=width/2,a=centre-r,b=centre+r
        const seed=piece*3+j+id*7
        const campaign=seed%3===0&&width>1.2
        const tall=category===3||category===9
        const bottom=campaign?.51:tall?.383:.72
        const height=campaign?2.64:tall?2.32:category===1?1.08:1.582
        const d=campaign?min(.763,r*.812):r*.92
        const page=campaign?poster(ad,1.32):category===0?shelves:poster(stock,.84)
        const rep=category===0&&!campaign?[0,0,round(width/.094),4]:undefined
        m.wall(centre-d,bottom,centre+d,bottom+height,-depth+.028,page,rep)
        m.box(centre,bottom-.071,-depth+.047,d*2,.064,.193,M.champagne)
        if(!campaign&&width>1.06){
          const shop={f:{i:category},dining:category===9}
          if(category===0){
            m.box(centre,.185,-.742,width*.8,.58,.65,M.teak)
            m.wall(centre-d,.774,centre+d,1.388,-.468,shelves,[0,0,round(width/.082),1])
          }else display(m,centre,-.84,width*.764,.654,.796,shop,false,seed)
        }
        g.wall(a,.215,b,3.86,.05,M.glass)
        m.box(a,.223,.059,.066,3.65,.102,M.charcoal)
        if(width>2.47)m.box(centre,.223,.052,.045,3.65,.076,M.steel)
      }
      m.box(0,.082,-.193,span,.247,.564,M.stone)
      m.wall(-w+.063,.265,w-.063,.298,.092,M.cove)
    }
    length=e
  }
}
