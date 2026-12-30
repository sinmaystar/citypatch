import {siteDetail} from '../render/site-detail.js'
import {pilgrim} from './pilgrim.js'
import {wing} from './wing.js'
import {hall} from './halls.js'
import {pagoda} from './pagodas.js'
import {tower} from './towers.js'
import {celebration} from './festival.js'
import {Masonry} from './mesh.js'
import {finish} from './finishes.js'
import {terrace} from './terraces.js'
import {face,position} from './layout.js'
import {galleryDoors} from './leaves.js'

function gallery(root,site){
 const lights=root.userData.emitters??=[]
 for(let side=0;side<4;side++){
  const frame=face(site,side),count=Math.round(frame.w*2/5)
  for(let i=0;i<count;i++){
   const [x,z]=position(frame,frame.w*((2*i+1)/count-1),frame.d-3.2)
   lights.push({x,y:site.y+site.deck,z,k:0,r:6.6,gain:.69})
  }
 }
}

function landmark(site,level,uniforms){
 const shell=new Masonry(level)
 terrace(shell,site)
 tower(shell,site)
 return shell.mesh(finish(uniforms))
}

export function drawHeritage(root,data,tile,level,uniforms){
 let batch
 for(const site of data.heritage){
  if(Math.floor(site.x/256)*256!==tile.x||Math.floor(site.z/256)*256!==tile.z)continue
  if(site.id==='bell'&&level>=1&&uniforms.xaMonth)root.add(celebration(site,uniforms))
  if(site.id==='bell'&&level>=0)root.add(galleryDoors(site,level,uniforms))
  if(site.arch&&level===2){
   root.add(siteDetail(landmark(site,2,uniforms),landmark(site,1,uniforms),uniforms.xaRaster,.123))
   gallery(root,site)
   continue
  }
  batch??=new Masonry(level)
  if(site.id==='quarter')wing(batch,site)
  else if(site.id==='hall')hall(batch,site)
  else if(site.id==='pilgrim')pilgrim(batch,site)
  else{
   terrace(batch,site)
   if(site.arch){
    tower(batch,site)
    if(level>=1)gallery(root,site)
   }
   else pagoda(batch,site)
  }
 }
 if(batch?.used)root.add(batch.mesh(finish(uniforms)))
}
