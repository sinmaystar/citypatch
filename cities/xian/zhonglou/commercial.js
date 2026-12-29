import {eachWall,frame,plantRoom,shell,storefront,tablet} from './architecture.js'
import {P,paint} from './material.js'
import {shopHeight} from './north-blocks.js'

const {max,round}=Math
const blue=paint(0x42515c,.11,7,.38)
const spandrel=paint(0x405969,.1,2,.47)
const seams=paint(0x243037,.084,0,.45)
const nickel=paint(0xaca393,.25,0,.67)
const rib=paint(0x9e8972,.239,1)
const screen=paint(0x958071,.222,7)
const wine=paint(0x582531,.31,1,.183)
const stripe=paint(0xffffd7,3.13,0,.34,2)
const opal=paint(0xf6d7b9,1.66,0,.31,2)
const amber=paint(0xff9844,2.63,0,.27,2)
const coldCove=paint(0x2c3943,3.9,0,.372,7)
const goldCove=paint(0x522f28,2.32,0,.371,8)
const graphite=paint(0x40484d,.285,7,.37)
const tenants={
  hongfuA:[['studioArt',0x693833],['northMan',0x3c3737],['watchStudio',0x143c34],
    ['skin',0xab4e52],['hongfuA',0x422c29],['clothing',0x474039]],
  hongfuB:[['northMakeup',0xa9393f],['northSelect',0x1c2736],['northMall',0x672430],
    ['fashion',0x514245],['northSport',0x2b4152]],
  jinzhong:[['shoes',0x423229],['plum',0xa1362b],['jinzhong',0x40342d],['metroCafe',0x274036],
    ['gifts',0x8e3c36],['phone',0x3b4447],['pastry',0x7c5435]],
  pudong:[['pudong',0x28395a],['pdService',0x2f3e61]],
  eastOffices:[['healthStore',0x154834],['tour',0x4a4357],['flavor',0x863924],['lemon',0x6d7840]]
}
const baseOf=(id)=>id==='hongfuA'?5.21:id==='hongfuB'?6.13:4.58

function shops(m,glass,site,edge,data){
  if(m.level<0)return
  const row=tenants[site.id],n=max(1,round(m.span/(site.id==='pudong'?16.9:9.734)))
  const width=(m.span-.34)/n
  const g=glass&&frame(glass,m.frame.site.x,site.y,m.frame.site.z,m.frame.site.angle)
  const top=baseOf(site.id)
  for(let i=0;i<n;i++){
    const u=width*(i+.5-n/2)
    const base=shopHeight(data,m.frame,u)
    const [id,tone]=row[(i+edge)%row.length]
    storefront(m,g,u,-.025,width,base,top-.35-base,id,tone,i+edge)
  }
  m.box(0,top-.356,.57,m.span,.314,1.34,graphite)
  m.box(0,top-.386,1.177,m.span,.086,.15,opal)
  if(m.level<1)return
  const brackets=Math.ceil(m.span/4.37)
  for(let j=0;j<=brackets;j++){
    const x=(j/brackets-.5)*(m.span-.37)
    m.box(x,top-.435,.786,.09,.09,.852,nickel)
    m.rod([x,top+.486,.29],[x,top-.041,1.14],.026,nickel,5)
  }
}

function wrapped(m,y,h,out,material){
  if(m.span>1.18&&m.level>=0)m.box(0,y,out*.443,m.span+.043,h,out,material)
  else m.wall(-m.span*.5,y,m.span*.5,y+h,out,material)
}

