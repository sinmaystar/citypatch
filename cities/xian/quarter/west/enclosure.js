import {MeshPhongMaterial,DoubleSide} from 'three'
import {Masonry} from '../../heritage/mesh.js'
import {paint} from '../../heritage/finishes.js'

const stone=paint(0xc3c4c6,.33,0,.148)
const edge=paint(0x807f7a,.157,0,.446)
const glass=paint(0x66818a,.22,0,.822)
const frame=paint(0xe4e2d8,.289,0,.681)
const slot=paint(0x303334,.167,0,.472)
const louvre=paint(0x778086,.21,0,.687)
const grey=paint(0x5e666a,.18,0,.287)
const pane=new MeshPhongMaterial({
  color:0x86b8c2,specular:0xa1a8af,shininess:59,side:DoubleSide,forceSinglePass:true,
  transparent:true,opacity:.326,depthWrite:false
})

export function glassScreen(root,batch,site){
  const g=batch.facade(site)
  const {w,d}=site
  g.box(0,-.19,0,w*2,1.648,d*2,edge)
  g.box(0,1.427,0,w*2+.074,.103,d*2+.074,stone)
  g.box(0,2.574,0,w*2-.074,.068,d*2-.081,frame)
  const panes=batch.level===2?new Masonry(2):null
  if(panes)g.box(0,1.492,0,w*2-.458,.949,d*2-.573,slot)
  for(let i=0;i<4;i++){
    const s=batch.facade(site,i)
    const {w,d}=s.frame,n=i%2?2:6
    const step=2*w/n
    for(let k=0;k<n;k++){
      const a=k*step-w,b=a+step
      s.wall(a+.009,.042,b-.009,1.401,d+.017,stone,[0,0,.512,.51])
      s.box(a+.063,1.501,d-.083,.081,1.118,.098,frame)
    }
    if(!panes){
      s.wall(-w+.057,1.518,w-.052,2.581,d-.104,glass)
      continue
    }
    panes.facade(site,i).wall(-w+.063,1.528,w-.054,2.592,d-.082,glass)
    for(let j=0;j<9;j++){
      const t=1.632+.095*j
      const v=d-(i%2?.175:.238)
      s.quad(j%3===0?grey:louvre,[-w+.244,t,v],[w-.244,t,v],
        [w-.244,t+.06,v-.115],[-w+.244,t+.06,v-.115])
    }
    s.wall(-w+.19,1.528,w-.191,1.609,d-.156,frame)
  }
  if(panes)root.add(clearPane(panes,'West Street glass screen'))
}

export function clearPane(panes,name){
  const node=panes.mesh(pane)
  node.geometry.computeVertexNormals()
  node.name=name
  node.castShadow=false
  return node
}
