import {LOD} from 'three'
import {baseHeight,gardenDisplays,festivalMonth} from '../geo/displays.js'
import {Masonry} from '../heritage/mesh.js'
import {M,finish,paint,festivalLetters,festivalTower} from '../heritage/finishes.js'

const {PI,sin,cos}=Math
const shell=paint(0x9c2719,.9,3,.27)
const edge=paint(0xffca55,3.68,0,.29)
const glow=paint(0xc83719,1.43,0,.22)
const silk=paint(0xffe8ac,2.21,3,.17)

function letter(g,x,y,z,w,row,col){
 const u=col*.25+.009,v=1-row*.25-.009
 const left=w/2
 for(const sign of [-1,1]){
  g.wall(x-left*sign,y,x+left*sign,y+w,sign*z,festivalLetters,[u,v-.232,u+.232,v])
 }
}

function roundel(g,r,id,near){
 const n=near?24:12,y=baseHeight+r
 const point=(a,d,z)=>[d*cos(a),y+d*sin(a),z]
 g.rod([0,y,-.194],[0,y,.194],r,shell,n)
 g.box(0,baseHeight,0,.54,.27,.374,M.bronze)
 for(const side of [1,-1]){
  const z=side*.204
  g.rod([0,y,z*.89],[0,y,z],r*.952,silk,n)
  for(let i=0;i<n;i++){
   const a=i*2*PI/n,b=(i+1)*2*PI/n
   g.quad(edge,point(a,r*.964,z),point(b,r*.964,z),point(b,r*.907,z*1.043),point(a,r*.907,z*1.043))
  }
  const petals=6+id
  for(let i=0;i<petals;i++){
   const q=2*PI/petals,a=i*q
   const at=(s,d)=>point(a+q*s,d,z*1.051)
   g.quad(id===3?M.lacquer:glow,at(0,.31),at(-.41,.652),at(0,.978),at(.41,.652))
   if(near)g.quad(M.bronze,at(0,.43),at(-.156,.641),at(0,.824),at(.156,.641))
  }
 }
 g.rod([0,y,-.235],[0,y,.235],.343,M.lamp,12)
}

function stage(g,{round,r,id,blocks},near){
 const h=baseHeight
 g.box(0,.626,0,11.642,h-.626,.586,shell)
 g.box(0,h-.152,0,11.592,.093,.603,edge)
 g.box(0,h-.051,0,11.602,.047,.612,M.bronze)
 if(round)roundel(g,r,id,near)
 else{
  g.box(0,h,0,2*r,2*r,.434,M.bronze)
  for(const sign of [1,-1]){
   const d=sign*(r-.038)
   g.wall(-d,h+.042,d,h+2*r-.041,sign*.224,festivalTower)
  }
 }
 for(let k=2;k<blocks.length;k++){
  const [a,b,v,t]=blocks[k],x=(a+b)/2,w=b-a
  const index=x<0?(k===2?1:0):(k===4?2:3)
  const print=Math.min(w-.188,t-h-.159)
  g.box(x,h,0,w-.08,t-h,v*2,shell)
  g.box(x,t-.118,0,w,.072,.59,edge)
  g.box(x,t-.048,0,w,.048,.57,M.bronze)
  letter(g,x,h+.026,v+.016,print,id%3,index)
  if(!near)continue
  for(const sign of [-1,1]){
   const u=x+sign*(w*.5-.105)
   g.box(u,h+.024,0,.041,t-h-.144,.582,M.gilt)
   for(let j=0;j<5;j++){
    const y=h+(t-h-.14)*(j+.5)/5
    g.box(u,y,0,.073,.036,.611,M.lamp)
   }
  }
 }
}

export function drawDisplays(root,y,level,uniforms){
 if(level<0||!uniforms.xaMonth)return
 const batch=new Masonry(level)
 for(const s of gardenDisplays(y))stage(batch.facade(s),s,level===2)
 const group=new LOD(),signs=batch.mesh(finish(uniforms))
 signs.name='Flower festival lights'
 group.add(signs)
 group.layers.enableAll()
 group.update=()=>{signs.visible=festivalMonth(uniforms.xaMonth.value)}
 group.update()
 root.add(group)
}
