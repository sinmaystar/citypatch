import {wares} from './wares.js'
import {paint} from '../../heritage/finishes.js'
import {guangji,paper,west} from '../print.js'

const {max,min}=Math
const steel=paint(0x9a9e9c,.231,0,.733)
const brass=paint(0xc7a776,.194,0,.656)
const glaze=paint(0x56748a,.511,west.glazing,.675,1)
const wood=paint(0x683727,.191,0,.164)
const dark=paint(0x272f36,.144,0,.362)
const black=paint(0x2f2622,.314,0,.13)
const green=paint(0x297764,.622,0,.079,1)
const red=paint(0xbd342b,.573,0,.084,1)
const blue=paint(0x244776,.621,0,.39,1)
const cream=paint(0xf1ebe0,.615,0,.123,1)
const white=paint(0xd6dde1,.776,0,.142,1)
const light=paint(0xf7fff5,2.274,0,.012,1)
const glass=paint(0x9aafb5,.736,west.glazing,.539,1)
const tile=paint(0xf3eeea,.536,west.tile,.146)
const carton=paint(0xb59870,.298,paper.plank,.08)
const sign=paint(0x2e527f,.575,0,.381)

// Two enamel figures above split doors, with open louvers and a
// ribbed lower kick panel. Their sign and lamps stay on overnight.
function facilities(g,near,w,h){
  g.wall(-w,-.119,w,h,.03,tile,[0,-1,w,0])
  g.wall(-w,-.154,w,.849,.043,sign)
  const width=min(.677,w*.401),t=min(2.41,h-.197)
  for(const dir of [-1,1]){
    const x=dir*w*.49
    g.wall(x-width,.014,x+width,t,.082,dark)
    g.wall(x-width+.063,.066,x+width-.063,t-.074,.12,steel)
    g.box(x,t+.032,.178,width*2+.072,.075,.317,cream)
    if(g.level!==2)continue
    near.box(x,t+.028,.236,width*1.117,.026,.086,light)
    near.wall(x-width+.111,.326,x+width-.111,.719,.151,steel)
    near.wall(x-width+.106,1.857,x+width-.106,t-.143,.15,dark)
    for(let y=1.891;y<t-.142;y+=.069)near.wall(x-width+.103,y,x+width-.103,y+.021,.177,steel)
    near.box(x+dir*(width-.153),.834,.21,.036,.388,.054,dark)
    near.wall(x-.221,1.229,x+.221,1.754,.172,sign)
    near.rod([x,1.628,.181],[x,1.628,.202],.048,cream,9)
    for(const s of [-1,1]){
      near.rod([x+s*.028,1.469,.192],[x+s*.028,1.294,.192],.016,cream,4)
      near.rod([x+s*.062,1.55,.192],[x+s*.098,1.418,.192],.013,cream,4)
    }
    const r=dir<0?.047:.079
    near.quad(cream,[x-r,1.385,.195],[x+r,1.385,.195],[x+.038,1.558,.195],[x-.038,1.558,.195])
  }
}

function dispensary(g,a,b,y){
  const w=b-a,x=(a+b)/2
  const colors=[white,cream,green,white,blue,red]
  g.box(x,.201,.177,w,.655,.174,white)
  g.box(x,.267,.241,w,.108,.055,green)
  const n=max(4,Math.round(w/.207))
  for(let j=0;j<3;j++){
    const h=.861+j*.287
    g.box(x,h,.194,w,.042,.207,cream)
    for(let i=0;i<n;i++){
      const u=a+(i+.5)*w/n,c=colors[(j*5+Math.floor(i/2))%6]
      const width=w/n*.897,height=.17+(i+j)%3*.022
      g.wall(u-width/2,h+.041,u+width/2,h+.041+height,.267,c)
      g.wall(u-width*.42,h+.077,u+width*.42,h+.108,.272,c===white?green:white)
    }
  }
  const t=y-.333
  g.wall(x-.081,t-.242,x+.081,t+.242,.239,green)
  for(const s of [-1,1])g.wall(x+s*.081,t-.081,x+s*.242,t+.081,.239,green)
}

function salon(g,a,y){
  // Diagonal bands wrap a glazed cylinder. It is captive between
  // its two chrome caps and has two supports anchored to the pier.
  const x=a+.174,z=.192,r=.112
  for(const v of [y,y+.764]){
    g.box(x,v,.116,.102,.086,.224,steel)
    g.rod([x,v,z],[x,v+.078,z],r+.01,steel,8)
  }
  for(let i=0;i<12;i++){
    const p=(j,t)=>[x+r*Math.cos(j*Math.PI/6),t,z+r*Math.sin(j*Math.PI/6)]
    for(let k=-4;k<9;k++){
      const top=(j,d)=>min(y+.765,max(y+.074,y+.074+(j/4+k+d)*.088))
      const u=top(i,0),v=top(i+1,1)
      if(v<=y+.074||u>=y+.765)continue
      g.quad([red,cream,blue][(k+6)%3],p(i,u),p(i+1,top(i+1,0)),p(i+1,v),p(i,top(i,1)))
    }
  }
}

