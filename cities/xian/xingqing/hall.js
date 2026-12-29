import {P,lettering} from './finish.js'
import {readingRoom} from './reading.js'

const {sin,floor}=Math
const sides=[-1,1]
const spines=[P.red,P.ink,P.rose,P.white,P.teal,P.poster,P.clay,P.iron,P.teal,P.mulberry,P.granite]
const covers=spines.map(p=>({...p,layer:14}))
const index=['arts','science','periodicals','applied','history']

function cabinets(g,w,d,library){
  const v=-d/2+.41
  const n=floor((w-1.1)/2.88),s=(w-1.3)/n
  for(let i=0;i<n;i++){
    const u=(i+.5-n*.5)*s
    g.box(u,0,v,s-.08,2.48,.37,P.oak)
    g.wall(u-s*.47,.15,u+s*.47,2.39,v+.19,P.recess)
    if(!library){
      const shade=spines[(i+5)%spines.length]
      g.box(u,1.96,v+.238,s*.87,.38,.076,shade)
      lettering(g,i%2?'notice':'info',u,2,v+.291,1.31,.3,P.white)
      for(let j=0;j<3;j++)for(const sign of sides){
        const y=.46+(sign+1)*.35,x=u+(j-1)*.74
        g.wall(x-.33,y,x+.33,y+.56,v+.2,P.white)
        g.wall(x-.32,y+.407,x+.32,y+.54,v+.207,shade)
        for(let k=0;k<5;k++)g.wall(x-.277,y+.06+k*.069,x+.23-.05*sin(k+j),y+.073+k*.069,v+.21,P.iron)
      }
      continue
    }
    if(i%2===1){
      const x=u-s*.5
      g.box(x,2.45,v,2.44,.385,.25,P.teal)
      lettering(g,index[(i-1)/2],x,2.486,v+.138,1.37,.323,P.white)
    }
    for(let j=0;j<5;j++){
      const y=.14+j*.45
      g.box(u,y,v+.21,s-.11,.044,.084,P.rose)
      const n=37+(i+j)%8
      const slot=s*.942/n
      for(let k=0;k<n;k++){
        const x=u+(k-n*.5)*slot
        const top=y+.36+.076*sin(k*2.53+i+j)
        const z=v+.229+.013*sin(i*11+k*7+j)
        const hue=covers[(i*5+j*7+k+(k%5)*(j%3))%covers.length]
        g.wall(x,y+.044,x+slot-.005,top,z,hue)
        if(j<3)g.floor(x,v+.187,x+slot-.005,z,top,P.room)
      }
    }
  }
}

function counter(g,x,left){
  g.box(x,.02,.42,3.66,.82,1.05,P.oak)
  g.box(x,.84,.42,3.83,.092,1.17,P.stone)
  g.box(x,.36,.979,3.62,.043,.069,P.foil)
  g.box(x,.92,.43,.29,.22,.18,P.iron)
  g.box(x,1.08,.4,.56,.38,.066,P.black)
  g.wall(x-.265,1.11,x+.27,1.44,.439,P.poster)
  for(let j=0;j<4;j++){
    const a=x+left*(1.28-j*.31)
    for(let n=0;n<=j;n++)g.box(a,.935+n*.047,.66,.27,.042,.415,spines[j+n])
  }
  g.box(x+left*1.38,.94,.26,.47,.54,.21,P.teal)
  g.box(x+left*1.38,1.47,.26,.49,.064,.23,P.ink)
}

