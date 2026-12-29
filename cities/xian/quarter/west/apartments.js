import {paint} from '../../heritage/finishes.js'
import {position} from '../../heritage/layout.js'
import {side,turn} from '../../zhonglou/architecture.js'
import {west,paper} from '../print.js'
import signs from './signs.json' with {type:'json'}
import {compressor} from './hardware.js'

const {abs,max,round}=Math
const white=paint(0xdddeda,.192,west.stucco,.098)
const concrete=paint(0xb5b0a8,.19,west.stucco,.22)
const eave=paint(0x474748,.21,paper.eave,.23)
const steel=paint(0x9e998e,.221,0,.581)
const grey=paint(0x48484c,.128,0,.279)
const gable=paint(0x606873,.245,west.stucco,.091)
const claret=paint(0x715d62,.275,0,.277)
const rose=paint(0x9a625e,.218,0,.28)
const base=paint(0x512d2b,.178,0,.336)
const trim=paint(0xdccdb0,.37,0,.589)
const brass=paint(0xa18455,.39,0,.702)
const door=paint(0x252226,.144,0,.32)
const window=paint(0x94a4af,.317,west.glazing,.517)
// The exposed residential balconies pick up the sky. Recessed street
// glazing below the projecting eaves is darker, with occasional lit bays.
const upper=paint(0xd8d3e7,.317,west.glazing,.719)
const galleryPane=paint(0x738194,.221,west.glazing,.41)
const lit=paint(0xbcb29c,.897,west.glazing,.551)
const reflection=paint(0x384654,.172,0,.812)
const grille=paint(0x574e45,.17,0,.178)
const red=paint(0xc32c24,.968,0,.287)
const bulb=paint(0xffdfac,1.8,0,.298,1)
const curtain=paint(0x686463,.222,paper.shutter,.18,2)

function canopy(g,h,depth,w){
  g.wall(-w,h-.316,w,h+.011,depth,grey)
  if(g.level<0)return
  g.quad(eave,[-w,h+.424,0],[w,h+.424,0],[w,h,depth],[-w,h,depth],[0,0,w*1.12,1])
  g.floor(-w,depth,w,0,h-.298,base)
  g.wall(-w,h-.263,w,h-.216,depth+.014,brass)
  if(g.level===0)return
  for(const x of [-w,w]){
    g.quad(grey,[x,h-.311,0],[x,h-.311,depth],[x,h,depth],[x,h+.424,0])
  }
}

function parapet(g,h,w){
  const half=w/2
  canopy(g,h,.956,half+.38)
  if(g.level<0)return
  for(const dir of [-1,1]){
    const x=dir*(half-.164)
    g.box(x,h-3.67,.218,.589,4.271,.74,gable)
    g.box(x,h+.417,.185,.813,.309,.982,grey)
    g.box(x,h+.635,.21,.952,.169,1.084,eave)
    g.box(x,h+.834,.239,.747,.078,.871,gable)
    if(g.level===2){
      g.rod([x,h+.724,.691],[x,h+1.216,.849],.124,eave,5,.053)
      g.rod([x,h+.783,.642],[x,h+.966,.249],.103,grey,5,.058)
    }
  }
}

// Enclosed apartment balconies have sliding panes above a solid red
// parapet. Shallow cages and condenser brackets occupy the side bays.
function balcony(g,near,x,w,y,h,seed,side){
  const a=x-w/2+.066,b=x+w/2-.066
  const sill=y+.937,top=y+h-.319
  const glass=seed%7===1?lit:upper
  const v=side?.154:.423
  g.wall(a,sill,b,top,v,glass,[0,-.497,1,0],[.93,.881,.63,.65])
  g.wall(a,y,b,sill,v,side?white:claret)
  if(g.level<1)return
  g.box(x,sill-.098,v*.52,w-.057,.147,v+.133,base)
  g.box(x,top,v*.52,w-.039,.307,v+.177,side?white:claret)
  if(side&&g.level===2&&seed%3!==1)compressor(g,x+w*.162,y+.176,.168)
  if(!near)return
  for(const u of [a,b]){
    near.quad(gable,[u,y,0],[u,y,v],[u,top,v],[u,top,0])
  }
  const bars=round(w/.146)
  if(!side){
    near.wall(a,sill+.175,b,sill+.218,v+.126,grille)
    near.wall(a,top-.174,b,top-.132,v+.126,grille)
    for(let i=1;i<bars;i++){
      const u=a+(b-a)*i/bars
      near.wall(u-.012,sill+.057,u+.012,top-.038,v+.142,grille)
    }
  }
}

