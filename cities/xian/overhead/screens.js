import {Group} from 'three'
import {EDGE} from './finish.js'
import {legend} from './signs.js'

// Only the near tile owns moving leaves. Register again if the observer
// arrives at a stop while the door is already open.
const installed=new WeakMap(),opening=new WeakMap()
function move(q,k){
  const stop=opening.get(q)
  const active=stop&&Math.abs(stop.x-k.x)<.12&&Math.abs(stop.z-k.z)<1.54
  const slide=active?k.dir*.894*stop.amount:0
  k.root.position.set(q.c*slide,0,q.s*slide)
}

export function openScreen(q,x,z,amount){
  if(amount)opening.set(q,{x,z,amount})
  else opening.delete(q)
  installed.get(q)?.forEach(k=>move(q,k))
}

export function mountScreens(screens,root,uniforms){
  for(const {m,x,z,dir} of screens){
    const q=m.site,group=new Group()
    const leaf={root:group,x,z,dir}
    group.name='Sliding platform screen'
    m.mount(group,uniforms)
    root.add(group)
    if(!installed.has(q))installed.set(q,new Set())
    const live=installed.get(q)
    live.add(leaf)
    move(q,leaf)
    group.children[0].geometry.addEventListener('dispose',()=>live.delete(leaf))
  }
}

function glazing(m,x,w,z,s,y,h,accent){
  m.pane(x,z,w,y+.182,y+h,s)
  m.slab(x,z,w,.095,y,y+.195,0x78868a)
  m.slab(x,z,w,.102,y+.15,y+.27,0xcac8bf)
  m.slab(x,z,w,.107,y+1.538,y+1.588,accent,EDGE)
}

export function slidingPanels(m,p,stops,s,z,y,h,accent){
  const end=p.u+p.w*.5
  let a=p.u-p.w*.5
  for(const x of stops){
    const b=x-.883
    glazing(m,(a+b)*.5,b-a,z,s,y,h,accent)
    a=x+.883
    for(const dir of [-1,1]){
      const door=m.screen(x,z,dir)
      const along=x+dir*.442,v=z-s*.113
      glazing(door,along,.884,v,s,y+.021,h-.035,accent)
      door.slab(x+dir*.021,v,.041,.116,y+.255,y+h,0x30393b)
      door.slab(along,v,.88,.116,y+h-.072,y+h,0x85969c)
    }
    legend(m,'safe',x+1.476,z-s*.069,y+.65,.177,-s,0xeddfbf)
  }
  glazing(m,(a+end)*.5,end-a,z,s,y,h,accent)
}
