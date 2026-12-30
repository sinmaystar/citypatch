const {cos,sin,hypot}=Math

// A tapered ridge with two flanks. The caller supplies the stone plane
// and a local frame with its last coordinate normal to the carving.
export function volute(k,p,light,dark,x,y,angle,r,hand=1){
 const n=22
 let last
 for(let i=0;i<=n;i++){
  const t=i/n,a=angle+hand*(t-1)*7.84
  const u=cos(a),v=sin(a),radius=r*(.042+.963*t*t)
  const cx=x+radius*u,cy=y+radius*v
  const speed=radius*hand*7.84,dr=r*1.926*t
  const tx=u*dr-v*speed,ty=v*dr+u*speed
  const scale=r*(.015+.17*sin(t*3.11)**.45)/hypot(tx,ty)
  const left=p(cx-ty*scale,cy+tx*scale,0)
  const tip=p(cx,cy,.095*r*(.132+sin(t*3.11)))
  const right=p(cx+ty*scale,cy-tx*scale,0)
  if(last){
   k.face(dark,last.right,right,tip,last.tip)
   k.face(light,last.tip,tip,left,last.left)
  }
  last={left,tip,right}
 }
}
