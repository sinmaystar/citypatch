import {ShapeUtils,Vector2} from 'three'
import {P} from './finish.js'

function coping(g,a,h,p=P.granite){
  g.wall(-a,h-.72,a,h,.043,p)
  if(a>1.13){
    if(g.level===2)g.box(0,h-.027,-.132,2*a-.12,.101,.423,P.silver)
    else g.floor(-a+.06,-.344,a-.06,.079,h+.074,P.silver)
    g.floor(-a+.31,-.912,a-.31,-.344,h+.033,P.roof,undefined,[.44,.44,.96,.96])
  }
  if(g.level===2){
    g.box(0,h-.116,.052,a*2+.07,.116,.168,P.zinc)
    g.box(0,h-.796,.047,a*2,.096,.146,P.dark)
  }
}

function curtain(g,a,b,h,p){
  const w=2*a
  const floors=Math.max(1,Math.round((h-b-1.3)/3.38))
  const columns=Math.max(1,Math.round(w/1.53))
  const dy=(h-b-1.15)/floors,dx=w/columns
  g.wall(-a,b,a,h,0,P.slate)
  g.wall(-a,b+.37,a,h-.78,.031,p,[0,0,columns,floors],[.62,.62,1,1])
  if(g.level<0||a<.86)return
  coping(g,a,h,P.silver)
  for(let k=0;k<floors;k++){
    const y=b+k*dy
    g.wall(-a,y,a,y+.65,.053,P.slate)
    if(g.level===2){
      g.wall(-a,y+.62,a,y+.71,.067,P.zinc)
      if(k%4===0)g.box(0,y+.22,.092,w,.148,.192,P.silver)
    }
  }
  const count=Math.min(columns,Math.max(1,Math.round(columns/4)))
  for(let j=0;j<=count;j++){
    const x=(w-.344)*j/count-a+.172
    const end=j===0||j===count
    const width=end?.352:.197
    if(g.level===2){
      g.box(x,b,.127,width,h-b-.09,.279,end?P.cream:P.silver)
      g.wall(x-width*.29,b+.34,x+width*.29,h-.56,.278,P.zinc)
    }else g.wall(x-width/2,b,x+width/2,h-.09,.153,P.silver)
  }
  if(g.level===2)for(let j=1;j<columns;j++){
    const x=j*dx-a
    g.wall(x-.034,b,x+.034,h-.83,.082,P.iron)
  }
}

function flats(g,a,b,h,p){
  g.wall(-a,b,a,h,0,p,undefined,[.7,.7,1,1])
  const n=Math.max(1,Math.round((h-b-1)/3.05)),dy=(h-b-1)/n
  const count=Math.floor(a*2/3.02)
  if(count&&g.level<0)g.wall(-a*.89,b+.64,a*.89,h-1.32,.027,P.pane,[0,0,count*2,n])
  if(g.level<0)return
  coping(g,a,h,P.cream)
  if(!count)return
  const span=a*2/count
  for(let i=0;i<count;i++){
    const x=span*(i+.5)-a
    const width=i%4===1?span*.407:Math.min(1.2,span*.311)
    for(let k=0;k<n;k++){
      const y=b+k*dy+.79
      g.wall(x-width,y,x+width,y+dy-.98,.046,P.pane,[i*3,k,i*3+3,k+1])
      if(g.level<2)continue
      if(i%4===1){
        g.box(x,y-.512,.168,width*2+.11,.58,.381,P.cream)
        g.wall(x-width,y-.421,x+width,y-.071,.371,P.louvre)
      }else g.wall(x-width-.056,y-.17,x+width+.056,y,.106,P.cream)
      if(i%4===2&&k%3!==0){
        g.box(x+width-.46,y-.585,.223,.863,.542,.39,P.white)
        g.wall(x+width-.727,y-.52,x+width-.118,y-.114,.429,P.louvre)
      }
    }
    if(i%4===1&&g.level===2)for(const dir of [-1,1]){
      g.box(x+dir*width,b,.132,.191,h-b-.138,.331,P.cream)
    }
  }
}

function retail(g,a,b,h){
  g.wall(-a,b,a,h,0,P.stone,undefined,[.51,.51,1,1])
  if(a>.7){
    const y=b>0?b+.64:4.9
    const n=Math.max(1,Math.round((h-y-.72)/3.91))
    const span=(h-y-.72)/n,count=Math.max(1,Math.round(a*2/1.52))
    for(let k=0;k<n;k++){
      const start=y+span*k
      g.wall(-a+.29,start,a-.29,start+span-.66,.036,P.glass,[0,k,count,k+1])
      if(g.level===2)g.box(0,start-.262,.096,a*2,.174,.241,P.granite)
    }
    if(g.level===2){
      for(let k=0;k<=count;k++){
        const x=k*(a*2-.55)/count-a+.275
        if(k%4===0||k===count){
          g.box(x,y-.53,.16,.432,h-y+.28,.31,P.slate)
          g.wall(x-.101,y-.326,x+.101,h-.65,.331,P.zinc)
        }else g.box(x,y-.092,.076,.066,h-y-.56,.134,P.bronze)
      }
    }
  }
  if(g.level>=0)coping(g,a,h,P.stone)
}

