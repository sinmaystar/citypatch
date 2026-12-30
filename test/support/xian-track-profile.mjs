import assert from 'node:assert/strict'
import {closest,index,key} from '../../src/engine/survey/data.js'
import lines from '../../cities/xian/overhead/lines.json' with {type:'json'}

const {abs,hypot,floor,min,max}=Math

function slopes(data,f){
  const {pts:p,profile:{y,starts}}=f
  let checked=0
  for(let i=2;i<p.length;i+=2){
    const x=p[i-2],z=p[i-1],dx=p[i]-x,dz=p[i+1]-z
    const k=starts[i/2-1],n=starts[i/2]-k
    const step=hypot(dx,dz)/n
    let prev=data.grade(x,z)+y[k]
    for(let j=1;j<=n;j++){
      const h=data.grade(x+dx*j/n,z+dz*j/n)+y[k+j]
      assert.ok(abs(h-prev)<=step*(f.rapid===0?.0481:.0351)+.00002,'Grade at '+x+','+z)
      prev=h
      checked++
    }
  }
  return checked
}

function paired(data,pairs,f){
  const p=f.pts
  let samples=0
  for(let i=2;i<p.length;i+=2){
    const dx=p[i]-p[i-2],dz=p[i+1]-p[i-1],d=hypot(dx,dz)
    for(let a=.5;a<=d;a+=12){
      const x=p[i-2]+a*dx/d,z=p[i-1]+a*dz/d
      const y=data.roadY(f,x,z)
      for(const g of pairs.get(key(floor(x/64),floor(z/64)))??[]){
        if(g===f||g.name!==f.name)continue
        const hit=closest(g,x,z,8**2)
        if(!hit||abs(dx*(hit.x-x)+dz*(hit.z-z))>d*.82)continue
        assert.ok(abs(data.roadY(g,hit.x,hit.z)-y)<.25,'Split rail bed at '+x+','+z)
        samples++
      }
    }
  }
  return samples
}

function above(data,x,z,top,bottom){
  let a=Infinity,b=-Infinity
  for(const f of data.ways){
    if(f.name!==top&&f.name!==bottom)continue
    const hit=closest(f,x,z,20**2)
    if(!hit)continue
    const h=data.roadY(f,hit.x,hit.z)
    if(f.name===top)a=min(a,h)
    else b=max(b,h)
  }
  assert.ok(Number.isFinite(a-b)&&a-b>6,'Clearance at '+x+','+z)
}

export function trackProfiles(data){
  const pairs=new Map()
  let steps=0,crossSections=0
  for(const f of data.ways)if(f.rapid!=null){
    steps+=slopes(data,f)
    if(f.name===lines[f.rapid])index(pairs,f,9)
  }
  for(const f of data.ways)if(f.rapid!=null&&f.name===lines[f.rapid]){
    crossSections+=paired(data,pairs,f)
  }
  assert.ok(steps>24000&&crossSections>9500)
  above(data,-8160,-15760,lines[14],'泾渭大道')
  above(data,-8172,-15796,'西安北环线','泾渭大道')
  above(data,9831,4059,lines[5],'临湾路')
  above(data,-13806,-19488,'底张大街',lines[14])
  above(data,10616,3134,'包西高速线','等驾坡路高架')
  above(data,-36706,-4624,'徐兰高速线','西安外环高速')
  console.log('Xi’an rail profiles',{steps,crossSections})
}
