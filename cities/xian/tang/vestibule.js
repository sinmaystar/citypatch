import {paint} from '../heritage/finishes.js'
import {P,board} from './material.js'
import {brackets,lantern,spill} from './carpentry.js'
import {exhibits} from './exhibits.js'

const sides=[-1,1]
const metal=paint(0x403632,.199,0,.487)
const reveal=paint(0x242325,.071,0,.134)
const brass=paint(0xba984e,1.379,0,.742)
const ashlar=paint(0xa49886,.346,9,.126)
const lamella=paint(0x6e4233,.651,10,.284)
const warm=paint(0xffe3bc,3.564)

function lobbyWindow(g,{u,sill},front,pitch){
  const glass=g.batch.panes?.facade(g.frame.site)
  const edge=pitch*.5
  if(sill)g.box(u,2.794,front,sill*2,1.016,.253,metal)
  for(const s of sides){
    const w=edge-sill,mid=u+s*(edge+sill)/2
    const a=mid-w/2,b=mid+w/2
    g.box(mid,-.441,front,w,.675,.22,reveal)
    g.box(mid,2.794,front,w,1.016,.25,metal)
    if(glass){
      glass.wall(a,.201,b,2.79,front,P.glass)
      g.box(a,.201,front,.094,2.594,.147,metal)
      g.box(b,.201,front,.094,2.594,.147,metal)
      g.box(mid,.212,front,w,.047,.165,brass)
      g.box(mid,2.636,front,w,.041,.146,brass)
      for(const k of sides){
        g.wall(a,1.108,b,1.127,front+k*.019,brass)
        if(sill){
          const x=u+s*(sill+.163)
          g.box(x,.909,front+k*.132,.031,.765,.034,brass)
          for(const y of [.909,1.635])g.box(x,y,front+k*.079,.036,.047,.129,metal)
        }
      }
    }else g.wall(a,.214,b,2.794,front,P.loggia,[0,0,1,1])
  }
  if(g.level<1)return
  const l=u-edge,r=u+edge
  g.wall(l,2.934,r,3.383,front+.134,P.screen,[0,0,10,1])
  g.box(u,2.815,front+.095,pitch,.041,.151,brass)
  if(sill)for(const s of sides){
    const x=u+s*sill
    g.box(x,-.36,front,.139,3.187,.295,metal)
    g.box(x,.179,front+.131,.066,2.478,.061,brass)
  }
}

function colonnade(g){
  const {site:p}=g.frame
  const {posts,bays,pitch,front:z}=p.lobby
  const {w}=p
  g.box(0,3.43,z+1.079,w,.38,2.172,reveal)
  g.box(0,3.805,z+1.344,w+.244,.239,1.795,ashlar)
  g.wall(-w/2,3.748,w/2,3.807,z+2.179,warm)
  g.floor(-w/2,z,w/2,z+2.163,3.419,P.soffit,[0,0,56,4])
  for(const u of posts){
    g.box(u,-.42,z+1.47,.352,3.884,.352,ashlar)
    if(g.level===2){
      g.box(u,-.421,z+1.47,.46,1.022,.46,reveal)
      g.box(u,.592,z+1.47,.46,.053,.46,brass)
      g.box(u,3.272,z+1.47,.511,.177,.516,metal)
      g.box(u,3.169,z+1.47,.448,.093,.445,ashlar)
    }
  }
  if(g.level>0)for(const {u,sill} of bays){
    for(const s of sides){
      const x=u+s*pitch*.31
      g.box(x,3.387,z+1.21,.214,.039,.217,warm)
      if(!sill||g.level<2)continue
      g.rod([x,2.813,z+1.874],[x,3.434,z+1.874],.018,metal,4,.018,false)
      lantern(g,x,2.971,z+1.874,.298,true)
    }
    spill(g,u,z+1.174,6.54,.793,2)
  }
}

// A true opening through the ground floor and deeper frames above it.
// The hanging name and its light cove sit outside the covered walkway.
export function vestibule(g,top){
  const {site:p}=g.frame
  const {bays,pitch,front:z,posts}=p.lobby
  const r=p.w/2
  if(g.level<0){
    g.wall(-r,-.4,r,top,z,P.loggia,[0,0,7,2])
    return
  }
  exhibits(g)
  for(const bay of bays)lobbyWindow(g,bay,z,pitch)
  colonnade(g)
  g.wall(-r,3.81,r,top,z,P.loggia,[0,0,7,1])
  g.box(0,4.047,z+.749,p.w,.618,1.503,ashlar)
  g.box(0,4.633,z+.748,p.w,.171,1.574,metal)
  const width=pitch*2.5
  g.box(0,3.613,z+2.156,width,1.336,.227,metal)
  g.wall(-width/2+.11,3.682,width/2-.11,4.883,z+2.276,board('museum',3.169))
  if(g.level===0)return
  for(const y of [3.615,4.887])g.box(0,y,z+2.237,width,.062,.12,brass)
  for(const u of posts){
    g.box(u,4.677,z+1.016,.443,top-4.795,.462,ashlar)
    g.box(u,5.398,z+1.016,.493,.13,.535,metal)
  }
  for(const s of sides){
    const u=s*(width/2+r)/2,w=r-width/2
    g.box(u,4.817,z+1.266,w,1.009,.132,reveal)
    if(g.level===2)for(let i=0;i<38;i++)g.box(u+w*((i+.5)/38-.5),4.819,z+1.376,.071,.984,.198,lamella)
    g.box(u,5.8,z+1.329,w,.098,.293,ashlar)
    g.box(u,5.76,z+1.441,w,.052,.056,warm)
  }
  brackets(g,p.w-.68,z+.946,top-1.293,7,true)
}
