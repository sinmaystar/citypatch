import {paint} from '../heritage/finishes.js'
import {paper,west,guangji} from './print.js'
import {hatch} from './west/services.js'

const {min}=Math
const steel=paint(0xacaeac,.34,0,.839),dark=paint(0x393838,.142,0,.47)
const slate=paint(0xb4a494,.39,west.tile,.14)
const wood=paint(0xd6b492,.31,paper.sill,.17)
const lamp=paint(0xfff6de,2.673,0,.11,1)
const bottles=paint(0xffffff,.813,guangji.goods,.19,1)
const skewer=paint(0xf4c476,.67,0,.06,3)
const roast=paint(0xbb5525,.65,0,.241,3),char=paint(0x773822,.59,0,.18,3)
const embers=paint(0xcd3414,1.832,0,.12,3)
const tin=paint(0xe2dfda,.52,0,.421,3)
const glaze=paint(0xf3cf8c,.79,0,.353,3)
const crumbs=paint(0xbc671f,.66,0,.342,3)

function brazier(g,x,w){
  g.box(x,.925,.193,w,.121,.214,dark)
  g.box(x,1.046,.197,w-.082,.01,.147,embers)
  g.box(x,1.038,.301,w+.026,.024,.031,steel)
  const n=Math.floor(w/.119)
  for(let j=0;j<n;j++){
    const u=x+(j-(n-1)*.5)*.114
    g.rod([u-.03,1.102,.059],[u+.02,1.092,.341],.007,skewer,3,.006,false)
    g.rod([u-.019,1.099,.106],[u,1.092,.203],.044,j%3?roast:char,5,.033,false)
    g.rod([u,1.092,.203],[u+.009,1.096,.269],.032,j%2?char:roast,4,.04,false)
  }
}

function cakes(g,x,w,seed){
  for(let i=0;i<2;i++){
    const y=.939+i*.216
    g.box(x,y,.183,w,.029,.266,tin)
    const n=Math.floor(w/.169)
    for(let k=0;k<n;k++){
      const u=x+(k-(n-1)*.5)*.163
      const h=y+.099+.027*((seed+k+2*i)%3)
      g.rod([u,y+.03,.191],[u,h,.191],.072,(i+k)%3?crumbs:glaze,7,.069)
      g.rod([u,h,.191],[u,h+.019,.191],.071,(i+k)%3?glaze:crumbs,7,.063)
    }
  }
  for(const a of [x-w*.5,x+w*.5])g.box(a,.915,.287,.022,.547,.032,steel)
  g.box(x,1.462,.201,w+.037,.031,.229,steel)
  g.box(x,1.438,.249,w-.17,.026,.028,lamp)
}

function extractor(g,x,y,w){
  g.quad(steel,[x-w,y,.329],[x+w,y,.329],[x+w,y+.286,.161],[x-w,y+.286,.161])
  g.box(x,y-.093,.204,w*2+.043,.096,.249,dark)
  g.box(x,y-.083,.329,w*2,.061,.028,steel)
  g.box(x,y-.118,.271,w*1.614,.028,.037,lamp)
  for(const a of [x-w,x+w]){
    g.quad(steel,[a,y,.329],[a,y,.133],[a,y+.286,.133],[a,y+.286,.161])
  }
}

// A shallow window can fit between the surveyed wall and its roller
// shutter even on the stretches with no room for a freestanding stall.
export function serving(g,s,l,r,opening,y){
  const {seed,kind}=s
  const hot=kind==='grill'||kind==='steam'||kind==='noodle'||kind==='soup'
  const centre=(l+r)/2,w=r-l
  g.wall(l,.018,r,.866,.134,hot?slate:wood,[0,0,w*.518,.67])
  g.box(centre,.835,.193,w,.052,.275,steel)
  g.box(centre,.091,.177,w,.098,.137,dark)
  const span=w-(s.counter?0:.876)
  if(span<.91)return
  const x=centre+(s.counter?0:opening*.438),t=min(y-.783,2.192)
  const u=x+opening*span*.163
  if(hot){
    extractor(g,u,t,min(1.381,span*.313))
  }else{
    g.box(x,t+.121,.209,span-.111,.062,.173,dark)
    g.box(x,t+.104,.266,span-.197,.031,.036,lamp)
  }
  if(span>2.56&&seed%3!==1){
    const c=x-opening*(span*.5-.416)
    g.box(c,.921,.127,.781,.972,.127,dark)
    for(let i=0;i<3;i++){
      const h=.927+.302*i
      g.box(c,h,.179,.796,.024,.192,steel)
      g.wall(c-.361,h+.02,c+.361,h+.276,.208,bottles,[.005,-.751,.487,-.57])
    }
  }
  if(s.counter)return
  const width=min(1.211,span*.606)
  if(kind==='grill')brazier(g,u,width)
  else if(kind==='cake')cakes(g,u,width,seed)
  else hatch(g,s,l,r,opening)
}

export function lightbox(g,s,uv){
  const {u,d,half}=s.counter
  const left=u-half+.034,right=u+half-.034
  const z=d-.121,bottom=Math.max(2.067,s.lintel-.602),top=bottom+.378
  const sign=paint(0xf5f9ff,1.857,s.dish+1,.106,1)
  g.quad(sign,[left,bottom,z-.143],[right,bottom,z-.143],[right,top,z],[left,top,z],uv)
  for(const x of [left,right]){
    g.quad(steel,[x,bottom,z-.231],[x,bottom,z-.143],[x,top,z],[x,top,z-.231])
    g.rod([x,.991,z-.216],[x,top,z-.216],.021,steel,4,.021,false)
    g.rod([x,top-.112,z-.216],[x,s.lintel-.11,.113],.023,steel,4,.023,false)
  }
  g.box(u,top-.013,z-.112,half*2,.033,.247,dark)
  g.box(u,bottom-.019,z-.184,half*2,.033,.121,steel)
  g.box(u,bottom-.044,z-.181,half*1.847,.026,.047,lamp)
}
