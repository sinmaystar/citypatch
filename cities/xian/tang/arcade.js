import {paint} from '../heritage/finishes.js'
import {board} from './material.js'
import {spill} from './carpentry.js'
import {incline} from './porte.js'
import {showcase} from './wares.js'

const sides=[-1,1]
const {round}=Math
const slate=paint(0x333238,.26,9,.437)
const alloy=paint(0x9e8468,.647,0,.681)
const light=paint(0xffe9c8,2.617,0,.39)
const marble=paint(0xb5aca3,.516,1,.431)
const glass=paint(0x3d5057,0,1)
const eggshell=paint(0xddd3c4,.539,0,.318)
const cedar=paint(0x78513a,.349,10,.241)
const shadow=paint(0x433833,.22,0,.196)
const suede=paint(0x595752,.207,0,.14)

function storefront(g,h,a,b){
  const n=Math.max(1,round((b-a)/1.627))
  h.wall(a,.22,b,4.14,0,glass,[0,0,n,4.14])
  g.box((a+b)*.5,0,0,b-a,.317,.463,slate)
  if(g.level<0)return
  for(let i=0;i<=n;i++){
    const u=a+(b-a)*i/n
    g.box(u,.29,0,.139,3.862,.387,alloy)
    if(g.level===2)g.box(u,.29,.198,.026,3.847,.013,light)
  }
}

function hall(g,p){
  const {r,d,ceiling}=p
  g.wall(-r,0,r,ceiling,-d,eggshell)
  g.floor(-r,-d,r,0,ceiling,shadow)
  g.floor(-r,-d,r,0,0,marble,[.079,.037,.214,.067])
  for(const s of sides){
    const x=s*r
    g.quad(cedar,[x,0,-d],[x,0,0],[x,ceiling,0],[x,ceiling,-d])
    g.box(s*19.128,.085,-3.981,3.88,.266,1.351,slate)
    g.box(s*19.128,.339,-3.981,3.893,.197,1.36,suede)
    g.box(s*19.128,.502,-3.529,3.862,.407,.496,suede)
    if(g.level>0)spill(g,s*18.221,-5.489,7.251,.471)
  }
  for(const [i,u] of p.cases.entries()){
    showcase(g,u,i)
    if(g.level<0)continue
    g.box(u,ceiling-.171,-11.389,10.45,.174,3.273,eggshell)
    g.box(u,ceiling-.231,-9.826,10.21,.077,.111,light)
    g.box(u,ceiling-.091,-5.281,.12,.124,8.789,light)
    if(g.level>0)spill(g,u,-9.638,6.319,.43)
  }
  if(g.level<1)return
  for(let j=0;j<13;j++){
    const u=(j-6)*3.611
    g.box(u,ceiling-.129,-6.547,.112,.167,12.679,alloy)
    for(const v of [-1.437,-4.266,-7.145]){
      g.rod([u,ceiling-.398,v],[u,ceiling-.054,v],.147,slate,6)
      g.rod([u,ceiling-.408,v],[u,ceiling-.397,v],.11,light,6)
    }
  }
}

export function arcade(batch,p){
  const g=batch.facade(p),h=batch.towers.facade(p)
  const half=Math.hypot(68.375,12)/2
  const {ceiling}=p
  g.wall(-half,-6.631,half,0,0,slate)
  let a=-half
  for(const entry of p.entries){
    const {u,door}=entry
    incline(batch.facade(entry),entry)
    storefront(g,h,a,u-door)
    g.box(u,3.981,.082,door*2,.137,.784,alloy)
    for(const s of sides){
      const x=u+s*door
      g.box(x,.009,0,.269,4.241,.42,slate)
      g.box(x,.115,.225,.073,3.786,.049,light)
    }
    a=u+door
  }
  storefront(g,h,a,half)
  g.box(0,4.116,0,2*half,ceiling-4.116,.526,slate)
  g.box(0,4.129,.797,2*half,.261,1.912,alloy)
  g.box(0,4.111,1.768,2*half,.067,.082,light)
  g.box(-.834,4.311,1.727,6.713,1.402,.174,shadow)
  g.wall(-3.859,4.407,2.191,5.651,1.82,board('vanzhong',1.766))
  hall(g,p)
}
