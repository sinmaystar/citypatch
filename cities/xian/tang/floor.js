import {P} from './material.js'

const {abs,ceil,min,max}=Math

// Insert short spans only at monument edges and feet. Shading stays in
// the floor mesh so seams have exactly the same grade as the walk surface.
function spans(width,stride,contacts,key,radius){
  const line=[-width*.5,width*.5]
  for(const p of contacts??[]){
    const k=p[key],d=p[radius]
    for(const s of [-1,1]){
      const edge=k+d*s
      if(abs(edge)>width*.5-.07)continue
      line.push(edge)
      const out=edge+p.fade*s
      if(abs(out)<width*.5-.07)line.push(out)
    }
  }
  line.sort((a,b)=>a-b)
  // Shadow edges already subdivide busy blocks. Only split a remaining
  // gap if it exceeds the maximum grade sampling distance.
  const grid=[line[0]]
  for(const b of line){
    const a=grid.at(-1)
    if(b-a<.063)continue
    const n=ceil((b-a)/stride)
    for(let j=1;j<n;j++)grid.push(a+(b-a)*j/n)
    grid.push(b)
  }
  return grid
}

function light(contacts,x,z){
  let value=1
  for(const p of contacts){
    const r=abs(x-p.x)-p.w,s=abs(z-p.z)-p.d
    const dist=max(0,r,s)
    if(dist>=p.fade)continue
    const f=1-dist/p.fade
    value=min(value,1-.739*f*f)
  }
  return value
}

export function paving(batch,site){
  const g=batch.facade(site)
  const {w,d,x,z,height,lights}=site
  const stride=site.stride??(batch.level<0?26:batch.level<1?13:batch.level===1?6.55:3.35)
  const finish=lights?P.walkstone:P.flag
  const contacts=batch.level===2?site.contact:null
  const u=spans(w,stride,contacts,'x','w'),v=spans(d,stride,contacts,'z','d')
  const vertex=(a,b)=>{
    let warm=0,cool=0
    if(lights&&batch.level>=0)for(const p of lights){
      const dist=((x+a-p.x)**2+(z+b-p.z)**2)/(p.r*p.r)
      if(dist>=1)continue
      const power=p.gain*(1-dist)**2/(1+2*dist)
      if(p.cool)cool+=power
      else warm+=power
    }
    return {pt:[a,height(x+a,z+b),b],warm,cool,shade:contacts?light(contacts,a,b):1}
  }
  const line=j=>u.map(a=>vertex(a,v[j]))
  let back=line(0)
  for(let j=1;j<v.length;j++){
    const front=line(j)
    for(let i=1;i<u.length;i++){
      const a=front[i-1],b=front[i],c=back[i],d=back[i-1]
      g.quad(finish,a.pt,b.pt,c.pt,d.pt,[a.warm,a.cool,b.warm,b.cool,c.warm,c.cool,d.warm,d.cool],
        [a.shade,b.shade,c.shade,d.shade])
    }
    back=front
  }
}
