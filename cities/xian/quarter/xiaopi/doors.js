import {paint} from '../../heritage/finishes.js'
import {paper,west} from '../print.js'

const {min,max,round,cos,sin,PI}=Math
const timber=paint(0x703426,.209,paper.plank,.193)
const lacquer=paint(0x9d3022,.196,paper.plank,.27)
const dark=paint(0x302b27,.126,0,.187)
const bronze=paint(0x987044,.311,0,.625)
const steel=paint(0x989693,.183,0,.54)
const green=paint(0x30534f,.174,0,.351)
const rail=paint(0x5c5650,.157,0,.375)
const pale=paint(0xc9c1b2,.215,west.stucco,.264)
const trim=paint(0xa8a197,.194,west.brick,.183)
const brick=paint(0xb8a8a1,.171,west.brick,.15)
const lamp=paint(0xf0dab3,1.788,0,.283)
const slate=paint(0x646564,.181,paper.eave,.079)
const pane=paint(0x63777d,.167,west.glazing,.561)
const idle=paint(0x89887e,.173,paper.shutter,.235)
const glazed=paint(0xd9cfbe,.716,west.glazing,.627)

function pull(g,x,y,z){
  g.rod([x,y,z],[x,y,z+.049],.069,bronze,8,.044)
  const edge=i=>[x+.054*cos(i*PI/4),y-.081+.076*sin(i*PI/4),z+.051]
  for(let i=0;i<8;i++)g.rod(edge(i),edge(i+1),.009,bronze,4,.009,false)
}

// The double leaves sit back from the street behind brick returns.
// On the wider gates the projecting lintel has an apron of grey tile.
function courtyard(g,near,s){
  const {entry,recess:w,seed}=s
  const wide=entry==='court',t=wide?2.876:2.536
  const v=wide?-.529:-.331,wood=wide&&seed%3?timber:seed%4?lacquer:timber
  g.wall(-w,-.242,w,t,v,dark)
  g.floor(-w,v,w,.163,.083,trim)
  g.floor(-w,v,w,.219,t,timber)
  g.wall(-w,-.114,w,.083,.163,rail)
  for(const sign of [-1,1]){
    const x=sign*w
    g.quad(brick,[x,-.11,v],[x,-.11,.113],[x,t,.113],[x,t,v])
    g.box(x,.05,.051,.158,t+.126,.188,pale)
    g.wall(sign*.009,.112,x-sign*.087,t-.143,v+.029,wood)
    g.wall(sign*.011,.159,x-sign*.092,.443,v+.057,timber)
    if(!near)continue
    for(const y of [.168,1.489,t-.319]){
      near.box(x*.5,y,v+.071,w-.084,.074,.06,timber)
      for(let i=1;i<=4;i++){
        const u=sign*i*w*.196
        near.rod([u,y+.037,v+.093],[u,y+.037,v+.136],.028,bronze,5,.016)
      }
    }
    near.box(sign*.049,.091,v+.094,.058,t-.213,.056,timber)
    pull(near,sign*.129,1.246,v+.056)
    near.box(x,.072,.038,.272,.325,.356,trim)
    near.box(x,t-.08,.207,.243,.25,.406,timber)
    near.box(x,t+.069,.284,.416,.119,.521,dark)
  }
  g.box(0,t-.149,.002,2*w+.171,.221,.304,timber)
  g.box(0,t+.036,.196,2*w+.298,.128,.516,trim)
  if(near)near.box(0,t-.217,.014,.693,.051,.079,lamp)
  if(s.w>w+.46){
    for(const sign of [-1,1]){
      const a=sign*(w+.094),b=sign*s.w
      g.wall(a,.019,b,.69,.048,trim,[0,-.41,(s.w-w)*.425,0])
      g.wall(a,.662,b,.749,.084,pale)
    }
  }
  if(!wide)return
  const b=w+.277
  g.quad(slate,[-b,t+.21,.576],[b,t+.21,.576],[b,t+.523,0],[-b,t+.523,0],[0,0,b*.868,.437])
  g.box(0,t+.127,.534,b*2,.107,.117,rail)
  if(!near)return
  const count=round(b*11)
  for(let j=0;j<count;j++){
    const u=b*((2*j+1)/count-1)
    near.rod([u,t+.178,.558],[u,t+.178,.612],.063,rail,6)
  }
}

// Side windows face the lane at shoulder height, with fixed bars
// between the granite sill and transom.
function sideLight(g,near,a,b,seed){
  if(b-a<.51)return
  const paneWidth=b-a
  g.wall(a,.83,b,2.263,.052,dark)
  g.wall(a+.066,.896,b-.066,2.177,.072,seed%5?pane:glazed,[0,0,.79,.5])
  if(!near)return
  near.box((a+b)/2,.768,.074,paneWidth+.177,.093,.263,pale)
  near.box((a+b)/2,1.827,.109,paneWidth,.049,.063,steel)
  const divisions=round(paneWidth/.144)
  for(let i=0;i<=divisions;i++){
    const x=a+i*paneWidth/divisions
    near.wall(x-.009,.847,x+.009,2.229,.149,rail)
  }
  for(const y of [.913,1.415,2.144])near.wall(a-.026,y,b+.026,y+.029,.153,rail)
}