function cafe(g,a,b,y){
  const x=(a+b)*.5
  g.wall(a,.051,b,.957,.149,blue)
  g.box(x,.957,.197,b-a,.08,.244,cream)
  const d=min(.86,(b-a)*.45)
  // Espresso unit, two spouts and towers of blue takeaway cups.
  g.box(x,1.039,.183,d,.471,.181,dark)
  g.box(x,1.217,.242,d-.09,.211,.093,steel)
  g.box(x,1.062,.267,d-.087,.029,.054,steel)
  for(const u of [x-.18,x+.18]){
    g.rod([u,1.188,.251],[u,1.227,.251],.043,dark,7)
    g.rod([u,1.088,.264],[u,1.172,.264],.038,cream,7,.044)
  }
  for(const dir of [-1,1]){
    for(let j=0;j<3;j++){
      const u=x+dir*(.559+j*.108)
      if(u<a+.083||u>b-.083)continue
      const top=1.249+j*.066
      g.rod([u,1.037,.244],[u,top,.244],.035,blue,8,.044)
      for(let h=top;h>1.123;h-=.036)g.rod([u,h,.244],[u,h+.011,.244],.046,white,8,.046,false)
    }
  }
  g.wall(x-.577,y-.496,x+.577,y,.102,dark)
  for(let i=0;i<6;i++){
    const h=y-.08-.062*i
    for(const u of [x-.464,x+.049]){
      g.wall(u,h,u+.264-i%3*.041,h+.019,.115,cream)
      g.wall(u+.305,h,u+.387,h+.018,.115,steel)
    }
  }
}

function fittings(g,a,b){
  const x=(a+b)/2
  const hooks=paint(0xf5ebd6,.782,guangji.tools,.33,1)
  g.wall(a,.824,b,2.057,.183,hooks,[.019,-.991,.981,-.514])
  g.box(x,.062,.138,b-a,.679,.121,carton)
  g.box(x,.742,.184,b-a,.072,.196,steel)
  for(let j=0;j<7;j++){
    const u=a+.111+j*.078
    const t=1.436+.109*(j%3)
    g.rod([u,.806,.251],[u,t,.251],.032,j%3?cream:green,7,.032)
    g.rod([u,t-.047,.251],[u,t+.019,.251],.036,steel,7)
  }
}

function shoes(g,a,b){
  const n=max(2,Math.floor((b-a)/.431)),step=(b-a)/n
  const leather=[black,red,brass,dark,cream,wood]
  g.wall(a,.136,b,2.132,.163,cream)
  for(let j=0;j<4;j++){
    const h=.716+.335*j
    g.box((a+b)/2,h,.194,b-a,.037,.244,wood)
    for(let i=0;i<n;i++){
      const p=leather[(i+2*j)%leather.length]
      const u=a+(i+.5)*step
      g.box(u,h+.038,.232,.267,.028,.103,steel)
      g.box(u-.044,h+.063,.232,.174,.089,.099,p)
      g.box(u+.084,h+.063,.232,.089,.048,.102,p)
      for(let k=0;k<3;k++)g.wall(u-.039+k*.026,h+.122,u-.032+k*.026,h+.15,.284,cream)
    }
  }
}

export function frontage(g,s,h,near){
  const {w,window}=s
  if(window==='wc')return facilities(g,near,w,h)
  const clinic=window==='clinic'||window==='pharmacy'
  const edge=window==='coffee'?blue:clinic?white:window==='hotel'?brass:dark
  const l=-w+.075,b=w-.076,d=min(1.236,.86*w),a=l+d
  const t=min(h-.313,2.316)
  const texture=clinic?tile:window==='coffee'||window==='hotel'?glaze:glass
  g.wall(-w,-.13,w,h,.053,dark)
  g.wall(l,.023,a,t,.137,glaze,[.006,.002,.496,.5])
  g.wall(a,.024,b,t,.086,texture,[0,0,(b-a)*.427,.5])
  g.wall(l,t,b,h,.099,texture,[0,.129,1,.31])
  g.wall(a,.031,b,.361,.167,edge)
  g.box(0,t,.166,2*w,.083,.195,edge)
  for(const u of [l,a,b])g.box(u,-.094,.183,.108,h+.119,.142,edge)
  if(g.level!==2)return
  near.box(0,-.092,.182,w*2,.172,.321,steel)
  near.box(0,t-.082,.127,w*1.522,.04,.069,light)
  near.box(a-.16,.716,.246,.034,.749,.056,steel)
  for(const y of [.746,1.429])near.rod([a-.16,y,.108],[a-.16,y,.246],.013,steel,5)
  near.wall(l,.085,a,.343,.144,edge)
  const left=a+.074,r=b-.078
  if(clinic)dispensary(near,left,r,t)
  else if(window==='coffee')cafe(near,left,r,t-.174)
  else if(window==='tools')fittings(near,left,r)
  else if(window==='shoes')shoes(near,left,r)
  else if(window==='hair')salon(near,left,1.261)
  else if(window==='hotel'){
    near.wall(left,.14,r,.991,.189,wood)
    near.box((left+r)/2,.989,.209,r-left,.061,.221,brass)
    near.box(r-.518,1.052,.182,.479,.287,.115,dark)
    near.rod([left+.335,1.054,.216],[left+.335,1.131,.216],.085,brass,8,.038)
    near.rod([left+.335,1.132,.216],[left+.335,1.186,.216],.016,brass,7)
    const panel=guangji.boards.get(s.name)
    near.wall(left+.162,1.616,r-.172,2.081,.147,paint(0xffffff,1.117,panel.layer,.111,1),panel.uv)
  }else if(r-left>.518)wares(near,s,left,r)
}