// The trim follows the returns in the façade so that it stays on the
// silhouette of both street faces when viewed from the department store.
function hongfu(m,w,edge,site){
  const {id,h}=site,a=id==='hongfuA',start=baseOf(id)
  const street=a?edge>=2&&edge<=8:edge>=26&&edge<=33
  const bay=a?6:5
  const rise=(h-start-.79)/bay
  if(w<.29)return
  if(!street){
    if(w>2.4)m.wall(-w/2+.18,start,w/2-.18,h-.89,.03,P.window,[edge,0,edge+w/2.55,bay])
    return
  }
  if(a&&edge===4){
    wrapped(m,start-.16,h-start+1.094,1.038,graphite)
    for(let i=0;i<6;i++){
      tablet(m,'hong'+i,0,h-9.21-i*3.227,1.061,w-.42,3.22,0xf5faff,3.06)
    }
    m.wall(-w/2,h-4.94,w/2,h-4.716,1.071,stripe)
    return
  }
  const left=-w/2
  for(let i=0;i<bay;i++){
    const y=start+i*rise
    const apron=a?.951:1.51
    m.wall(left,y+.051,-left,y+rise,.067,a?spandrel:wine)
    if(m.level>=0&&w>1){
      m.wall(left,y+apron,-left,y+rise-.163,.102,a?P.window:P.mirrored,[edge,i,edge+w/(a?2.426:2.107),i+1])
      m.wall(left,y+apron-.118,-left,y+apron,.12,nickel)
    }
    wrapped(m,y,.219,.43,a?seams:rib)
    m.wall(left,y-.512,-left,y+.868,.447,a?coldCove:goldCove)
  }
  const count=round(w/1.984)
  if(m.level>=0&&count)for(let j=0;j<=count;j++){
    const x=w*(j/count-.5)
    m.wall(x-.037,start,x+.037,h-.831,.161,a?seams:nickel)
    if((j%5===2||j===0||j===count)&&m.level>0){
      m.box(x,start,.217,.155,h-start-.832,.237,a?blue:rib)
    }
  }
  if(a&&edge===2){
    for(let i=-1;i<=1;i++)m.box(i*10.32,h,.034,.173,2.49,.33,P.steel)
    m.box(0,h+.624,.089,28.47,1.93,.224,seams)
    tablet(m,'hongfu',0,h+.682,.211,26.77,1.843,0xff452e,5.472)
  }
  if(a&&edge===7){
    m.box(-14.876,start+.13,.498,8.39,12.54,.372,graphite)
    m.wall(-18.91,start+.392,-10.837,start+12.23,.704,P.ad)
    tablet(m,'hongfuA',-14.04,h-2.714,.293,16.74,1.953,0xf9f9ff,2.71)
  }
  if(!a&&edge===32){
    m.box(0,start,.561,16.23,h-start-.832,.736,wine)
    m.wall(-7.742,start+.316,7.742,h-7.138,.969,P.ad)
    tablet(m,'northMall',0,h-5.487,.974,15.946,2.622,0xffe3cf,3.85)
    for(const x of [-8.004,8.004])m.box(x,start,.946,.122,h-start-.853,.096,amber)
  }
  wrapped(m,h-.828,.807,.554,a?blue:wine)
  wrapped(m,h-.396,.212,.577,a?stripe:amber)
}

function offices(m,w,i,site){
  if(w<1.07)return
  const {id,h}=site,bank=id==='pudong',inn=id==='jinzhong'
  const front=site.commercial.front.includes(i),base=baseOf(id)
  const floors=inn?5:10
  const rise=(h-base-.9)/floors
  const left=-w/2
  const n=max(1,round(w/(inn?3.59:bank?4.42:3.21)))
  const step=w/n
  const pane=bank?P.mirrored:P.window
  if(m.level<0||!front){
    m.wall(left+.27,base,-left-.27,h-.931,.08,pane,[0,i,n,i+floors])
  }
  if(!front)return
  if(m.level>=0){
    for(let row=0;row<floors;row++){
      const y=base+row*rise
      m.wall(left,y+.546,-left,y+rise-.21,.124,pane,[i,row,i+n*(bank?2:1),row+1])
      m.wall(left,y+.342,-left,y+.554,.186,P.dark)
      if(inn){
        m.wall(left,y+.034,-left,y+.367,.136,screen)
        if(row<2)wrapped(m,y+.24,.118,.45,amber)
      }else if(bank){
        m.wall(left,y-.237,-left,y+.34,.181,blue)
        m.wall(left,y+.365,-left,y+.436,.193,nickel)
      }
    }
    for(let j=0;j<=n;j++){
      const u=left+step*j
      const width=inn?.275:bank?.119:.467
      m.box(u,base,.217,width,h-base-.64,.336,bank?seams:inn?rib:P.sandstone)
      if(m.level>0&&j<n){
        const mid=u+step/2
        m.wall(mid-.038,base,mid+.038,h-.76,.257,nickel)
      }
    }
  }
  if(inn){
    if(i===2){
      wrapped(m,h-2.92,2.69,.651,graphite)
      tablet(m,'jinzhong',0,h-2.679,.674,15.163,2.14,0xffd795,3.77)
    }
    if(i===16){
      m.box(-18.47,base,.463,7.46,10.221,.447,graphite)
      m.wall(-22.07,base+.19,-14.883,base+10.018,.697,P.silk)
    }
  }else if(bank){
    wrapped(m,h-3.821,3.083,.628,blue)
    tablet(m,'pudong',0,h-3.451,.665,w*.973,2.417,0xf1f9ff,3.91)
  }
  wrapped(m,h-.703,.767,.443,inn?rib:P.granite)
  wrapped(m,h-.714,.1,.466,bank?stripe:opal)
}

export function commercialFront(batch,glass,site,data){
  const mall=site.id==='hongfuA'||site.id==='hongfuB'
  shell(batch,site,mall?blue:site.id==='pudong'?graphite:site.id==='jinzhong'?rib:P.granite)
  if(batch.level< -1)return
  eachWall(batch,site,(m,w,i)=>{
    if(mall)hongfu(m,w,i,site)
    else offices(m,w,i,site)
    if(site.commercial.front.includes(i))shops(m,glass,site,i,data)
  })
  const roof=frame(batch,0,site.y,0)
  for(const [x,z,w,d,h] of site.commercial.plant)plantRoom(roof,x,z,site.h,w,d,h)
}
