import {paint} from '../heritage/finishes.js'
import {P} from './material.js'
import {horse} from './bronze.js'
import {inscription,spill,turned} from './carpentry.js'

const {PI,cos,sin}=Math
const glaze={
  coat:paint(0x98703a,1.119,0,.83,14),
  accent:paint(0xb37836,1.282,0,.794,14),
  tack:paint(0x32634f,.916,0,.591)
}
const jade=paint(0x517b66,.838,0,.769)
const bronze=paint(0xa37539,1.417,8,.533)
const peach=paint(0xceb687,.673,0,.373)
const ivory=paint(0xbdb095,.486,9,.229)
const gold=paint(0xd5a64d,1.224,0,.42)
const label={cup:'winecup',ewer:'ewer',horse:'horse'}

function ewer(g){
  const y=1.161,n=g.level===2?24:9
  turned(g,0,y,0,[[0,.204],[.072,.244],[.117,.19],[.263,.317],[.499,.362],
    [.647,.281],[.676,.241],[.781,.127],[1.043,.166],[1.112,.187]],glaze.coat,n)
  turned(g,0,y,0,[[.623,.302],[.657,.278],[.686,.237]],jade,n)
  turned(g,0,y,0,[[1.097,.211],[1.164,.219],[1.191,.106],[1.237,.049]],peach,n)
  const handle=[[-.117,1.041],[-.338,1.102],[-.426,.982],[-.483,.861],[-.426,.688],[-.322,.489]]
  const nozzle=[[.242,.516,.097],[.439,.654,.088],[.462,.841,.066],[.531,.937,.083]]
  for(const shape of [handle,nozzle]){
    for(let i=1;i<shape.length;i++){
      const [x,h,r=.046]=shape[i-1],[u,v,s=.046]=shape[i]
      g.rod([x,y+h,0],[u,y+v,0],r,jade,6,s,false)
    }
  }
  if(g.level===2)for(let i=0;i<8;i++){
    const a=i*PI/4
    const pt=(r,v,offset=0)=>[r*cos(a+offset),y+v,r*sin(a+offset)]
    g.quad(peach,pt(.276,.207),pt(.352,.413,-.111),pt(.376,.507),pt(.352,.413,.111))
  }
}

function cup(g){
  const y=1.161,n=g.level===2?20:8
  turned(g,0,y,0,[[0,.25],[.061,.294],[.114,.187],[.193,.113],[.418,.083],[.512,.218],
    [.614,.36],[.741,.418],[.843,.445],[.825,.411],[.673,.316],[.612,.009]],bronze,n)
  if(g.level===2){
    for(let i=0;i<16;i++){
      const a=PI*i/8
      const pt=(r,v,da)=>[r*cos(a+da),y+v,r*sin(a+da)]
      g.quad(gold,pt(.21,.482,0),pt(.391,.647,-.181),pt(.441,.744,0),pt(.391,.647,.181))
    }
  }
}

export function ceramic(g,style,close=true){
  if(style==='horse')horse(g.batch,g.frame.site,0,1.161,0,.507,PI*.5,close,glaze)
  if(style==='cup')cup(g)
  if(style==='ewer')ewer(g)
}

export function exhibition(batch,p){
  if(batch.level<0)return
  for(const {u,v,style} of p.exhibits){
    const side=u>0?1:-1
    const site={x:p.x+u,y:p.y,z:p.z+v,angle:side*PI*.5}
    const g=batch.facade(site)
    g.box(0,0,0,1.747,.197,1.671,P.umber)
    g.box(0,.194,0,1.514,.808,1.406,P.chestnut)
    g.box(0,.911,0,1.737,.142,1.571,ivory)
    g.box(0,1.042,0,1.625,.119,1.489,peach)
    g.wall(-.69,.814,.69,.851,.708,gold)
    if(g.level===2){
      inscription(g,label[style],0,.36,.751,.912,.267,1.217)
      for(const s of [-1,1]){
        g.box(s*.617,.162,.711,.105,.712,.124,P.umber)
        g.box(s*.614,.885,.711,.091,.031,.093,P.light)
      }
    }
    ceramic(g,style)
    if(g.level>0)spill(g,0,.877,6.16,.771)
  }
}
