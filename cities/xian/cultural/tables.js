import {paint} from '../heritage/finishes.js'
import {M} from './material.js'
import {layers as L} from './prints.js'
import {latte} from './display.js'
import {inset,band,sides} from './timber.js'

const {PI,cos,sin,hypot}=Math
const ash=paint(0xc5b496,.541,L.grain,.193)
const grey=paint(0xc1c9c4,.483,L.mottle,.336)
const pale=paint(0xf8f7ec,.641,0,.342)
const cloth=paint(0x475b55,.442,L.mottle,.048)
const chili=paint(0x9b2e1b,.32,L.mottle,.416)
const plum=paint(0x723f39,.514,L.grain,.227)

// The small round top has four finger holes. Keep the holes open when
// viewed from a standing height or across the room through the window.
function tray(g){
  const arc=[]
  for(let i=0;i<=6;i++)arc.push([.332*cos(PI*i/12),.332*sin(PI*i/12)])
  const outline=[[0,0],[.176,0],...arc,[0,.176],[0,0]]
  for(const a of sides)for(const b of sides){
    const ring=(i,y)=>{
      const dx=outline[i][0]-.144,dz=outline[i][1]-.144
      const r=.038/hypot(dx,dz)
      return [a*(.144+r*dx),y,b*(.144+r*dz)]
    }
    const rim=(i,y)=>[a*outline[i][0],y,b*outline[i][1]]
    for(let i=1;i<outline.length;i++){
      const u=i-1,y=.774
      g.quad(pale,ring(u,y),ring(i,y),rim(i,y),rim(u,y))
      g.quad(grey,ring(u,y),ring(u,.747),ring(i,.747),ring(i,y))
      if(i>=3&&i<=8)g.quad(pale,rim(u,y),rim(i,y),rim(i,.747),rim(u,.747))
    }
  }
  band(g,0,0,0,[.218,.044,.201,.009,.051,.692,.046,.016,.121],M.steel,9)
  latte(g,-.028,-.051,.774,true)
  latte(g,.019,.05,.774,false)
}

function dining(g,noodles){
  const frame=noodles?M.steel:M.deep
  g.box(0,.713,0,.89,.061,.715,noodles?grey:M.wood)
  g.box(0,.761,0,.883,.019,.709,noodles?pale:ash)
  for(const a of sides)for(const b of sides)g.box(.365*a,.004,.293*b,.062,.723,.062,frame)
  if(noodles){
    const x=.286,z=.165
    g.box(x,.776,z,.219,.039,.29,M.wood)
    band(g,x,z+.062,.812,[.057,.113,.057,.023,.061,.012,.012],chili,9)
    g.rod([x,.944,z+.062],[x,.986,z+.062],.017,M.steel,6)
    band(g,x,z-.062,.812,[.046,.128,.048],M.pine,9)
    for(let i=-2;i<=2;i++){
      g.rod([x,.909,z-.062],[x+i*.022,1.064+.009*i,z-.052+.012*sin(i)],.008,M.wood,4)
    }
  }else{
    g.box(0,.781,0,.626,.029,.461,M.beam)
    for(let i=-4;i<=4;i++)g.box(0,.809,.048*i,.602,.012,.041,M.pine)
    for(const a of sides){
      const x=a*.117
      g.rod([x,.822,0],[x,.831,0],.076,grey,10)
      band(g,x,0,.83,[.036,.061,.073,.009,.062,-.036,.047],pale,10)
      g.rod([x,.861,0],[x,.871,0],.053,M.bronze,10)
    }
  }
}

function chairs(g,s){
  const cafe=s.stock==='cafe',tall=s.stock!=='food'
  const wood=cafe?ash:tall?M.deep:M.steel
  const seat=cafe?cloth:tall?M.beam:plum
  for(const a of sides){
    const z=a*.694
    g.box(0,.417,z,.423,.046,.426,wood)
    g.box(0,.453,z,.439,.042,.421,seat)
    for(const b of sides){
      g.box(b*.173,.003,z-a*.176,.038,.425,.038,wood)
      g.box(b*.173,.003,z+a*.181,.038,tall?.878:.43,.039,wood)
      g.box(b*.173,.135,z,.031,.034,.358,wood)
    }
    if(tall){
      g.box(0,.793,z+a*.181,.407,.094,.041,wood)
      if(!cafe)g.box(0,.496,z+a*.181,.099,.307,.042,wood)
    }
  }
}

export function tables(g,s){
  const {x,z,menu}=s.table
  const f=g.batch.facade(inset(s,x,z))
  chairs(f,s)
  if(s.stock==='cafe')tray(f)
  else dining(f,s.stock==='food')
  const v=s.d-s.bay+.341,top=1-menu*.25
  const sign=paint(0xfff1dc,.739,L.refreshments,.109,2)
  g.box(0,2.301,v,2.596,.583,.144,M.deep)
  g.wall(-1.268,2.334,1.268,2.852,v+.081,sign,[0,top-.245,1,top-.005])
  for(const a of sides)g.rod([a*.93,2.843,v],[a*.93,3.016,v],.013,M.bronze,4)
}

const cupboard=paint(0xc9b597,.634,L.pantry,.163,2)
const steel=paint(0x9b9b97,.297,L.mottle,.447)
const copper=paint(0xb58849,.486,L.grain,.377)

export function pantryWall(g,s){
  const {w,d,bay,stock}=s
  const rear=d-bay,back=rear+.109,top=rear+.232
  const food=stock==='food',coffee=stock==='cafe'
  const finish=food?steel:M.beam
  const width=w*2-.614,n=Math.max(3,Math.round(width/1.72)),step=width/n
  g.box(0,.011,top,width,.841,.372,finish)
  g.wall(-width/2,.094,width/2,.779,rear+.423,food?M.blind:M.fret,[0,0,n,1])
  g.box(0,.843,top,width+.061,.079,.443,food?pale:ash)
  g.box(0,.928,back-.051,width,1.31,.103,M.brown)
  for(let i=0;i<n;i++){
    const u=-width/2+i*step,v=u+step,x=(u+v)/2
    if(i===Math.floor(n/2)){
      if(food){
        g.box(x,1.853,top,step-.019,.286,.371,steel)
        g.box(x,1.789,top,step,.079,.407,grey)
        g.box(x,1.768,top,step*.641,.027,.043,M.led)
        g.wall(u,1.003,v,1.769,back+.01,M.dark,[0,0,1.8,.79])
      }else{
        g.wall(u,.935,v,2.211,back+.01,M.door)
        for(const a of sides){
          const b=x+a*step*.241
          band(g,b,top,.921,[.142,.347,.142,.061,.096,.032,.099],a===1?copper:M.steel,8)
          g.rod([b,1.361,top],[b,1.383,top],.133,steel,8)
          if(coffee)g.box(b,1.069,top+.131,.037,.056,.104,M.deep)
        }
      }
    }else{
      for(let j=0;j<2;j++){
        const y=.924+.636*j
        const dish=food||j===0&&coffee
        const uv=dish?[.008,.004,.992,.247]:[.008,.254,.992,.496]
        g.wall(u+.017,y,v-.016,y+.626,back+.012,cupboard,uv,[.723,.716,.454,.471])
        g.box(x,y-.02,top,step,.043,.297,finish)
      }
    }
    g.box(u,.922,top,.047,1.311,.292,finish)
  }
  g.box(width/2,.922,top,.047,1.311,.292,finish)
  g.box(0,2.163,top,width+.07,.094,.354,finish)
}
