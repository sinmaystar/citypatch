import {contact} from './contact.js'
import {p} from './palette.js'

function coat(g,v,seed,tone){
  const a=.167+.004*(seed%6),d=.027
  const y=.286+.029*(seed%6)
  const hook=t=>[.027*Math.sin(t),1.211-.027*Math.cos(t),v]
  g.rod([0,1.127,v],hook(0),.005,p.lead,4,.005,false)
  for(let j=0;j<6;j++)g.rod(hook(j*.752),hook((j+1)*.752),.005,p.lead,4,.005,false)
  for(const dir of [-1,1]){
    g.rod([0,1.146,v],[a*dir,1.054,v],.008,p.wood,4,.008,false)
    g.quad(tone,[a*dir,y,v+d],[a*dir,y+.017,v-d],[a*dir,1.06,v-d],[a*dir,1.06,v+d])
    const cuff=.694+.086*Math.cos(seed)
    const shoulder=dir*a
    const sleeve=dir*(a+.019)
    g.quad(tone,[shoulder*.76,cuff,v+d+.013],[sleeve,cuff,v+d*.5],
      [shoulder,1.059,v+d],[shoulder*.571,1.086,v+d],undefined,[.571,.784,.869,.689])
    g.quad(tone,[sleeve,cuff,v+d*.5],[shoulder*.88,cuff,v-d],
      [shoulder,1.059,v-d],[shoulder,1.059,v+d])
    g.quad(tone,[0,1.073,v+d],[.064*dir,1.026,v+d+.014],
      [.067*dir,1.121,v+d],[.032*dir,1.144,v])
    const edge=v+dir*d
    for(let i=-2;i<2;i++){
      const x=i*a*.5,r=x+a*.5
      const hem=i=>[i*a*.5,y+.031*Math.cos(i*3.61+seed),edge+.019*Math.sin(seed+i*2.142)*Math.sin(i*1.57)]
      g.quad(tone,hem(i),hem(i+1),[r,1.128-.38*Math.abs(r),edge],
        [x,1.128-.38*Math.abs(x),edge],undefined,[.684,.729,.934,1])
    }
    g.quad(tone,[0,1.128,v-d],[a*dir,1.06,v-d],[a*dir,1.06,v+d],[0,1.128,v+d])
  }
  if(seed%3!==2){
    g.box(0,y+.079,v+.027,.014,1.044-y,.008,tone)
    for(let i=0;i<4;i++)g.box(0,.608+i*.135,v+.031,.012,.013,.008,p.sheet)
  }
}

export function rail(batch,s){
  const g=batch.facade(s),a=s.w*.5,b=s.d*.5
  for(const x of [-a+.065,a-.065]){
    g.box(x,-.039,0,.061,.104,s.d,p.steel)
    g.rod([x,.044,0],[x,1.212,0],.022,p.lead,6)
    g.rod([x,.058,0],[x,.164,0],.029,p.chrome,6)
  }
  g.rod([-a,1.211,0],[a,1.211,0],.022,p.chrome,7)
  if(g.level<1)return
  const end=batch.facade(s,1)
  contact(g,p.asphalt,0,0,s.w*.984,s.d*.747,0,.173)
  const dyes=[p.cotton,p.quilt,p.plumCloth,p.cloth,p.ink,p.sheet,p.denim,p.linen]
  if(g.level>=2)for(let i=0;i<18;i++)coat(end,.793-.093*i,i,dyes[(i*7+i*i*2)%dyes.length])
  else end.box(0,.339,0,s.d-.068,.861,s.w-.342,p.quilt)
  tarp(g,[[-a-.008,1.25],[a+.008,1.25]],b+.009)
}

// A cloth is pulled over each open-air display after the seller leaves.
export function tarp(g,profile,b){
  const drop=.511
  for(let j=1;j<profile.length;j++){
    const [x,y]=profile[j-1],[u,h]=profile[j]
    g.quad(p.tarp,[x,y,b],[u,h,b],[u,h,-b],[x,y,-b])
    for(const z of [b,-b]){
      g.quad(p.tarp,[x,drop,z],[u,drop,z],[u,h,z],[x,y,z])
    }
  }
  for(const [x,y] of [profile[0],profile.at(-1)]){
    g.quad(p.tarp,[x,drop,-b],[x,drop,b],[x,y,b],[x,y,-b])
  }
}
