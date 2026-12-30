import {P} from './material.js'

const {PI,sin,cos}=Math

export function clock(g,x,y,z,r){
  if(g.level<1)return
  g.rod([x,y,z-.108],[x,y,z],r,P.oxide,24)
  const face=[x,y,z+.012]
  const at=a=>[x+r*.946*sin(a),y+r*.946*cos(a),z+.012]
  for(let i=0;i<24;i++){
    const a=i*PI/12,b=(i+1)*PI/12
    g.quad(P.dial,face,at(b),at(a),face,[0,0,sin(b),cos(b),sin(a),cos(a),0,0])
  }
}