function steelDoor(g,near,s){
  const {seed,w,entry}=s
  const rolling=entry==='roller',fold=entry==='fold'
  const r=min(w-.166,rolling?2.017:fold?1.691:.813)
  const x=(seed%2?1:-1)*max(0,w-r-.418)
  const a=x-r,b=x+r,t=rolling?2.761:2.388
  const steelwork=[green,rail,steel][seed%3]
  g.wall(-w,-.19,w,.553,.024,trim,[0,-.36,w*.666,0])
  g.wall(a-.066,-.123,b+.066,t+.089,.071,dark)
  g.wall(a,.029,b,t,.103,rolling?idle:steelwork,[0,-1,r*.612,0])
  g.box(x,t+.057,.132,r*2+.243,.144,.374,pale)
  sideLight(g,near,-w+.086,a-.227,seed)
  sideLight(g,near,b+.227,w-.086,seed)
  if(!near)return
  near.box(x,t+.039,.224,.426,.042,.083,lamp)
  near.box(x,-.108,.125,2*r+.129,.159,.232,rail)
  if(rolling){
    for(const u of [a,b])near.box(u,.051,.122,.067,t,.104,steel)
    near.box(x,.153,.184,.276,.043,.072,rail)
    near.box(x,t-.094,.186,r*2+.165,.232,.242,steel)
    return
  }
  const n=fold?max(4,round(r*3)):2
  for(let j=0;j<n;j++){
    const left=a+j*2*r/n,right=a+(j+1)*2*r/n
    near.wall(left,.148,right-.021,.759,.132,dark)
    near.wall(left+.049,.219,right-.071,.684,.139,steelwork)
    near.wall(left,.81,right-.021,t-.107,.128,pane,[0,0,.299,.5])
    near.box(left+.032,.125,.151,.043,t-.221,.071,rail)
    for(let k=1;k<5;k++){
      const u=left+(right-left)*k/5
      near.wall(u-.014,.814,u+.014,t-.098,.175,steelwork)
    }
  }
  for(const y of [.796,1.982,t-.094])near.box(x,y,.168,r*2,.067,.068,steelwork)
  near.box(x+.094,.854,.213,.025,.358,.048,bronze)
}

export function entrance(g,near,s){
  if(s.recess)courtyard(g,near,s)
  else steelDoor(g,near,s)
  if(!near||s.w<1.32)return
  const x=(s.seed%2?-1:1)*(s.w-.32)
  const y=1.184+(s.seed%6)*.091
  if(s.recess&&s.w-s.recess<.66)return
  // Meter cabinet with fused spur, conduit and the porcelain feed.
  near.box(x,y,.126,.383,.566,.181,pale)
  near.wall(x-.143,y+.296,x+.143,y+.469,.223,dark)
  near.wall(x-.111,y+.337,x+.094,y+.432,.229,steel)
  near.box(x+.125,y+.054,.227,.023,.089,.023,rail)
  for(const h of [.126,.197])near.wall(x-.119,y+h,x+.023,y+h+.016,.228,rail)
  near.rod([x,y+.555,.127],[x,s.h,.086],.027,rail,5,.027,false)
  near.rod([x,y,.137],[x,.124,.117],.021,rail,5,.021,false)
}

const woodClip=paint(0xb78044,.297)
const cotton=[0xe7e3d5,0x587287,0xc1b498,0xb19792,0x868d83].map(c=>paint(c,.262,paper.canvas,.044))

// Hinged steel arms carry a drying pole beyond the window bars.
// The cloth folds over it with a shorter leaf towards the house.
export function washing(g,s){
  const {width:w,y}=s.rail
  for(const x of [-w+.096,w-.096]){
    g.rod([x,y,.179],[x,y,.994],.032,steel,5)
    g.rod([x,y-.382,.146],[x,y,.816],.023,rail,4,.023,false)
  }
  g.rod([-w,y,.925],[w,y,.925],.026,pale,6)
  const n=w>1.261?3:2
  for(let j=0;j<n;j++){
    const fabric=cotton[(s.seed+2*j)%cotton.length]
    const a=w*(j*2/n-1)+.131,b=w*((j+1)*2/n-1)-.053
    const drop=.689+((s.seed+j)%4)*.131
    const top=t=>[a+t*(b-a),y+.048,.914+.031*t]
    const hem=t=>[a+t*(b-a)-.04,y-drop+.026*cos(t*PI*4),.992+.043*sin(t*PI*5)]
    for(let i=0;i<6;i++){
      const l=i/6,r=(i+1)/6
      g.quad(fabric,hem(l),hem(r),top(r),top(l),[l,-1,r,0])
    }
    g.quad(fabric,[a,y-.334,.838],[b,y-.382,.841],top(1),top(0))
    for(const x of [a+.044,b-.044])g.box(x,y-.033,.943,.022,.103,.061,woodClip)
  }
}
