import {brackets,spandrel} from './dougong.js'
import {M,paint,tablet,scroll} from './finishes.js'
import {nativity} from './votive.js'
import {lantern} from './towers.js'

const wood=paint(0x76402f,.76,3,.221)
const stile=paint(0x884032,.99,3,.238)
const edge=paint(0x542b21,.67,3,.135)
const render=paint(0xe2dccc,.701,3,.076)
const base=paint(0x908c86,.574,1,.072)
const ring=paint(0xc4914b,1.38,3,.516)
const redScreen=paint(0xeaad88,1.041,7,.14)
const darkGold=paint(0xd8ad68,1.073,8,.118)

export function leaf(g,left,right,y,h,z,handle){
 const x=(left+right)*.5,w=right-left
 const t=y+h,mid=y+h*.326
 g.wall(left,y,right,t,z,wood)
 g.wall(left+.071,mid,right-.071,t-.094,z+.004,redScreen,[0,0,w*1.17,(t-mid)*1.133])
 if(g.level<2)return
 g.wall(left+.074,y+.101,right-.074,mid-.217,z+.007,edge)
 g.wall(left+.126,y+.144,right-.126,mid-.263,z+.014,stile)
 g.wall(left+.083,mid-.194,right-.083,mid-.047,z+.012,M.brocade,[0,0,2,1])
 for(const u of [left+.031,right-.031])g.box(u,y,z+.031,.061,h,.069,stile)
 for(const row of [y+.055,mid-.215,mid-.022,t-.054])g.box(x,row-.031,z+.028,w-.083,.067,.061,wood)
 for(const row of [mid+.072,t-.143])g.box(x,row,z+.034,w-.088,.017,.01,ring)
 if(!handle)return
 const u=x+(w/2-.126)*handle,v=y+1.212
 g.rod([u,v,z],[u,v,z+.061],.075,ring,10,.059)
 g.rod([u,v,z+.048],[u,v,z+.096],.027,edge,6)
 for(let i=0;i<9;i++){
  const point=k=>[u+.063*Math.cos(k*2*Math.PI/9),v-.055+.069*Math.sin(k*2*Math.PI/9),z+.096]
  g.rod(point(i),point(i+1),.009,ring,4,.009,false)
 }
}

function bay(g,l,r,z,open,window){
 const {sanctuary:{deck,ceiling,gap}}=g.frame.site
 const mid=(l+r)*.5,w=r-l,y=deck+(window?.641:0),head=deck+3.215
 if(open){
  for(const dir of [-1,1])g.box(dir*(gap+r)*.5,deck,z,r-gap,head-deck,.26,edge)
  g.box(mid,head,z,w,ceiling-head,.246,edge)
 }else{
  g.box(mid,deck,z,w,ceiling-deck,.219,window?render:edge)
  if(window)g.box(mid,y-.091,z,w,.124,.397,base)
  if(g.level>=1){
   for(let j=0;j<4;j++){
    const a=l+w*j/4,b=l+w*(j+1)/4
    leaf(g,a+.018,b-.018,y+.068,head-y-.086,z+.124,window?0:j===1?1:j===2?-1:0)
    g.wall(a+.07,y+.729,b-.07,head-.124,z-.12,redScreen,[0,0,.89,2.17])
   }
  }else g.wall(l+.074,y+.814,r-.074,head-.093,z+.122,redScreen,[0,0,4,2.21])
 }
 g.box(mid,head,z,w,.138,.357,wood)
 g.wall(l,head+.112,r,ceiling-.411,z+.132,edge)
 g.wall(l+.075,head+.148,r-.075,ceiling-.454,z+.143,darkGold,[0,0,w*.66,1])
 if(g.level<1)return
 for(let j=1;j<4;j++)g.box(l+w*j/4,head+.113,z+.153,.07,ceiling-head-.538,.091,stile)
 g.box(mid,ceiling-.46,z,w,.317,.384,wood)
 g.wall(l,ceiling-.438,r,ceiling-.151,z+.196,M.lintel)
}

function plaque(g,text,z,y,w,h=1){
 g.box(0,y-.036,z,w+.086,h+.073,.162,wood)
 g.wall(-w/2,y,w/2,y+h,z+.086,tablet(text))
 if(g.level===2)for(const row of [y-.043,y+h+.038])g.box(0,row-.019,z+.021,w+.132,.041,.19,ring)
}

function arcade(g,rear){
 const {columns,b,sanctuary:{deck,ceiling,main,front},sign}=g.frame.site
 const v=rear?b:front,top=ceiling-.546
 for(let i=0;i<columns.length;i++){
  const x=columns[i],a=columns[i-1]
  if(g.level>0){
   brackets(g,x,top+.057,v,.866,!main)
   if(i)spandrel(g,x,top-.163,v,-1)
   if(i+1<columns.length)spandrel(g,x,top-.163,v,1)
  }
  if(!i)continue
  if(rear&&main&&i===3)nativity(g,x,b,deck,ceiling)
  else bay(g,a,x,b,!rear&&i===3,rear||i===1||i===5)
  if(!rear)g.box(x,deck,b,.22,ceiling-deck,.388,wood)
  g.box((a+x)/2,top-.197,v,x-a,.299,.359,edge)
  g.wall(a,top-.183,x,top+.071,v+.187,M.azure,[0,0,1,1])
  if(g.level>0&&(i===2||i===4)){
   brackets(g,(x+a)/2,top+.057,v,.81,!main)
   if(!rear)lantern(g,(x+a)/2,top-.815,v,.422,.676)
  }
 }
 if(g.level>0){
  const a=columns.at(-1)
  g.box(0,ceiling+.201,v+.849,a*2+1.104,.119,.248,edge)
  g.wall(-a,ceiling+.226,a,ceiling+.284,v+.976,M.brocade,[-6,0,6,1])
 }
 if(!rear){
  plaque(g,sign,v+.292,top-.611,main?3.264:2.046)
  if(main){
   g.box(0,ceiling-.239,1.793,2*columns[3]+.58,.239,.194,edge)
   plaque(g,'mahavira',1.949,ceiling-.859,2.226,.738)
  }
 }else if(main)plaque(g,'birth',v+.298,top-.612,2.964)
 if((main||!rear)&&g.level>0)for(const dir of [-1,1]){
  const id=(!main?8:rear?6:4)+(dir<0?1:0)
  scroll(g,id,dir*columns[3],deck+.684,v+.216)
 }
}

export function bays(batch,site){
 const {a,b,sanctuary:{deck,gap,ceiling,main}}=site
 for(let i=0;i<4;i++){
  const g=batch.facade(site,i)
  if(i%2===0){
   arcade(g,i===2)
   continue
  }
  g.box(0,deck,a,2*b+.177,ceiling-deck,.316,render)
  g.box(0,deck,a+.071,2*b+.339,.586,.267,base)
  g.box(0,deck+.579,a+.075,2*b+.381,.062,.331,M.stone)
  g.box(0,ceiling-.56,a,2*b+.417,.448,.469,edge)
  const s=i===1?1:-1,mid=s*(b+.37)
  g.box(mid,deck,gap,1.064,3.215,.122,edge)
  if(g.level<1)continue
  g.wall(-b,ceiling-.509,b,ceiling-.192,a+.24,M.lintel,[-1,0,1,1])
  for(let j=-2;j<=2;j++)brackets(g,j*b/2,ceiling-.463,a,.803,!main)
  for(const dir of [-1,1])leaf(g,mid-.532,mid+.532,deck+.034,3.163,dir*gap+.065,s)
 }
}
