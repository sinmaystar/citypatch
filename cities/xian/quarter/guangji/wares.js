import {paint} from '../../heritage/finishes.js'
import {paper,guangji} from '../print.js'

const {round,min,max}=Math
const fruit=paint(0xffffff,.724,guangji.goods,.089,1)
const seal=paint(0xffffff,.428,guangji.goods,.336,1)
const steel=paint(0xc1c3c2,.35,0,.716)
const black=paint(0x343433,.172,0,.397)
const basket=paint(0xbb9161,.472,paper.plank,.229,1)
const box=paint(0x724427,.271,paper.plank,.152)
const dark=paint(0x1f2a25,.131,0,.231)
const tray=paint(0xf5f1e6,.716,0,.29,1)
const blue=paint(0x235b84,.583,0,.513,1)
const red=paint(0xc5322f,.564,0,.273,1)
const lamp=paint(0xeef5ed,1.583,0,.416,1)
const wrapped=paint(0xb85f53,.465,paper.plank,.188,1)
const loose=[0xd64925,0x95b13a,0xee991b,0xa16573].map(c=>paint(c,.619,0,.184,1))
const cream=paint(0xefe1ce,.523,0,.19,1)
const spice=paint(0x74271f,.538,paper.canvas,.146,1)
const cloth=[0x6d7c8c,0xc08589,0xa38f68,0x507b6d,0xd8c5ac,0x404757].map(c=>paint(c,.46,paper.canvas,.118,1))

// Sloping trays bring the loose produce up to the front glass.
// Wooden racks and mixed bins break the rows on the older stalls.
function bins(g,a,b,kind,seed){
  const dry=kind==='dried'
  const v=kind==='fruit'?1:dry?0:2
  const n=max(2,round((b-a)/(dry?.694:.847)))
  const centre=(a+b)/2
  g.wall(a,.092,b,2.11,.116,dark)
  g.box(centre,.084,.176,b-a,.329,.205,box)
  for(let j=0;j<3;j++){
    const h=.398+j*.541
    const cells=j===1&&n>3?n-1:n,w=(b-a)/cells
    g.box(centre,h,.203,b-a,.153,.239,dry?box:dark)
    for(let i=0;i<cells;i++){
      const k=(i*(j%2?3:1)+j*3+seed)%4
      const x=a+w*i,l=x+.022,r=x+w-.023
      const u=k*.25+.009,t=v*.1875+.009
      const top=h+.419+((i+seed)%3)*.026
      g.quad(fruit,[l,h+.107,.289],[r,h+.107,.289],[r,top,.136],[l,top,.136],
        [u,-t-.168,u+.232,-t],[.998,1.086,1.26,1.334])
      g.box(x+.019,h+.082,.175,.037,top-h-.081,.114,basket)
      g.wall(l,h+.044,r,h+.143,.329,dry?basket:box)
      if(kind==='fruit'&&(i+j)%3!==1){
        for(let f=1;f<=4;f++){
          const u=x+f*w/5,h0=h+.17+.033*((f+i+j)%2)
          g.rod([u,h0-.022,.241],[u,h0+.021,.241],.072,loose[k],6,.058)
          g.rod([u,h0+.021,.241],[u,h0+.056,.229],.058,loose[k],6,.029,false)
        }
      }
      if(!dry||(i+j)%3===2)continue
      const x0=x+w*.5
      g.wall(x0-.124,h+.037,x0+.124,h+.146,.336,seal,[u,-.853,u+.231,-.774])
    }
    g.box(centre,h+.492,.193,b-a,.023,.207,steel)
  }
}

