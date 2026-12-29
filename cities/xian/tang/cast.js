import {paint} from '../heritage/finishes.js'

// Broad cast surfaces, dark recesses and rubbed edges share an alloy.
// Only metal exposed to hands and weather carries the brighter gilding.
export const metal={
  bronze:paint(0x896644,1,8,.36),
  coat:paint(0x79644d,.94,8,.37),
  green:paint(0x5a5746,.81,8,.27),
  old:paint(0x50463a,.86,8,.35),
  shade:paint(0x302822,.69,8,.19),
  edge:paint(0xa9824f,1.07,8,.55),
  skin:paint(0x956e4d,1.08,8,.46),
  joint:paint(0x392e23,.71,8,.19),
  trim:paint(0xb58b52,1.12,8,.58)
}

const {cos,sin,PI,sqrt,max,min}=Math
const circles=[]
const up=[0,1,0],side=[1,0,0],forward=[0,0,1]
export const scaleBy=(a,s)=>[a[0]*s,a[1]*s,a[2]*s]
export const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
export const advance=(a,b,s)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s]
export const between=(a,b,t)=>advance(a,sub(b,a),t)
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>scaleBy(a,1/sqrt(max(dot(a,a),1e-15)))
const circle=n=>circles[n]??=Array.from({length:n},(_,i)=>{
  const t=2*PI*i/n
  return [sin(t),cos(t),t]
})

// Parallel transport the cross section along a limb, horn, rein or lock of hair.
// The first section measures width along local X where possible. Where two
// skins meet at a pole, a small final radius keeps their tangent well defined.
function planes(rows,vertical){
  let u=side
  const last=rows.length-1
  return rows.map((row,i)=>{
    if(vertical)return [side,forward]
    const t=unit(sub(rows[min(i+1,last)],rows[max(i-1,0)]))
    if(Math.abs(dot(t,u))>.977)u=Math.abs(t[1])<.65?up:forward
    u=unit(advance(u,t,-dot(u,t)))
    return [u,cross(u,t)]
  })
}

export function cast(batch,site,x,y,z,size,angle,hero=false){
  const [a,b]=batch.district.point(site,x,z)
  const g=batch.facade({x:a,y:site.y+y,z:b,angle:site.angle+angle})
  const fine=g.level===2,close=fine&&(hero||size>=2.3),far=g.level<1
  const cuts=close?12:fine?7:far?4:6
  const point=(u,v,w)=>[u*size,v*size,w*size]
  // Each row is [x,y,z,width radius,depth radius,occlusion,fold phase].
  // Normals derived from neighbouring spans retain the arched crest of the
  // horse and the change of curvature across a hanging sleeve.
  function shell(rows,p,n=cuts,vertical=false,fold=0,flutes=6){
    if(hero&&p.layer===8)p={...p,lamp:22}
    const frames=planes(rows,vertical),last=rows.length-1
    const ring=circle(n)
    const mesh=rows.map(([x,y,z,r,d=r,,phase=0],i)=>{
      const [u,v]=frames[i]
      return ring.map(([s,c,t])=>{
        const f=1+fold*cos(flutes*t+phase)
        const l=max(.00015,r)*s*f,h=max(.00015,d)*c*f
        return point(x+u[0]*l+v[0]*h,y+u[1]*l+v[1]*h,z+u[2]*l+v[2]*h)
      })
    })
    function normals(i){
      const row=mesh[i],prev=mesh[max(i-1,0)],next=mesh[min(i+1,last)]
      return row.map((v,j)=>{
        const edge=sub(row[(j+1)%n],row[(j+n-1)%n])
        return unit(cross(edge,sub(next[j],prev[j])))
      })
    }
    let low=normals(0)
    for(let i=1;i<=last;i++){
      const high=normals(i),r=mesh[i-1],t=mesh[i]
      const q=rows[i-1][5]??1,h=rows[i][5]??1
      const shade=[q,q,h,h]
      for(let j=0;j<n;j++){
        const k=(j+1)%n
        g.quad(p,r[j],r[k],t[k],t[j],[j/n,(i-1)/last,(j+1)/n,i/last],shade,
          [low[j],low[k],high[k],high[j]])
      }
      low=high
    }
  }
  function upright(rows,p,n=cuts,fold=0,k){
    shell(rows,p,n,true,fold,k)
  }
  function oval(x,y,z,w,h,d,p,n=cuts,tilt=0){
    const rows=close?5:fine?4:3
    const lines=[]
    for(let i=0;i<=rows;i++){
      const t=i*PI/rows,r=sin(t),v=-cos(t)
      lines.push([x,y+v*h,z+tilt*v,w*r,d*r,.79+.21*r])
    }
    upright(lines,p,n)
  }
  // Narrow seams, ties and rings do not need another set of normal vectors.
  function line(points,r,p,end=r,n=close?5:3){
    let last=scaleBy(points[0],size)
    for(let i=1;i<points.length;i++){
      const q=scaleBy(points[i],size)
      g.rod(last,q,r*size,p,n,size*(i===points.length-1?end:r),false)
      last=q
    }
  }
  function loop(center,axis1,axis2,r,p,n=close?14:7){
    const path=circle(n).map(([s,c])=>advance(advance(center,axis1,s),axis2,c))
    line([...path,path[0]],r,p)
  }
  return {g,size,point,cuts,fine,close,far,hero,shell,upright,oval,line,loop}
}
