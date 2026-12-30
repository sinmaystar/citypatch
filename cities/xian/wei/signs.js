import {paint} from '../heritage/finishes.js'
import {M} from '../chanba/finishes.js'
import {post} from '../chanba/timbers.js'
import {plaqueUV} from './lettering.js'

const bronze=paint(0x805138,.24,0,.51)
const ink=paint(0x263f38,.21,1,.26)
const cap=paint(0xb3aa95,.22,1,.24)
const gravel=paint(0x827466,.18,1,.08)
const ledge=paint(0xf9c37b,1.37)

function stone(f,sign){
  f.box(0,-.37,0,12.8,.66,1.84,M.slate)
  f.box(0,.29,0,12.92,.106,1.95,cap)
  f.box(0,.396,0,12.6,.025,1.58,gravel)
  f.box(0,-.194,1.53,12.46,.443,1.19,M.edge)
  f.box(0,.244,1.53,12.18,.038,.946,M.lawn)
  f.box(0,.421,-.094,11.97,1.91,.664,bronze)
  f.box(0,.588,.235,11.79,1.679,.138,ink)
  f.box(0,2.322,-.026,12.14,.116,.948,post)
  if(f.level<0)return
  sign.wall(-5.61,.718,5.61,2.12,.333,M.white,plaqueUV('name'))
  f.box(0,.546,.26,11.57,.043,.069,ledge)
  f.box(0,2.294,.382,11.74,.034,.074,M.light)
  for(const s of [-1,1]){
    f.box(s*6.03,.398,0,.243,2.136,.947,bronze)
    f.box(s*6.03,2.528,0,.256,.044,.968,M.champagne)
    for(let i=0;i<3;i++){
      f.box(s*(5.83-i*.066),.591,.319,.036,1.693,.047,M.champagne)
    }
  }
  if(f.level<1)return
  for(let j=0;j<68;j++){
    const x=(j-33.5)*.173
    f.box(x,.485,-.453,.124,1.816,.105,j%3?post:bronze)
  }
  for(let j=0;j<6;j++){
    const x=(j-2.5)*1.927
    f.box(x,.417,.664,.62,.032,.127,M.steel)
    f.box(x,.449,.664,.51,.012,.087,M.light)
  }
}

function kiosk(f,sign){
  if(f.level<0)return
  for(const s of [-1,1]){
    f.box(s*1.422,-.29,0,.147,2.57,.201,bronze)
    f.box(s*1.422,-.11,0,.319,.369,.397,M.slate)
    f.box(s*1.422,.255,0,.232,.053,.286,M.champagne)
  }
  f.box(0,.483,0,2.789,1.716,.159,ink)
  f.box(0,2.199,0,3.212,.101,.796,post)
  f.box(0,2.287,0,3.324,.067,.849,M.steel)
  for(const s of [-1,1]){
    f.box(0,2.158,s*.282,2.68,.041,.069,M.light)
    sign.wall(-1.292*s,.539,1.292*s,2.141,s*.09,M.white,plaqueUV('guide'))
  }
}

function route(f,sign,{plaque}){
  if(f.level<0)return
  f.box(0,-.231,0,.307,.49,.307,M.slate)
  f.box(0,.234,0,.116,2.11,.124,bronze)
  f.box(0,1.491,0,1.572,.532,.151,ink)
  f.box(0,2.023,0,1.621,.067,.227,M.champagne)
  f.box(0,2.302,0,.152,.084,.173,M.light)
  for(const s of [-1,1]){
    sign.wall(-s*.733,1.54,s*.733,1.978,s*.083,M.white,plaqueUV(plaque))
  }
}

export function sign(f,plate,site){
  if(site.kind==='name')stone(f,plate)
  else if(site.kind==='guide')kiosk(f,plate)
  else route(f,plate,site)
}