export function lobby(batch,s){
  const g=batch.facade(s)
  const {w,d,name}=s,library=name==='library'
  g.box(0,0,.18,1.71,.24,1.71,P.plinth)
  g.box(0,.24,.18,1.42,.91,1.42,P.oak)
  g.box(0,1.15,.18,1.52,.095,1.52,P.ivory)
  if(g.level===0){
    const v=-d/2+.619
    g.wall(-w/2+.64,.04,w/2-.64,2.48,v,P.oak)
    for(let i=0;i<5;i++){
      const y=.17+i*.451
      g.wall(-w/2+.73,y,w/2-.73,y+.34,v+.04,P.recess)
      for(let j=-9;j<=9;j++){
        const x=j*w*.048
        g.wall(x-w*.017,y,x+w*.017,y+.27,v+.072,spines[(i*4+j+9)%spines.length])
      }
    }
    return
  }
  for(const sign of sides){
    const x=sign*(w/2-3.21)
    counter(g,x,sign)
    g.box(x,2.79,.57,3.14,.49,.19,P.teal)
    lettering(g,library?'service':'room',x,2.84,.682,1.72,.371,P.white)
    for(const u of [-1,1])g.box(x+u*1.32,3.28,.57,.036,.89,.036,P.steel)
    g.beam(sign*.47,1.32,sign*.02,1.271,.18,.071,.61,P.room)
    g.beam(sign*.47,1.31,sign*.02,1.261,.18,.014,.64,P.red)
  }
  for(let j=-1;j<=1;j++){
    for(let i=-2;i<=2;i++)g.box(i*w*.18,3.52,j*d*.28,w*.13,.075,.267,P.fluorescent)
  }
  cabinets(g,w,d,library)
  if(library)readingRoom(g,s)
}

export function hall(batch,s){
  const {w,d,h,name,door}=s,g=batch.facade(s)
  const a=w*.5,b=d*.5,library=name==='library'
  g.box(0,-2.42,0,w,2.42,d,P.marble)
  g.box(0,h-.52,0,w,.52,d,P.granite)
  g.box(0,0,-b+.18,w,h-.36,.36,P.plaster)
  for(const sign of sides){
    g.box(sign*(a-.19),0,0,.38,h,d,P.ivory)
    const u=sign*(w+door)*.25,k=(w-door)*.5
    g.wall(u-k/2,0,u+k/2,3.76,b-.112,P.glass,[0,0,library?8:4,2])
    g.box(sign*(door/2+.095),0,b,.174,3.77,.25,P.steel)
    g.box(u,.028,b,k,.184,.14,P.plinth)
    if(g.level<1)continue
    g.box(u,2.37,b-.006,k,.103,.146,P.frame)
    for(let i=1;i<(library?8:4);i++)g.box(sign*(door/2+k*i/(library?8:4)),.17,b-.001,.084,3.56,.128,P.frame)
    g.box(sign*(door/2-.24),.084,b,.42,2.44,.142,P.frame)
    g.box(sign*(door/2-.24),.24,b+.075,.3,2.15,.071,P.blue)
    g.box(sign*(door/2-.24),.96,b+.147,.047,.64,.08,P.silver)
    g.box(sign*(door/2+.58),1.1,b+.044,.56,.82,.043,P.white)
    g.box(sign*(door/2+.58),1.61,b+.079,.51,.21,.028,P.poster)
    g.box(sign*(door/2+.58),1.38,b+.079,.43,.053,.028,P.steel)
  }
  g.box(0,3.69,b-.09,w,.27,.43,P.frame)
  g.box(0,3.78,0,w,.25,d-.18,P.plaster)
  if(!library)return
  g.box(0,3.96,0,w,h-4.03,d,P.limestone)
  g.wall(-a+.31,3.95,a-.31,8.82,b+.042,P.glass,[0,2,17,5])
  for(let i=0;i<=17;i++)g.box((i/17-.5)*(w-.62),3.937,b+.073,.091,5,.136,P.frame)
  for(let i=0;i<=3;i++)g.box(0,3.96+i*1.634,b+.093,w,.091,.096,P.frame)
  g.box(0,8.83,b+.16,w+.21,2.31,.43,P.limestone)
  g.box(0,h-.05,0,w+.15,.131,d+.14,P.frame)
  g.box(0,h+.082,0,w-.31,.127,d-.43,P.lawn)
  g.box(0,3.61,b+1.33,9.61,.167,3.07,P.steel)
  for(const sign of sides)g.box(sign*4.62,0,b+2.61,.091,3.62,.091,P.steel)
  if(g.level>=0){
    lettering(g,'library',.063,8.99,b+.402,10.46,1.96,P.joint)
    lettering(g,'library',0,9.06,b+.535,10.46,1.96)
  }
}
