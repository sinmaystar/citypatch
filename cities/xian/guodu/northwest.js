import {offset} from './campus.js'
import {readingPlan,classPlan} from './rooms.js'

const {PI,sin}=Math
const sides=[-1,1]

// The two surveyed footpaths continue across the ground floors of all
// eight teaching buildings. Keep both ends of each skew passage clear.
export const teaching=[
  [[-6645.625,12734],-6593.35,12724.74,104.05,18.55,.0038,-6567.58,6.4],
  [[-6904.5,12715.75],-6852.21,12724.24,104.1,16.92,-.009,-6864.38,8.45],
  [[-6635.875,12668],-6588.58,12677.06,94.45,19.1,-.011,-6581.81,11.05],
  [[-6903.875,12666.625],-6852.67,12676.12,101.82,18.68,.004,-6849.36,9.21],
  [[-6638.875,12601.75],-6593.62,12593.85,90.31,16.13,.004,-6606.2,7.74],
  [[-6904.125,12602.125],-6852.31,12593.9,103.52,17.86,.012,-6822.97,9.22],
  [[-6639.625,12558.125],-6590.12,12547.1,98.81,22.67,.007,-6619.16,6.85],
  [[-6904.25,12533.5],-6854.61,12543.42,98.82,19.16,.003,-6815.86,6.2]
].map(([start,x,z,w,d,angle,pass,gap],i)=>({start,x,z,w,d,angle,pass:pass-x,gap,n:i+1}))

function classrooms(q){
  for(const plan of teaching){
    const {x,z,w,d,pass,gap,n}=plan
    const s=q.place('teaching',plan,w,d,{y:q.grade(x,z)})
    const hall=3.93
    q.solid(s,0,hall,0,w,15.58,d,'sand',true)
    const back=d/2-2.62
    for(const sign of sides){
      const edge=pass+sign*gap/2
      const lo=sign<0?-w/2:edge,hi=sign<0?edge:w/2
      if(n===1&&sign<0){
        const r=offset(s,-8.4,back-5.16)
        classPlan(q,r,16.48,10.32,hall)
        q.solid(s,(lo-16.64)/2,-2,-1.31,-16.64-lo,hall+2,d-2.62,'rose')
        q.solid(s,(hi-.16)/2,-2,-1.31,hi+.16,hall+2,d-2.62,'rose')
        q.solid(s,-8.4,-2,-d/2+(d-12.94)/2,16.48,hall+2,d-12.94,'rose')
      }else q.solid(s,(hi+lo)/2,-2,-1.31,hi-lo,hall+2,d-2.62,'rose')
      const bays=Math.max(1,Math.round((hi-lo)/6.27))
      for(let j=0;j<=bays;j++){
        q.solid(s,lo+.36+j*(hi-lo-.72)/bays,-1,d/2-.36,.62,hall+1,.62,'cream')
      }
    }
    for(const side of sides)q.block(s,side*(w*.5-8),0,9.12,6.71,21.72,19.51)
    q.pad(offset(s,0,d/2-.47),w,5.45,'paving')
    q.path(q.point(s,pass,-d/2-3),q.point(s,pass,d/2+3),9.5)
    for(const sign of sides){
      const center=x+sign*(w*.5+2)
      if(sign*(center+6723)>0)continue
      for(const p of [-1,1]){
        const at=offset(s,sign*(w*.5-4.6),p*(d*.5+3.45))
        q.plant(at,9.1+sin(x+p),'ginkgo')
      }
    }
  }
}

function gate(q){
  // The tagged gate sits at the T-junction. Keep the turning circle open.
  const frame={x:-6724.57,z:12471.9,angle:PI+.032}
  const s=q.place('northGate',frame,78,9.85)
  for(const sign of sides){
    q.solid(s,sign*8.6,-1,0,3.69,13.56,3.7,'cream')
    q.solid(s,sign*8.6,12.56,0,4.11,.62,4.17,'sand')
    q.solid(s,sign*8.6,13.18,0,4.65,.23,4.59,'cream')
    q.solid(s,sign*32.21,-1,-.76,13.22,6.83,1.86,'sand')
    q.solid(s,sign*18.1,-1,-1.9,15.12,3.22,.91,'sand')
  }
  q.solid(s,-18.21,-1,1.6,13.8,3.46,1.03,'cream')
  q.solid(s,18.21,-.65,1.91,6.2,4.02,3.77,'frame')
  q.solid(s,18.21,3.37,1.91,7.26,.39,4.61,'sand')
  q.pad(offset(frame,0,7.79),84,24.1)
  for(const side of sides){
    for(const u of [30,34,37])q.plant(offset(frame,u*side,3.8),1.36,'shrub')
    q.path(q.point(s,4.94*side,12),q.point(s,4.94*side,-20),9.86)
  }
}