function office(g,a,b,h,school){
  const wall=school?P.brick:P.cream
  g.wall(-a,b,a,h,0,wall,undefined,[.69,.69,1,1])
  const n=Math.max(1,Math.round((h-b-1.3)/3.67)),dy=(h-b-1)/n
  const span=Math.max(1,Math.round(a*2/5.13)),w=(a*2-.55)/span
  if(a<1.34)return
  for(let k=0;k<n;k++){
    const y=b+k*dy
    if(g.level<2){
      g.wall(-a+.352,y+.9,a-.352,y+dy-.35,.039,P.pane,[0,k,span*3,k+1])
      continue
    }
    for(let j=0;j<span;j++){
      const x=(j-.5*(span-1))*w,d=w*.431
      g.wall(x-d,y+.96,x+d,y+dy-.34,.043,P.glass,[j*3,k,j*3+3,k+1])
      g.wall(x-.05,y+.96,x+.05,y+dy-.34,.091,P.zinc)
      g.wall(x-d,y+.95,x+d,y+1.076,.119,P.iron)
    }
    g.box(0,y+.847,.12,a*2,.109,.277,school?P.cream:P.granite)
  }
  if(g.level<0)return
  for(let i=0;i<=span;i++){
    const x=(i-span*.5)*w
    if(i%3&&!school)continue
    if(g.level<2)g.wall(x-.182,b,x+.182,h-.092,.126,school?P.cream:P.granite)
    else g.box(x,b,.126,.364,h-b-.092,.327,school?P.cream:P.granite)
  }
  coping(g,a,h,school?P.cream:P.stone)
}

export function building(batch,s){
  const {x,z,ring,base,h,finish}=s
  const points=[]
  for(let i=0;i<ring.length;i+=2)points.push(new Vector2(ring[i]-x,ring[i+1]-z))
  if(!ShapeUtils.isClockWise(points))points.reverse()
  const roof=batch.facade(s)
  const point=(i,y)=>[points[i].x,y,points[i].y]
  for(const [a,b,c] of ShapeUtils.triangulateShape(points,[])){
    roof.quad(P.roof,point(a,h),point(b,h),point(c,h),point(a,h))
    if(base)roof.quad(P.slate,point(c,base),point(b,base),point(a,base),point(c,base))
  }
  for(let i=0;i<points.length;i++){
    const a=points[i],b=points[(i+1)%points.length],half=b.distanceTo(a)/2
    const angle=Math.atan2(b.y-a.y,b.x-a.x)
    const facade=batch.facade({angle,x:x+(a.x+b.x)/2,z:z+(a.y+b.y)/2,y:s.y})
    const start=base||-1
    if(finish==='stone')retail(facade,half,start,h)
    else if(finish==='glass')curtain(facade,half,start,h,P.wall)
    else if(finish==='office'||finish==='school')office(facade,half,start,h,finish==='school')
    else flats(facade,half,start,h,P[finish])
  }
}

export function podium(batch,s){
  const {h,w,d}=s
  for(let side=0;side<4;side++){
    const angle=side*Math.PI/2
    const reach=(side%2?w:d)/2
    const g=batch.facade({x:s.x-reach*Math.sin(angle),z:s.z+reach*Math.cos(angle),angle,y:s.y})
    retail(g,(side%2?d:w)/2,-.52,h)
  }
  batch.facade(s).floor(-w/2,-d/2,w/2,d/2,h-.01,P.roof)
}

export function plant(batch,s){
  const g=batch.facade(s),{base,h,w,d}=s
  g.box(0,base-.09,0,w,h-base,.1+d,P.tile)
  g.box(0,h-.122,0,w+.21,.143,d+.21,P.zinc)
  if(g.level<0)return
  const n=Math.max(2,Math.floor(d*.79/1.41))
  g.floor(-w*.467,-d*.453,w*.467,d*.453,h+.078,w>d?P.granite:P.slate)
  g.box(-w*.292,h+.058,-d*.201,1.083,.102,1.264,P.iron)
  for(const side of [-1,1]){
    const x=side*(w/2+1.24)
    g.box(x,base,0,1.67,1.29,d*.79,P.white)
    g.wall(-w*.38,base+.71,w*.38,h-.49,side*(d/2+.081),P.louvre)
    for(let j=0;j<n;j++){
      const z=d*.79*((j+.5)/n-.5)
      g.floor(x-.595,z-.595,x+.595,z+.595,base+1.39,P.grille)
      if(g.level<2)continue
      g.rod([x,base+1.277,z],[x,base+1.385,z],.546,P.iron,10,.546,false)
      g.rod([x,base+1.383,z],[x,base+1.43,z],.123,P.silver,6)
      g.rod([x,base+.41,z],[side*w*.479,base+.41,z],.11,P.zinc,6)
    }
    for(const z of [-d*.34,d*.34]){
      const u=side*w*.353
      if(g.level<2)g.box(u,h,z,.244,1.19,.244,P.zinc)
      else{
        g.rod([u,h,z],[u,h+1.07,z],.122,P.zinc,6)
        g.rod([u,h+1.051,z],[u,h+1.19,z],.215,P.silver,8)
      }
    }
  }
}
