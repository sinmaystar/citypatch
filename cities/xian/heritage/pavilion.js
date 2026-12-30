import {M,paint} from './finishes.js'

const {cos,sin,PI}=Math
const tile=paint(0x726b60,.19,4,.224)
const timber=paint(0x683124,.64,3,.135)
const red=paint(0x882f21,.82,3,.11)
const crest=paint(0x544b41,.31,3,.18)

export function pavilion(batch,site){
 const {eave,h,posts}=site
 const {level}=batch,g=batch.facade(site)
 const turn=PI/4,corner=turn/2
 const end=h-.614
 const along=(i,t)=>{
  const a=i*turn+corner
  const r=3.48*(1-t)+.14*t
  return [cos(a)*r,eave+(end-eave)*t*(.39+.61*t)+.39*(1-t)**2,sin(a)*r]
 }
 const center=(i,t)=>{
  const a=i*turn+turn,r=3.21*(1-t)+.14*t
  return [cos(a)*r,eave+(end-eave)*t*(.39+.61*t),sin(a)*r]
 }
 const n=level<=0?1:level===1?3:6
 for(let i=0;i<8;i++){
  for(let j=0;j<n;j++){
   const t=j/n,s=(j+1)/n
   const a=along(i,t),b=along(i+1,t),c=along(i+1,s),d=along(i,s)
   const v=center(i,t),u=center(i,s)
   g.quad(tile,b,v,u,c,[0,t*1.51,.69,s*1.51])
   g.quad(tile,v,a,d,u,[.69,t*1.51,1.38,s*1.51])
   if(level>0)g.rod(a,d,.076,crest,5,.078,false)
   if(!j&&level>0){
    for(const [l,r] of [[a,v],[v,b]]){
     g.rod(l,r,.084,M.drip,6,.084,false)
    }
   }
  }
  if(level<0)continue
  const [x,z]=posts[i],[u,v]=posts[(i+1)%8]
  const shape=level===2?10:5
  g.rod([x,-.38,z],[x,eave-.19,z],.146,red,shape,.118,false)
  g.rod([x,eave-.34,z],[u,eave-.34,v],.198,timber,5,.198,false)
  if(level>0){
   g.rod([x,-.28,z],[x,.39,z],.248,M.coping,8,.228)
   g.rod([x,eave-.58,z],[x,eave-.11,z],.219,timber,6,.46)
   g.rod([x,eave-.13,z],along(i,0),.055,M.walnut,5,.093,false)
   const a=[x,eave-.12,z],b=[u,eave-.12,v]
   g.quad(M.soffit,a,b,[0,end-.43,0],[0,end-.43,0])
  }
 }
 g.rod([0,end-.12,0],[0,h-.11,0],.283,M.bronze,8,.138)
 g.rod([0,h-.14,0],[0,h+.13,0],.123,M.bronze,8,.011)
}