const axis={x:-6723.46,z:12820.75,angle:PI-.00936}
function library(q){
  const h=38.5,crown=33.1,stride=9.14
  const s=q.place('nwu',axis,160.04,50.26,{y:q.grade(axis.x,axis.z)+6.66,h,crown,stride})
  q.deck(offset(s,0,2.32),105.4,54.9,s.y,'marble')
  q.flight(offset(s,0,38.84),82.1,18.14,s.y,4,11,1.39)
  q.solid(s,0,5.5,-10.4,89.8,20.11,29.46,'recess',true)
  q.solid(s,0,25.61,-18.51,89.65,4.16,8.69,'sand')
  q.roof(s,0,7.14,9.41,5.81,3.82,3.55)
  q.solid(s,0,-1,-24.13,89.8,6.5,2,'sand')
  q.solid(s,0,crown,24.22,89.8,h-crown,1.82,'cream')
  for(const sign of sides){
    q.block(s,sign*3.78,9.14,.14,.14,3.58)
    const x=sign*64.75
    q.solid(s,x,-9,0,30.54,h+9,50.26,'sand')
    for(const v of [-12.8,9.2])q.block(s,x,v,11.43,9.88,h+1.65,h)
    q.solid(s,sign*48.165,-1,-.78,2.63,h+.25,48.7,'slate')
    q.solid(s,sign*45.835,0,0,2.03,h,50.26,'cream')
    q.solid(s,sign*35.34,-1,-10.41,19.08,6.5,29.44,'sand')
    q.solid(s,sign*26.2,0,2.77,1.16,5.49,3.06,'reveal')
    q.solid(s,sign*42.38,-9,27.36,2.07,12.3,4.82,'sand')
    q.solid(s,sign*26.98,0,29.18,14.73,2.35,1.09,'sand')
    for(let i=0;i<4;i++){
      const u=sign*(i+.5)*stride
      q.solid(s,u,0,23.8,1.65,crown,2.06,'cream')
      q.solid(s,u,crown,13.78,1.27,.97,19.06,'sand')
      q.solid(s,u,25.61,4.19,1.39,crown-25.61,1.64,'sand')
    }
    for(let i=0;i<2;i++){
      const at=offset(s,sign*(12.82+i*23.05),27.68)
      q.lamp(at,s.y)
    }
    q.path(q.point(s,sign*17.66,51.33),q.point(s,sign*17.66,8.2),12.65)
    q.path(q.point(s,sign*38.65,6.58),q.point(s,sign*2.05,6.58),8.5)
  }
  const inscription=q.place('seal',offset(s,0,34.26),22.3,1.44,{y:s.y-1.63})
  q.solid(inscription,0,-1.48,0,22.3,3.34,1.44,'sand')
  readingPlan(q,s)
  for(const sign of sides){
    q.pad(offset(s,sign*56,38.01),28.75,19.84,'lawn')
    for(let i=0;i<6;i++){
      const at=offset(s,sign*(55.66+3.39*i),31.28+(i%3)*5.67)
      q.plant(at,13.92+4.2*sin(1.6*i+sign),'pine')
    }
    for(let i=0;i<4;i++){
      const at=offset(s,sign*48.01,31.91+4.35*i)
      const y=s.y-1.71-1.41*i
      q.deck(at,12.61,4.35,y)
      q.hedge(at,12.49,4.26,1.13,y)
    }
    q.lamp(offset(s,sign*46.75,47.61))
  }
  q.pad(offset(s,0,60.24),146.4,25.22)
  q.path(q.point(s,-59,58.6),q.point(s,59,58.6),13.2).social=true
}

function square(q){
  const at={x:-6723.56,z:12618.75,angle:.002}
  q.pad(at,136.19,258,'lawn')
  for(const side of sides){
    q.pad(offset(at,side*60.4,0),7.63,258,'paving',.014)
    q.pad(offset(at,side*15.36,0),9.12,258,'paving',.014)
    q.path(q.point(at,side*15.06,-124),q.point(at,side*15.06,139),15.5)
    q.path(q.point(at,side*61.57,-125),q.point(at,side*61.57,128),12.3)
    for(let i=-7;i<=7;i++){
      const a=i*16.45
      if(i!==7)q.lamp(offset(at,side*20.43,a))
      if(i===1||i===-3||i===6)continue
      q.plant(offset(at,side*51.35,a),10.2+2*sin(i),'pine')
      q.plant(offset(at,side*25.32,a),8.7+1.66*sin(i+side),'ginkgo')
      if(i%2)q.hedge(offset(at,side*23.06,a-3.74),2.55,8.92,.65)
    }
    for(const z of [-96,-43,24,82]){
      const bench=q.place('bench',offset(at,side*55.91,z,side*PI/2),2.6,.72)
      q.block(bench,0,0,2.6,.72,.86)
    }
  }
  for(const v of [-78,14,96]){
    q.pad(offset(at,0,v),136.19,7.39,'paving',.024)
    q.path(q.point(at,-65.4,v+.7),q.point(at,65.4,v+.7),10)
  }
  q.pad(offset(at,0,-122.32),133.81,12.6,'paving',.03)
  q.pad(offset(at,0,121),135.9,16,'paving',.03)
  q.path(q.point(at,-62,119.4),q.point(at,62,119.4),9.21)
  for(const side of sides){
    for(let i=0;i<8;i++){
      const u=side*(24.53+4.01*i)
      q.plant(offset(at,u,110.16),1.31+.23*sin(i),'shrub')
    }
  }
}

export function northwest(q){
  library(q)
  classrooms(q)
  gate(q)
  square(q)
}
