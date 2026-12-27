function steps(a,cell,source,target){
 const queue=[[source]],known=new Set([source.join(',')])
 for(let k=0;k<queue.length;k++){
    const path=queue[k],[x,z]=path.at(-1)
    if(x===target[0]&&z===target[1])return path.map(q=>cell(...q))
    for(const [dx,dz] of [[-1,0],[1,0],[0,-1],[0,1]]){
       const next=[x+dx,z+dz],key=next.join(',')
       if(known.has(key)||a.plan[2*z+1+dz]?.[2*x+1+dx]!==' ')continue
       if(a.plan[2*next[1]+1]?.[2*next[0]+1]!==' ')continue
       known.add(key);queue.push([...path,next])
    }
 }
 throw Error('Canopy Park path is disconnected')
}
export function mazeSite({layout:a,origin:[x0,z0],yaw,level,boards}){
 const {cos,sin,abs,atan2}=Math
 const [mx,mz]=a.center,mc=cos(a.rotation),ms=sin(a.rotation)
 const [cx,cz,,rise]=a.tower,[toe,lip,trail,treads,span]=a.steps
 const c=cos(yaw),s=sin(yaw)
 const world=(x,z)=>[x0+x*c-z*s,z0+x*s+z*c]
 const terminal=(x,z)=>[(x-x0)*c+(z-z0)*s,-(x-x0)*s+(z-z0)*c]
 const local=(x,z)=>[(x-mx)*mc+(z-mz)*ms,(z-mz)*mc-(x-mx)*ms]
 const mazePos=(x,z)=>[mx+mc*x-ms*z,mz+ms*x+mc*z]
 const height=a.plan.length>>1,width=a.plan[0].length>>1
 const col=(width-1)*.5,row=(height-1)*.5
 const cell=(i,j)=>[(i-col)*a.step,(j-row)*a.step]
 const axis=yaw+a.rotation
 const pt=(u,v,y=level,face=0)=>{
    const [x,z]=world(...mazePos(u,v))
    return {x,y,z,yaw:axis+face}
 }
 const inside=(x,z)=>{
    const [u,v]=local(...terminal(x,z))
    return abs(u)<width*.5*a.step+.264&&abs(v)<height*.5*a.step+.264
 }
 const tree=(x,z,t)=>pt(...cell(x,z),level,t)
 const stair=pt(...a.anchors.stair,level,Math.PI/2)
 const approach=pt(...a.anchors.approach)
 const entry=pt(...a.anchors.entry)
 const tower=pt(cx,cz,level+rise,Math.PI/2)
 const exit=pt(...a.anchors.exit,level,Math.PI/2)
 const climb=[stair]
 for(let j=1;j<=treads;j++)climb.push(pt(toe+(j-.5)*(lip-toe)/treads,trail,level+rise*j/treads,Math.PI/2))
 climb.push(tower)
 const path=[approach,entry,...steps(a,cell,a.entrance,a.end).map(([x,z])=>pt(x,z)),...climb]
 const returning=[...climb.slice().reverse(),...steps(a,cell,a.end,a.exit).map(([x,z])=>pt(x,z)),exit,pt(...a.anchors.departure)]
 function orient(list){
    return list.map((q,j)=>{
       if(j>=list.length-1)return q
       const next=list[j+1]
       return {...q,yaw:atan2(next.x-q.x,q.z-next.z)}
    })
 }
 const plaques=a.plaques.map(q=>tree(...q))
 // Wayfinding uses only the open edges of the hedge plan. Recompute
 // on a requested hint, including dead ends off the shortest walk.
 function guide(pos,index){
    const [u,v]=local(...terminal(pos.x,pos.z))
    const i=Math.round(u/a.step+col),j=Math.round(v/a.step+row)
    const target=index===3?a.end:a.plaques[index].slice(0,2)
    const landing=u>toe-.706&&u<toe+.001&&abs(v-trail)<span*.5
    if(a.plan[2*j+1]?.[2*i+1]==='.'||landing){
       if(index===3)return climb.filter(y=>y.y>pos.y+.007).concat(tower)
       return climb.slice().reverse().filter(y=>y.y<=pos.y+.009).concat(tree(...a.end,0))
    }
    const start=a.plan[2*j+1]?.[2*i+1]===' '?[i,j]:u>9&&v<8?a.exit:a.entrance
    const route=steps(a,cell,start,target).map(([x,z])=>pt(x,z))
    return index===3?[...route,...climb]:route
 }
 return {entry,approach,stair,tower,exit,plaques,boards,inside,guide,path:orient(path),returning:orient(returning)}
}
