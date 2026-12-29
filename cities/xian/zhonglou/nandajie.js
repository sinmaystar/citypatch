import {P,paint} from './material.js'
import {eachWall,frame,turn,drumRoof,plantRoom,shell,storefront,tablet} from './architecture.js'

const {min,max,round}=Math
const ceramic=paint(0xd1c7b8,.21,1)
const dove=paint(0xbcb5ab,.17,1)
const surface=paint(0xb2a494,.16,1)
const limestone=paint(0xd5c9b1,.27,1,.13)
const wetStone=paint(0x79695e,.18,1,.11)
const rust=paint(0x5d3430,.26,0,.3,4)
const wood=paint(0x453731,.15,0,.37)
const glass=paint(0x424545,.21,3,.66)
const shade=paint(0x313837,.105,2,.7)
const sill=paint(0x645e56,.22,0,.57)
const enamel=paint(0xf2dbb0,1.22,0,.19,2)
const colors=[0x66342a,0x362e29,0x2d433d,0x753e31,0x825d41,0x262629]

function shops(m,g,names,base,top,index){
  const width=m.span/names.length
  const panes=g?.facade(m.frame.site)
  names.forEach((id,i)=>{
    const x=width*(i+.5)-m.span*.5
    const tone=colors[(i+index)%colors.length]
    storefront(m,panes,x,.021,width,base,top-base,id,tone,i+index)
    m.box(x-width*.5+.14,base-.48,.249,.28,top-base+.49,.51,wetStone)
  })
  m.box(0,top,.28,m.span+.082,.286,1.15,dove)
  m.box(0,top+.23,.76,m.span+.103,.098,.226,sill)
  if(m.level>0)m.box(0,top-.034,.713,m.span,.042,.053,P.strip)
}

function rear(m,h,offset){
  if(m.level<0||m.span<3.8)return
  const bays=max(1,round(m.span/4.58))
  const steps=max(1,round(h/4.15))
  for(let j=0;j<steps;j++){
    const y=j*h/steps+1.21
    if(h-y<1.91)continue
    if(m.level===0){
      m.wall(.55-m.span*.5,y,m.span*.5-.55,y+1.53,.043,P.window,[offset,j,bays+offset,j+1])
      continue
    }
    for(let i=0;i<bays;i++){
      const x=m.span*((i+.5)/bays-.5)
      const w=m.span/bays*.309
      if((i+offset*3)%13===5)continue
      const u=offset+i*2
      m.wall(x-w,y,x+w,y+1.83,.041,glass,[u,j,u+2,j+1])
      m.box(x,y-.097,.071,w*2.13,.094,.279,wetStone)
      if(m.level===2&&j>0&&(i+offset*7+j)%5===0){
        m.box(x+w-.39,y-.758,.244,.932,.593,.49,dove)
        for(let k=0;k<6;k++)m.wall(x+w-.738,y-.702+k*.079,x+w-.063,y-.661+k*.079,.497,sill)
      }
    }
  }
}

function windows(m,y,h,n,shift,material,frame){
  const width=(m.span-1.07)/n
  for(let j=0;j<n;j++){
    const x=(j+.5-n*.5)*width,w=width/2-.147
    const a=shift+j*3
    m.wall(x-w,y,x+w,y+h,.047,material,[a,shift,a+3,shift+1])
    if(m.level>0){
      m.box(x-w-.14,y-.22,.123,.294,h+.44,.258,frame)
      for(const d of [-1,1])m.box(x+d*w/3,y,.079,.052,h,.095,sill)
      m.box(x,y+h*.784,.087,w*2,.052,.142,sill)
    }
  }
  m.box(0,y-.118,.119,m.span-.78,.116,.332,frame)
  m.box(0,y+h,.133,m.span-.78,.127,.341,sill)
}

function nameplate(m,id,x,y,width,night){
  m.box(x,y,.18,width,.895,.31,rust)
  tablet(m,id,x,y+.109,.351,width-.324,.693,0xf2dcab,night)
}

// The long roof with a gallery below the cornice is visible behind
// the store's red colonnade when looking south from the Bell Tower.
function fuhao(batch,panes,site){
  shell(batch,site,ceramic)
  const roof=frame(batch,-11.37,site.y,193.1)
  drumRoof(roof,0,site.h,0,37.31,53.74,3.15,1.42)
  if(batch.level<0)return
  plantRoom(roof,1,25.22,0,12.73,6.74,1.76)
  plantRoom(roof,10,24.58,-14,4.5,6.2,1.53)
  const street=new Map([
    [0,['jewelry','clothing','crystal','gold']],
    [1,['goods','tea','drinks']],[14,['jade','phone','herb','clothing']]
  ])
  eachWall(batch,site,(m,w,i)=>{
    if(!street.has(i))return rear(m,site.h,i)
    const n=max(2,round(w/5.22))
    shops(m,panes,street.get(i),-.08,4.64,i)
    for(const y of [6.08,10.22,14.32]){
      if(i===14&&y>14){
        nameplate(m,'fuhao',-8.68,15.16,11.24,1.35)
        m.box(6.37,14.41,.121,13.58,2.36,.216,rust)
        tablet(m,'jewelry',6.37,14.8,.255,11.63,1.61)
      }else windows(m,y,2.33,n,i+y,glass,ceramic)
    }
    const height=18.09
    m.wall(-w/2,height,w/2,21.87,.063,shade,[0,0,n*2,1])
    m.box(0,height-.557,.195,w+.075,.517,.68,limestone)
    m.box(0,height-.084,.462,w+.125,.095,.276,sill)
    for(let j=0;j<=n;j++){
      const x=(j/n-.5)*(w-.58)
      m.box(x,height,.278,.617,4.11,.603,ceramic)
      m.box(x,height+3.57,.35,.847,.216,.708,dove)
    }
    m.box(0,21.91,.21,w+.12,.39,.91,wood)
    if(m.level>0)m.box(0,21.926,.68,w,.057,.067,P.strip)
  })
}