function cooler(g,a,b,kind,seed){
  const dairy=kind==='milk'
  const n=max(1,round((b-a)/1.109)),w=(b-a)/n
  const edge=dairy?blue:seed%3?red:steel
  g.wall(a,.117,b,2.154,.159,dark)
  g.box((a+b)/2,.118,.211,b-a,.246,.198,edge)
  for(let i=0;i<n;i++){
    const x=a+i*w
    for(let j=0;j<5;j++){
      const y=.388+.303*j
      const u=dairy||(seed+i+j)%3===0?.507:.006
      const inset=(i+7*j+seed)%5===1?.179:.043
      const t=dairy&&j%2===0?.254:.289
      g.wall(x+inset,y+.017,x+w-.043,y+t,.193,seal,[u,-.757,u+.486,-.572])
      if(inset>.1&&dairy)g.wall(x+.076,y+.012,x+.162,y+.128,.206,cream)
      g.box(x+w*.5,y,.213,w-.041,.041,.106,tray)
      g.box(x+w*.5,y+.008,.276,w-.216,.031,.018,steel)
    }
    g.box(x+.025,.186,.226,.066,1.964,.128,edge)
    g.box(x+.099,.829,.283,.053,.502,.069,steel)
    g.box(x+w*.5,1.907,.216,w-.021,.042,.135,lamp)
    if(dairy)g.wall(x+.125,1.969,x+w-.124,2.14,.241,seal,[.375,-.991,.992,-.876])
  }
  g.box(b-.027,.186,.226,.064,1.964,.128,edge)
}

function butcher(g,a,b,seed){
  const x=(a+b)/2
  g.box(x,.167,.2,b-a,.624,.253,steel)
  g.box(x,.795,.216,b-a,.087,.18,tray)
  g.box(x,1.039,.18,b-a,.327,.173,wrapped)
  g.wall(a,.863,b,1.078,.283,cream)
  g.box(x,1.352,.176,b-a,.084,.225,steel)
  g.rod([a,2.105,.21],[b,2.105,.21],.026,black,5)
  g.wall(a+.123,1.619,a+.543,1.788,.232,seal,[.007,-.988,.351,-.876])
  const n=round((b-a-.644)/.391)
  for(let j=0;j<n;j++){
    const u=b-.246-j*.391
    const y=1.46+.069*((j+seed)%4)
    const x=u+(j%2?.047:-.031),width=.097+.013*(j%3)
    g.rod([x,2.09,.21],[x,1.934,.21],.011,steel,5)
    g.rod([u,y,.204],[x,1.978,.202],width,j%3?wrapped:spice,6,.058)
    g.rod([u-.048,y+.033,.289],[x-.028,1.881,.268],.021,cream,4,.011,false)
    g.box(u,1.078,.223,.244,.153,.151,j%3?wrapped:red)
  }
}

function tailor(g,a,b,seed){
  const n=max(2,round((b-a)/.299)),pitch=(b-a)/n
  g.box((a+b)/2,.088,.209,b-a,.332,.197,box)
  g.box((a+b)/2,2.037,.196,b-a,.06,.164,steel)
  for(let i=0;i<n;i++){
    const x=a+pitch*(i+.5),index=(seed+5*i)%6
    const r=min(.105,pitch*.412),h=1.441+((i+index*3)%5)*.123
    g.rod([x,.42,.209],[x,h,.209],r,cloth[index],6)
    g.rod([x,h,.209],[x,h+.065,.209],.043,basket,5)
    g.wall(x-r*.532,.764,x+r*.532,.913,.319,tray)
  }
}

function mobiles(g,a,b,seed){
  g.wall(a,.17,b,2.071,.135,tray)
  const n=max(1,round((b-a)/.288)),w=(b-a)/n
  for(let j=0;j<4;j++){
    const y=.386+.391*j
    for(let i=0;i<n;i++){
      const u=a+(i+.5)*w
      g.box(u,y,.212,.14,.245,.067,black)
      g.wall(u-.059,y+.023,u+.059,y+.223,.251,cloth[(seed+3*j+i)%6])
      g.wall(u-.033,y-.021,u+.033,y+.018,.274,red)
    }
    g.box((a+b)*.5,y-.042,.186,b-a,.043,.151,steel)
  }
}

export function wares(g,s,a,b){
  const kind=s.window
  if(kind==='fruit'||kind==='spice'||kind==='dried')bins(g,a,b,kind,s.seed)
  else if(kind==='milk'||kind==='drinks')cooler(g,a,b,kind,s.seed)
  else if(kind==='tailor')tailor(g,a,b,s.seed)
  else if(kind==='butcher')butcher(g,a,b,s.seed)
  else if(kind==='phones')mobiles(g,a,b,s.seed)
}
