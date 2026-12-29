import {paint} from '../heritage/finishes.js'

const {sin,cos,PI}=Math
const sides=[-1,1]
const lamp=color=>paint(color,2.92,0,.077,2)
const indigo=lamp(0x4e53ac)
const white=lamp(0xe8e2ed)
const blue=lamp(0x47b6e5)
const jade=lamp(0x19d889)
const rose=lamp(0xe03f83)
const yellow=lamp(0xf0b842)
const dark=paint(0x21152a,.099)

// Painted lights on the museum's north return. The lion, silk ball and
// cloud ribbons share the wall batch and separate in depth at the edges.
export function dance(g,x,y,z){
  const pt=(u,v,d)=>[x+u,y+v,z+d*.005]
  g.wall(x-3.569,y-1.887,x+3.569,y+1.887,z,dark)
  function flower(u,v,r,level,ink,n=12,leaves=0){
    const centre=pt(u,v,level)
    const rim=i=>{
      const t=2*PI*i/n,q=r*(leaves?.796+.204*cos(t*leaves):1)
      return pt(u+q*cos(t),v+q*sin(t),level)
    }
    for(let i=0;i<n;i++)g.quad(ink,centre,rim(i),rim(i+1),centre)
  }
  function stroke(u,v,r,phase,ink,depth){
    const edge=(j,t)=>{
      const a=phase+j*.413,d=r*(1-j*.051)+t
      return pt(u+cos(a)*d,v+sin(a)*d,depth)
    }
    for(let j=0;j<16;j++)g.quad(ink,edge(j,0),edge(j,.061),edge(j+1,.061),edge(j+1,0))
  }
  for(const [u,v,color] of [[-2.71,.577,indigo],[-2.639,-.986,rose],[2.414,.61,jade],[2.74,-.939,jade]]){
    flower(u,v,.578,1,color,24,6)
    flower(u,v,.331,2,blue,20,5)
    flower(u,v,.122,3,white,8)
    stroke(u-.576,v+.572,.352,.637,color,3)
    flower(u+.523,v+.641,.091,3,white,6)
  }
  for(let i=-1;i<=1;i++)flower(-1.66,.173+i*.887,.331,2,i===0?rose:white,8)
  flower(.713,-.575,.967,1,white,24,8)
  flower(.713,-.575,.676,2,indigo,24,8)
  stroke(.684,-.558,.641,1.593,blue,3)
  flower(0,.532,.929,2,white,24,8)
  flower(0,.426,.687,3,indigo)
  for(const s of sides){
    flower(s*.724,1.082,.297,2,white)
    flower(s*.724,1.082,.147,3,rose)
    flower(s*.416,.749,.423,4,white,24,8)
    flower(s*.416,.749,.276,5,blue)
    flower(s*.369,.746,.19,6,dark)
    flower(s*.421,.824,.064,7,white,8)
    flower(s*.313,.174,.283,5,white)
    flower(.672+.628*s,-1.318,.232,4,white)
  }
  flower(0,1.171,.172,6,yellow)
  flower(0,.247,.22,7,rose)
  flower(-.648,-.839,.586,4,blue,20)
  flower(-.648,-.839,.484,5,rose,24,6)
  flower(-.648,-.839,.338,6,yellow,24,6)
  flower(-.648,-.839,.204,7,white,12)
}