function waimao(batch,panes,site){
  shell(batch,site,dove)
  const roof=frame(batch,-112.85,site.y,198.9)
  drumRoof(roof,-9.33,site.h,11.12,16.6,18.32,3.65,1.83)
  drumRoof(roof,-9.33,site.h+3.61,11.12,9.14,9.14,2.77,1.46)
  if(batch.level<0)return
  plantRoom(roof,-1,site.h,-11.7,17.33,7.4,2.64)
  plantRoom(roof,11.61,site.h,1.67,6.42,12.2,2.43)
  const street=new Map([[4,['crystal','gem','clothing','fashion','jewelry']],[7,['bakery','drinks','cotton']],[5,['camera']]])
  eachWall(batch,site,(m,w,i)=>{
    if(!street.has(i))return rear(m,site.h,i)
    shops(m,panes,street.get(i),-.21,4.85,i)
    const n=Math.ceil(w/7.8)
    for(const y of [6.02,9.44,12.86])windows(m,y,2.536,n*2,i+round(y),glass,surface)
    for(let j=0;j<=n;j++){
      const a=(j/n-.5)*(w-.854)
      m.box(a,5.04,.214,.903,11.24,.68,limestone)
      m.box(a,5.1,.411,.581,10.17,.392,dove)
      m.box(a,15.08,.328,1.36,.51,.95,wetStone)
      if(m.level>0)for(const side of [-1,1]){
        const x=a+.289*side
        m.wall(x-.021,5.34,x+.021,14.96,.616,sill)
      }
    }
    if(i===7){
      m.box(0,10.12,.719,min(16,w*.7),4.22,.66,rust)
      tablet(m,'waimao',0,11.1,1.07,12.02,2.27)
    }
    m.box(0,15.88,.345,w+1.25,.54,1.48,limestone)
    m.box(0,16.43,.469,w+1.78,.167,1.65,sill)
    if(m.level>0)m.box(0,16.426,1.282,w+1.69,.054,.04,P.strip)
  })
}

function haida(batch,panes,site){
  shell(batch,site,surface)
  const roof=frame(batch,.42,site.y,284.8)
  drumRoof(roof,-19.32,site.h,-34.4,23.03,22.12,3.41,1.73)
  if(batch.level<0)return
  plantRoom(roof,9,site.h,-5,11.02,27.66,4.26)
  plantRoom(roof,-8,site.h,7.6,8.36,18.11,2.24)
  const names=new Map([
    [0,['beauty','clothing','cotton','jade','salon','goods']],
    [1,['groceries']],[24,['lamb','soup','camera','milk','coffee','groceries','plum']],
    [25,['crystal','silk','biang','cafe']]
  ])
  eachWall(batch,site,(m,w,i)=>{
    if(!names.has(i))return rear(m,site.h,i)
    shops(m,panes,names.get(i),-.133,4.75,i)
    const n=max(1,round(w/9.61))
    for(const y of [6.25,10.18,14.11,18.04]){
      windows(m,y,2.96,2*n,i+round(y),shade,wood)
    }
    for(let j=0;j<=n;j++){
      const x=(j/n-.5)*(w-.86)
      m.box(x,4.91,.19,.89,17.12,.64,limestone)
      m.box(x,5.45,.412,.59,16.01,.313,ceramic)
      if(m.level>0)m.box(x,5.82,.58,.059,15.44,.112,enamel)
    }
    for(const y of [9.63,13.54,17.46,21.38]){
      m.box(0,y,.242,w+.2,.132,.818,wood)
      if(m.level>0)m.box(0,y+.067,.587,w,.042,.167,limestone)
    }
    if(i===25){
      const side=turn(m,-13,.617)
      side.box(0,8.63,0,2.456,10.07,.29,wood)
      for(let j=0;j<4;j++)tablet(side,'haida'+j,0,16.177-j*2.29,.18,1.94,2.06)
    }
  })
}

export const southShops=new Map([['fuhao',fuhao],['waimao',waimao],['haida',haida]])