function range(g,h,lo,w,index,east){
  const a=-w/2,b=w/2,rise=h-lo
  const span=east?4:5,step=rise/span
  const bays=east?4:max(2,round(w/4.3))
  const width=(w-1.19)/bays
  const color=east?claret:rose
  g.wall(a,lo,b,h,.016,color)
  if(g.level<0)return
  for(let k=0;k<span;k++){
    const y=lo+step*k
    if(!east){
      g.wall(a+.36,y+.762,b-.36,y+step-.493,.074,k%3===1?window:lit,[0,0,bays,.5])
      if(g.level>=1){
        g.box(0,y+.071,.21,w+.044,.723,.539,rose)
        g.box(0,y+.713,.31,w+.118,.094,.736,base)
      }
      continue
    }
    for(let i=0;i<bays;i++){
      const x=a+.595+(i+.5)*width
      const t=(index*7+k*3+i)%11
      balcony(g,g.level===2?g:null,x,width,y,step,t,i===0||i+1===bays)
    }
  }
  for(let j=0;j<=bays;j++){
    const x=a+.595+j*width,edge=j===0||j===bays
    const shade=east&&edge?gable:color
    if(g.level>0)g.box(x,lo,.212,edge?.514:.283,rise,.644,shade)
    else g.wall(x-.184,lo,x+.184,h,.498,shade)
  }
}

// West Street's corner bays rise above the rest of the western block.
function tower(batch,home){
  const {row,h,pts:p,y}=home
  const east=row==='east'
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
    const g=side(batch,y,p[j],p[j+1],p[i],p[i+1]),w=g.span
    const a=-w/2,b=w/2
    const front=p[i]<p[j]-2&&abs(p[i+1]-p[j+1])<2.7
    const exposed=front&&(!east||p[i+1]<37)
    const lo=home.podium.h
    g.wall(a,-1.57,b,h,0,white,[0,0,w/3.7,h/3.7],[.61,.599,.987,.984])
    if(exposed){
      range(g,h,lo,w,i/2,east)
      if(east)parapet(g,h,w)
      else canopy(g,h,.97,w*.5)
    }else if(w>2.71&&batch.level>=0){
      const n=max(1,round(w/4.7))
      const first=front?lo:3.6
      const floors=round((h-first)/3.39)
      const span=(w-.27)/n
      for(let k=0;k<floors;k++){
        const y=first+(k+.25)*(h-first)/floors
        for(let i=0;i<n;i++){
          const x=a+.135+span*(i+.5),r=span*.268
          g.wall(x-r,y,x+r,y+1.692,.046,window,[0,-.5,1,0])
          if(front&&east&&batch.level>=1){
            g.box(x,y-.264,.317,r*2+.567,.278,.757,concrete)
            g.wall(x-r,y+.296,x+r,y+.391,.69,grey)
            g.wall(x-.061,y,x+.061,y+1.661,.142,steel)
          }
        }
      }
    }
  }
}

function corner(batch,home,{pts:p,h}){
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
    const g=side(batch,home.y,p[j],p[j+1],p[i],p[i+1])
    const w=g.span,half=w/2
    g.wall(-half,home.h,half,h,0,white)
    if(g.level<0)continue
    g.wall(-half,home.h+.08,half,home.h+.224,.045,claret)
    for(let k=0;k<5;k++){
      const x=w*((k+.5)/5-.5)
      g.wall(x-.661,home.h+.475,x+.661,h-.748,.061,door)
      g.wall(x-.524,home.h+.573,x+.524,h-.841,.087,window,[0,0,.392,.5])
    }
    canopy(g,h,1.87,half+1.87)
    if(g.level>0)g.box(0,h-.348,.157,w,.331,.446,claret)
  }
}

