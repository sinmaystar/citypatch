import {face,position} from '../heritage/layout.js'

// Indices follow the original outlines. In particular the turn from 2 to 7
// on block A includes the projecting bay for the vertical corner sign.
export const commercial=[
  [-174.75,-327.875,'hongfuA',33.2],
  [-172.875,-390.375,'hongfuB',31.6],
  [-16.25,-251.125,'jinzhong',24.7],
  [-13.5,-321,'pudong',40],
  [-14.5,-363.625,'eastOffices',40]
]

const blocks={
  hongfuA:{
    front:[2,4,7],
    plant:[[-159,-307,14.4,9.1,2.66],[-137,-294,15.2,8.3,2.13],[-112,-314,8.36,9,2.74]]
  },
  hongfuB:{
    front:[32],
    plant:[[-158,-369,18,8.1,2.64],[-115,-361,10.9,14.2,3.28]]
  },
  jinzhong:{
    front:[1,2,16],
    plant:[[-4,-181,9.5,13.42,2.75],[4,-222,8,9.83,1.91]]
  },
  pudong:{front:[2,5],plant:[[.12,-303,13.01,12,2.8]]},
  eastOffices:{front:[0,9],plant:[[.4,-345,13.36,16.18,3.9],[34,-346,8.5,10,2.26]]}
}

export function fitCommercial(data,site,rect){
  const block=blocks[site.id]
  if(!block)return
  site.commercial=block
  const {h,y,f:{pts}}=site
  for(const [x,z,w,d,rise] of block.plant){
    rect(data,face(site,0),x-site.x,z-site.z,w,d,h+rise+.16,h)
  }
  for(const edge of block.front){
    const i=edge*2,j=(i+2)%pts.length
    const x=pts[i],z=pts[i+1],dx=pts[j]-x,dz=pts[j+1]-z
    const span=Math.hypot(dx,dz)
    const bay=face({x:x+dx/2,z:z+dz/2,angle:Math.atan2(dz,dx),y:y-1.2},0)
    rect(data,bay,0,.197,span-.28,.595,5.83)
    if(site.id==='hongfuA'&&edge===4)rect(data,bay,0,.498,span,1.046,33.2,5.4)
  }
}

export function shopHeight(data,wall,x){
  const [u,v]=position(wall,x,.56)
  return data.land(u,v)-wall.site.y+.035
}
