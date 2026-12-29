import {paint} from '../../heritage/finishes.js'
import {paper,west} from '../print.js'

const steel=paint(0xb2b7b2,.22,0,.722)
const frame=paint(0x534f45,.175,0,.451)
const tap=paint(0xdab578,.284,0,.697)
const head=paint(0xffedd7,2.27)
const tyre=paint(0x242424,.159,0,.18)
const edge=paint(0x424445,.112,0,.317)
const red=paint(0x993734,.171,0,.36)
const dune=paint(0xb28b65,.21,paper.plank,.43)
const wood=paint(0x745643,.248,paper.plank,.179)
const glass=paint(0x96a7ab,.54,west.glazing,.69)
const shadow=paint(0x302624,.136)
const stock=paint(0xd7b187,1.16,paper.window+2,.29)
const cool=paint(0x416581,.155,0,.484)
const ivory=paint(0xffead2,.74,0,.109)

// Spare tyres on hooks with daylight through the centre and a pale
// size band on the shoulder. The middle wheel carries a rim and spokes.
function spare(g,x,y,r,wheel){
  const n=16
  const point=(i,k,z)=>[x+r*k*Math.cos(i*2*Math.PI/n),y+r*k*Math.sin(i*2*Math.PI/n),z]
  for(let i=0;i<n;i++){
    const j=i+1
    g.quad(tyre,point(i,1,.139),point(j,1,.139),point(j,1,.202),point(i,1,.202))
    g.quad(i===11?ivory:tyre,point(i,1,.202),point(j,1,.202),point(j,.836,.212),point(i,.836,.212))
    g.quad(wheel?steel:edge,point(i,.836,.212),point(j,.836,.212),point(j,.813,.139),point(i,.813,.139))
    if(wheel&&i%2===0)g.rod([x,y,.192],point(i,.84,.17),.005,steel,3,.005,false)
  }
  g.rod([x,y+r*.889,.239],[x,y+r*.889,.081],.014,steel,4)
  if(wheel)g.rod([x,y,.114],[x,y,.248],.053,steel,8,.028)
}

function bench(g,a,b){
  const w=b-a,x=(a+b)/2
  g.box(x,.068,.151,w,.746,.267,red)
  g.box(x,.814,.17,w+.052,.066,.304,steel)
  const bins=[cool,red,tap,edge]
  const n=Math.max(1,Math.floor(w/.682))
  for(let i=0;i<n;i++){
    const u=a+w*(i+.5)/n,d=w/n
    for(let j=0;j<3;j++){
      const y=.121+j*.223
      g.wall(u-d*.46,y,u+d*.46,y+.196,.291,tyre)
      g.wall(u-d*.452,y+.008,u+d*.452,y+.172,.296,j===2?edge:red)
      g.wall(u-.079,y+.134,u+.079,y+.186,.309,steel)
    }
    spare(g,u,1.635,Math.min(.311,d*.451),i===Math.floor(n/2))
    for(let j=0;j<3;j++){
      const t=u+(j-1)*.136,h=.134+.054*((i+j)%3)
      g.box(t,.88,.166,.103,h,.115,bins[(i+j)%4])
      g.box(t,.88+h,.166,.059,.044,.066,tyre)
      g.wall(t-.046,.91,t+.046,.97,.227,ivory)
      g.wall(t-.024,.923,t+.035,.939,.231,cool)
    }
  }
}

function cabinet(g,a,b){
  const x=(a+b)/2,w=b-a
  g.box(x,.079,.142,w,.637,.24,wood)
  for(const h of [.72,1.143,1.566]){
    g.box(x,h,.168,w,.036,.236,dune)
    g.wall(a+.056,h-.012,b-.067,h+.004,.266,head)
    for(let i=0;i<4;i++){
      const u=a+(i+.5)*w/4
      g.rod([u,h+.036,.164],[u,h+.204,.164],.069,i%2?ivory:tap,8)
      g.rod([u,h+.201,.164],[u,h+.24,.164],.073,wood,8)
      g.wall(u-.038,h+.097,u+.038,h+.16,.235,red)
    }
  }
  for(const u of [a,x,b])g.box(u,.712,.277,.029,1.32,.035,frame)
}