// Vestibules sit behind the sliding doors. Keep the posters and the
// cash-machine light below the rolling shutter when the shops close.
function vestibule(g,w,bottom,bank,atm){
  const inside=paint(0xd9dad9,1.077,paper.window+2,.666)
  for(const dir of [-1,1]){
    const c=dir*(w+.874)/2,r=(w-1.292)/2
    g.wall(c-r,bottom+.067,c+r,2.329,.199,inside)
    g.wall(c-r,bottom+.92,c+r,bottom+1.037,.241,bank?red:brass)
    g.box(c,bottom,.194,2*r,.21,.071,grey)
    for(const x of [c-r,c+r])g.box(x,bottom,.203,.057,2.32-bottom,.086,bank?steel:brass)
    if(dir<0){
      g.box(c,bottom+.758,.233,.757,.974,.054,bank?steel:trim)
      g.wall(c-.342,bottom+.802,c+.342,bottom+1.683,.262,bank?red:window)
      g.wall(c-.26,bottom+1.4,c+.26,bottom+1.51,.268,trim)
      for(let i=0;i<5;i++){
        const t=bottom+.959+i*.067
        g.wall(c-.233,t,c+.121+(i%3)*.046,t+.025,.269,white)
      }
    }else if(atm){
      g.box(c,bottom,.223,1.14,2.227,.237,concrete)
      g.wall(c-.55,bottom+1.949,c+.55,bottom+2.17,.348,red)
      g.wall(c-.386,bottom+.416,c+.386,bottom+1.907,.351,door)
      g.box(c,bottom+.828,.396,.643,.728,.102,grey)
      g.wall(c-.24,bottom+1.094,c+.109,bottom+1.449,.453,paint(0x80bece,1.48,0,.569,1))
      g.wall(c-.207,bottom+1.279,c+.048,bottom+1.391,.459,white)
      g.box(c,bottom+.941,.459,.623,.061,.158,steel)
      g.wall(c+.167,bottom+1.203,c+.292,bottom+1.249,.462,red)
      g.box(c,bottom+1.683,.39,.912,.071,.212,concrete)
      g.wall(c-.364,bottom+1.647,c+.364,bottom+1.683,.478,bulb)
      g.wall(c-.261,bottom+.669,c+.261,bottom+.738,.362,steel)
      g.wall(c-.214,bottom+.689,c+.214,bottom+.718,.367,door)
      for(let j=0;j<4;j++){
        const u=c-.193+j*.064
        g.wall(u,bottom+1.138,u+.046,bottom+1.19,.459,trim)
        for(let k=0;k<3;k++){
          const z=.476+k*.034
          g.floor(u,z,u+.049,z+.025,bottom+1.009,concrete)
        }
      }
      for(const t of [-1,1])g.box(c+.341*t,bottom+.942,.433,.025,.577,.171,steel)
    }else if(bank){
      g.box(c,bottom+.172,.212,.861,.934,.136,steel)
      for(let j=0;j<3;j++){
        const u=c-.25+.231*j
        g.box(u,bottom+1.107,.218,.209,.176,.074,j===1?red:white)
        g.box(u,bottom+1.263,.218,.209,.128,.071,j===1?trim:concrete)
      }
    }
  }
}

function reception(g,w,bottom,names,index){
  const a=-w+.192,b=w-.192
  const bank=names[index]===signs.bank
  const hotel=names[index]===signs.hotel
  if(bank||hotel)vestibule(g,w,bottom,bank,bank&&names[index-1]!==names[index])
  else{
    const food=index%3===0
    const layer=food?paper.store:paper.window+(index%2)
    const trade=paint(0xfff4dc,1.38,layer,.496,1)
    for(const dir of [-1,1]){
      const c=dir*(w+.854)/2,r=(w-1.319)/2
      g.wall(c-r,bottom+.347,c+r,2.302,.194,trade,[0,0,1,1],[.734,.676,.926,.893])
      g.box(c,bottom+.127,.196,2*r,.232,.106,food?base:grey)
      g.box(c,bottom+.344,.205,2*r,.056,.131,steel)
      g.box(c,2.296,.2,2*r,.097,.133,brass)
      g.wall(c-r,2.286,c+r,2.314,.252,bulb)
      g.wall(c-.041,bottom+.378,c+.041,2.304,.207,steel)
    }
  }
  if(hotel){
    const tile=paint(0x363034,.237,west.stucco,.446)
    for(const x of [a+.129,b-.129]){
      g.box(x,bottom-.1,.254,.48,4.316-bottom,.622,tile)
      g.box(x,1.75,.579,.232,.679,.161,bulb)
    }
    canopy(g,4.06,1.715,w+.159)
    g.box(0,3.65,.982,w*1.734,.092,1.76,grey)
    g.wall(-w*.844,3.638,w*.844,3.687,1.864,brass)
  }
}

