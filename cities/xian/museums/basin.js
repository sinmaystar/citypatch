const {abs,min,max,pow}=Math

export const marker={w:5.74,label:4.86,h:.681}

// Offsets from the pool centre. The boulder rises from the shallow bed.
// Each station records X, crest above water, centre Z and half depth.
export const stone=[
  [-2.56,-.04,-3.71,.021],[-2.53,.324,-3.74,.238],[-2.48,.416,-3.7,.42],
  [-2.36,.484,-3.63,.459],[-2.02,.531,-3.6,.495],[-1.74,.609,-3.57,.553],
  [-1.31,.643,-3.59,.618],[-.82,.693,-3.61,.718],[-.43,.722,-3.58,.742],
  [-.12,.727,-3.636,.616],[.198,.71,-3.624,.683],[.634,.744,-3.67,.703],
  [.984,.718,-3.611,.592],[1.32,.734,-3.605,.683],[1.53,.694,-3.558,.652],
  [1.89,.671,-3.59,.531],[2.18,.622,-3.619,.572],[2.49,.571,-3.607,.491],
  [2.68,.483,-3.66,.453],[2.81,.39,-3.651,.377],[2.846,.204,-3.672,.286],
  [2.87,-.06,-3.702,.015]
]

const bevel=2.9
export function crest([,h,c,r],z){
  const u=min(1,abs(z-c)/r)
  return -.09+(h+.09)*pow(max(0,1-pow(u,bevel)),1/bevel)
}

function stoneTop(x,z){
  const i=stone.findIndex(row=>row[0]>x)
  if(i<1)return -.09
  const a=stone[i-1],b=stone[i],t=(x-a[0])/(b[0]-a[0])
  return crest(a.map((v,j)=>v+(b[j]-v)*t),z)
}

export function basin(m,x){
  const pool=m.add('pool',x,4033.8,{w:20,d:21.2,line:-.344,bed:-.976,rail:.792})
  m.pool=pool
  const {w,d,line,bed,rail}=pool
  m.plot(pool,w,d)
  m.block(pool,0,0,w,d,bed,-2.36)
  for(const s of [-1,1]){
    m.block(pool,s*9.3,0,1.48,d,.288,-1.36)
    m.block(pool,0,s*10.25,17.2,.7,.248,-1.35)
    m.block(pool,s*9.32,0,1.06,d,.934)
    for(let i=-9;i<=9;i++)m.trees.push({x:x+s*9.32,z:pool.z+i,h:.745,y:pool.y+.29,kind:'shrub'})
  }
  m.block(pool,0,-10.25,17.72,.59,.888)
  for(let i=-9;i<=9;i++)m.trees.push({x:x+i*.924,z:pool.z-10.25,h:.64,y:pool.y+.25,kind:'shrub'})
  m.block(pool,0,10.32,17.72,.079,rail)
  m.block(pool,0,-7.53,14.5,4.8,.21,bed)
  m.block(pool,0,-7.4,10.27,3.45,.47)
  m.block(pool,0,-7.25,marker.w+.47,1.54,.63)
  m.block(pool,0,-7.25,marker.w,.97,1.89)
  m.block(pool,0,-8.52,.21,.21,15.6)
  const rock=m.block(pool,.155,-3.62,5.43,1.64,.4,bed)
  rock.roofY=(x,z)=>pool.y+line+stoneTop(x-pool.x,z-pool.z)
}