// Set the display back into the existing 334 mm threshold. The partly
// retracted door slides beside it, below a separate transom and shutter.
export function service(g,s,h,near){
  const {w,bay,name}=s
  const cut=w-Math.min(1.15,w*.871),lintel=Math.min(h-.34,2.183)
  g.wall(-w,-.19,w,h,.017,shadow)
  g.wall(-w,.118,cut,lintel,.041,bay?stock:glass,[.01,0,1,.5])
  g.wall(cut,.079,w,lintel,.063,bay?glass:stock,[0,0,.6,.5])
  g.wall(-w,lintel,w,h,.142,paint(0xa59f94,.261,paper.shutter,.416),[0,0,1,.297])
  if(g.level<2)return
  const finish=bay?tap:frame
  for(const x of [-w,cut,w])near.box(x,-.09,.186,.081,h+.11,.213,finish)
  near.box(0,lintel,.193,2*w,.079,.173,finish)
  near.box(0,-.104,.162,2*w,.179,.319,edge)
  near.box(0,lintel-.067,.16,1.67*w,.048,.051,head)
  const a=-w+.078,b=cut-.073
  if(bay)cabinet(near,a,b)
  else bench(near,a,b)
  const left=cut+(w-cut)*(bay?.19:.6)
  near.wall(left,.083,w-.04,lintel-.064,.211,glass,[0,0,.37,.492])
  near.box(left,.083,.214,.043,lintel-.14,.075,steel)
  near.wall(left,.089,w-.035,.477,.248,finish)
  near.rod([left+.093,.845,.291],[left+.093,1.324,.291],.022,steel,5)
  for(const y of [.879,1.291])near.rod([left+.093,y,.214],[left+.093,y,.287],.016,steel,4)
  const sign=west.boards.get(name),r=w-.079
  near.wall(left+.037,1.437,r,1.437+(r-left)*.31,.22,paint(0xffffff,.545,sign.layer,.262),sign.uv)
}

// A serving hatch fits the same threshold as a window when a pavement
// counter would block the shoulder. Keep everything behind the shutter.
export function hatch(g,s,l,r,opening){
  const {kind,seed}=s
  if(kind==='house'||kind==='craft'||s.work||s.counter||seed%4===0)return
  const w=Math.min(1.091,r-l-.129)
  if(w<.772)return
  const x=opening>0?r-w*.5-.069:l+w*.5+.069
  const z=.256
  g.box(x,.847,z,w,.044,.151,steel)
  for(const u of [x-.31,x+.31])g.wall(u-.019,.717,u+.019,.848,.307,frame)
  g.wall(x-w*.449,.813,x+w*.449,.831,.292,head)
  if(kind==='juice'){
    const drinks=[red,tap,ivory,cool]
    for(let j=0;j<5;j++){
      const u=x+(j-2)*.125,y=.891+.021*((seed+j)%3)
      g.rod([u,.891,z],[u,y+.148,z],.038,drinks[(seed+j)%4],7,.051,false)
      g.rod([u,y+.148,z],[u,y+.176,z],.055,ivory,7)
      g.wall(u-.025,.941,u+.025,1.006,.306,ivory)
      g.wall(u-.012,.955,u+.015,.979,.311,red)
    }
    return
  }
  if(kind==='steam'){
    for(let i=0;i<2;i++){
      const a=x-.197+i*.269,n=i?2:4
      for(let j=0;j<n;j++){
        const y=.891+j*.073
        g.rod([a,y,.216],[a,y+.069,.216],.11,dune,9,.111,false)
        g.wall(a-.058,y+.049,a+.058,y+.065,.329,tap)
      }
      g.rod([a,.891+n*.073,.216],[a,.943+n*.073,.216],.111,dune,9,.071)
    }
  }else{
    for(let k=0;k<2;k++){
      const u=x-.215+k*.188,n=2+(seed+k*2)%4
      for(let j=0;j<n;j++){
        const y=.891+j*.039
        g.rod([u,y,z],[u,y+.062,z],.044,ivory,8,.076,j===n-1)
        g.wall(u-.041,y+.047,u+.041,y+.056,.328,cool)
      }
    }
  }
  g.rod([x+.282,.891,z],[x+.282,1.012,z],.049,red,7,.055)
  for(let k=0;k<5;k++){
    g.rod([x+.282,.995,z],[x+.242+.019*k,1.126+(k%2)*.026,z],.005,tap,3,.005,false)
  }
}