function shop(g,near,w,bottom,name,index,names){
  const a=-w+.16,b=w-.16
  const board=west.boards.get(name)
  const ink=paint(0xffffff,1.17,board.layer,.29,1)
  const top=3.827
  // A single fascia spans both entrances to the bank and the wider shops.
  if(names[index-1]!==name){
    const end=names[index+1]===name?b+2*w:b
    if(g.level>0){
      const w=end-a,c=(end+a)/2
      g.box(c,2.514,.384,w+.057,top-2.487,.493,grey)
    }
    if(end-a>9){
      // Extend the enamel background across both bays without distorting
      // the text in the middle. Keep the thin rule along both edges.
      const [,low,,high]=board.uv
      const c=(a+end)/2
      g.wall(a,2.537,c-3.16,top,.636,ink,[.013,low,.037,high])
      g.wall(c-3.16,2.537,c+3.16,top,.636,ink,[.037,low,.963,high])
      g.wall(c+3.16,2.537,end,top,.636,ink,[.963,low,.987,high])
    }else g.wall(a,2.537,end,top,.636,ink,board.uv)
  }
  g.wall(a,bottom-.371,b,2.534,.075,door)
  if(g.level<1)return
  g.wall(a+.14,bottom,b-.14,2.37,.172,reflection)
  g.box(0,2.414,.157,w*2-.34,.105,.53,trim)
  g.box(0,top,.181,w*2-.212,.166,.637,base)
  g.box(0,top+.077,.223,w*2-.173,.052,.673,white)
  for(const x of [-1,0,1])g.wall(x-.062,bottom-.09,x+.062,2.389,.209,brass)
  g.wall(-1,bottom,1,2.29,.217,window,[0,-.5,.5,0])
  g.wall(-.025,bottom,.025,2.38,.226,steel)
  g.wall(a,bottom-.09,b,2.389,.548,curtain)
  if(!near)return
  near.wall(a+.053,2.489,b-.053,2.536,.393,bulb)
  for(const x of [-.149,.149])near.box(x,bottom+.78,.265,.038,.57,.086,trim)
  near.box(0,bottom-.084,.196,w*2-.39,.136,.516,concrete)
  for(const x of [a,b])near.box(x,bottom-.081,.154,.198,top-bottom,.39,white)
  reception(near,w,bottom,names,index)
}

function gallery(batch,home,detail,lights){
  const {y,podium:{pts:p,h,names,bases}}=home
  const levels=home.row==='east'?3:2
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
    const g=side(batch,y,p[j],p[j+1],p[i],p[i+1]),w=g.span
    const a=-w/2,b=w/2
    g.wall(a,-1.68,b,h,0,base)
    if(batch.level<0||i===6)continue
    const bays=i===2?names.length:3,span=w/bays
    const step=(h-4.15)/levels
    canopy(g,h,1.084,w*.5+.214)
    canopy(g,7.94,.637,w*.5)
    for(let k=0;k<bays;k++){
      const x=(k+.5)*span-w*.5
      const m=turn(g,x,0),site=m.frame.site
      const half=span*.5
      if(i===2){
        const near=detail?.(site.x,site.z)?.facade(site)
        shop(m,near,half,bases[k],names[k],k,names)
        if(batch.level===2&&k%2===0){
          const [x,z]=position(m.frame,0,.7)
          lights.push({x,z,y:y+bases[k],r:5.15,k:2,gain:.63})
        }
      }else m.wall(-half+.273,0,half-.273,3.69,.015,window,[0,0,2,1])
      for(let j=0;j<levels;j++){
        const lo=4.27+j*step,top=lo+step-.414
        const ink=(j+k*3)%7===1?lit:galleryPane
        m.wall(-half+.115,lo+.137,half-.115,top,.063,ink,[0,-.495,2,0])
        if(batch.level===0)continue
        m.wall(-half,lo-.37,half,lo+.135,.171,j%2?claret:white)
        m.wall(-.087,lo-.36,.087,top,.198,white)
        m.wall(-half+.162,top-.649,half-.162,top-.583,.177,grey)
        m.wall(-half+.162,lo+.587,half-.162,lo+.663,.181,steel)
        for(const t of [-.5,.5])m.wall(t*half-.036,lo+.159,t*half+.036,top,.181,steel)
        m.box(0,lo+.052,.171,span,.127,.475,base)
        if(j===levels-1&&k%3===2)m.box(0,lo+.117,.36,span*.584,.49,.583,claret)
      }
      if(batch.level>0){
        const stone=k%3===2
        m.box(-half,-1.29,.175,stone?.472:.269,h+1.37,stone?.861:.583,stone?gable:claret)
        if(stone)m.box(-half,h-.071,.213,.674,.49,1.141,grey)
      }
    }
  }
}

export function apartments(batch,home,detail,lights){
  tower(batch,home)
  for(const bay of home.corners??[])corner(batch,home,bay)
  gallery(batch,home,detail,lights)
}
