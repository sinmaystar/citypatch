import {writeFileSync as write} from 'node:fs'
import assert from 'node:assert/strict'
export async function books(page,shot,out,mode){
  const c=Math.cos(.667),s=Math.sin(.667)
  const world=([u,y,v])=>[-3192.125+c*u-s*v,y+2.142,-2416.6625+s*u+c*v]
  const place=async(u,v,r=0,hour=12.884)=>{
     await page.evaluate(([x,y,z,yaw,hour])=>{
        const {g,hud}=qa
        g.sg.weather.set({mode:'clear',hour,rate:0})
        qa.clear();g.arrive({x,z,y,yaw,pitch:-.047,raw:true})
        g.city.graphics.update(true);qa.advance(5)
        hud.hidden=true
        window.books=g.city.people.books
     },[...world([u,0,v]),.667+r,hour])
  }
  async function view(id,eye,target,fov=54){
     await page.evaluate(([eye,target,fov])=>{
       const g=qa.g,c=g.camera
       g.hero.visible=false;c.position.fromArray(eye);c.lookAt(...target);c.fov=fov;c.near=.025
       c.updateProjectionMatrix();c.updateMatrixWorld()
     },[world(eye),world(target),fov])
     await shot(id)
  }
  await place(36.978,-24.933,.31)
  const survey=await page.evaluate(()=>{
     const {sg}=qa.g
     const test=(x,y,z)=>{
       const p={x,z},h=sg.ground(x,z,y+.23)
       const hit=!!sg.push(p,y,.367,1.79,.31)
       return {hit,y,h,gap:Math.hypot(p.x-x,p.z-z),x,z}
     }
     const tracks=[]
     for(const w of books.guests){
        const t=test(w.x,w.y,w.z)
        const issues=[]
        if(w.route)for(let d=0;d<w.route.length;d+=.081){
          const {x,z}=w.route.at(d,w.offset,{})
          const q=test(x,w.y,z)
          if(!q.hit&&Math.abs(q.h-w.y)<.049)continue
          if(!issues.length||d-issues.at(-1).end>.095)issues.push({d,q})
          issues.at(-1).end=d
        }
        tracks.push({style:w.style,id:w.identity,t,issues})
     }
     const stops=[]
     for(const v of [-31,-30.4,-29.5,-28.9,-24.64,-23.7]){
        const ranges=[]
        for(let u=17;u<57;u+=.217){
           const q=test(-3192.125+Math.cos(.667)*u-Math.sin(.667)*v,2.142,-2416.6625+Math.sin(.667)*u+Math.cos(.667)*v)
           if(q.hit||Math.abs(q.h-q.y)>.049)continue
           if(!ranges.length||u-ranges.at(-1)[1]>.224)ranges.push([u,0])
           ranges.at(-1)[1]=u
        }
        stops.push([v,ranges.filter(([a,b])=>b-a>1.13)])
     }
     return {tracks,stops,count:books.visible.length,entered:qa.g.p.toArray()}
  })
  console.log('At counter',survey.entered,survey.count,survey.tracks.map(t=>[t.style,t.t.hit,t.issues.length]))
  await shot('arrival')
  await view('shop',[36.978,1.561,-24.933],[39.211,1.58,-32.226],51)
  await view('length',[45.891,1.498,-26.895],[33.691,1.563,-26.742],58)
  await view('friends',[31.634,1.547,-26.071],[30.315,1.327,-29.448],43)
  if(mode.includes('Motion'))for(let i=0;i<66;i++){
     await page.evaluate(()=>qa.advance(2))
     await view('gesture'+String(i).padStart(3,'0'),[31.634,1.547,-26.071],[30.315,1.327,-29.448],36)
  }
  await view('entrance',[35.151,1.568,7.212],[35.151,1.525,-11.162],55)
  await view('outside',[37.16,1.49,-28.735],[35.28,1.34,-30.41],47)
  await place(39.014,-37.195,1.61)
  await view('fromdoor',[39.116,1.601,-33.344],[39.02,1.208,-37.59],56)
  await view('book',[38.935,1.535,-38.735],[39.925,1.413,-37.693],47)
  await view('table',[41.233,1.672,-37.946],[40.112,1.253,-38.147],59)
  const greet=await page.evaluate(()=>{
     const {g}=qa
     qa.clear();qa.push('KeyE');qa.advance(1);qa.clear();qa.advance(9)
     return [g.near()?.text,books.guests[3].speak]
  })
  console.log('E',greet)
  await shot('chat')
  const camera=await page.evaluate(()=>{
    const {g}=qa
    const poses=[]
    for(let i=0;i<378;i++){
      g.yaw+=Math.PI/176
      qa.step()
      const a=g.p.clone();a.y+=1.174
      const d=g.camera.position.clone().sub(a)
      const limit=g.sg.trace(a,d.normalize(),a.distanceTo(g.camera.position))
      poses.push([g.yaw,g.camDist,a.distanceTo(g.camera.position)-limit,+g.hero.visible,g.sg.soffit(g.p.x,g.p.z,g.p.y),g.p.toArray(),g.camera.position.toArray()])
    }
    return poses
  })
  console.log('Occluded',camera.filter(a=>a[2]>.116).length,'missing',camera.filter(a=>!a[3]).length,
    'min',Math.min(...camera.map(a=>a[1])),'maxDiff',Math.max(...camera.slice(1).map((q,i)=>Math.abs(q[1]-camera[i][1]))))
  await shot('turn')
  const travel=await page.evaluate(()=>{
    const g=qa.g,result=[]
    for(const hz of [24,60]){
      const d=books.walkers.map(()=>0),wait=d.slice(),stop=d.slice()
      let min=10,pair
      const list=books.guests,dt=1/hz
      for(let frame=0;frame<hz*169;frame++){
          g.t+=dt;books.update(dt)
          for(let i=0;i<books.walkers.length;i++){
             const w=list[i]
             d[i]+=w.speed*dt
             stop[i]=w.speed<.05?stop[i]+dt:0
             wait[i]=Math.max(wait[i],stop[i])
             for(let j=i+1;j<list.length;j++){
               let dist=Math.hypot(w.x-list[j].x,w.z-list[j].z)
               if(dist<min){min=dist;pair=[i,j]}
             }
          }
      }
      result.push({hz,d,wait,min,pair})
    }
    return result
  })
  console.log(travel)
  await place(36.978,-24.933,.31,23.23)
  const night=await page.evaluate(()=>books.visible.length)
  await view('closed',[36.978,1.561,-24.933],[39.211,1.58,-32.226],51)
  write(out+'/visitors.json',JSON.stringify({survey,greet,travel,night,camera},null,2))
  if(mode.includes('Strict')){
    assert.ok(!survey.tracks.some(t=>t.t.hit||t.issues.length||Math.abs(t.t.y-t.t.h)>.053))
    assert.equal(survey.count,7)
    assert.equal(night,0)
    assert.ok(greet[1]>2)
    assert.ok(camera.every(a=>a[2]<.116&&a[3]&&a[1]>1.16))
    assert.ok(camera.slice(1).every((q,i)=>Math.abs(q[1]-camera[i][1])<.19))
    for(const q of travel){
       assert.ok(q.min>.683)
       assert.ok(Math.min(...q.d)>124)
       assert.ok(Math.max(...q.wait)<5)
    }
  }
}
