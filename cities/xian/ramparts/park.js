import {index} from '../../../src/engine/survey/data.js'
import {random} from '../../../src/engine/sampling.js'

const {min,max,hypot,floor}=Math
// Inner bank, from the west straight into the south straight.
// Follow the water surface (OSM 369790059 and 369790058) at the
// resolution used for the game shore. Where the path leaves the
// water, lift it in stages before curving in towards dry ground.
// Each section starts at the inner edge of the low walk.
// L158 puts the deck 12 pixels above the water at centre. The
// upper rail is another 36 pixels above the deck. The water datum
// in the local survey lies 2.65 metres below the park paths.
const walkLevel=.37-2.65
const west=[
 [-2099,776,.078,0],[-2105,786,.078,0],[-2110,795,-1.238,0],
 [-2114,805,walkLevel,.18],[-2114,821,walkLevel,.61],[-2114.19,839,walkLevel,.97],
 [-2115.01,847,walkLevel,1],[-2116.79,856,walkLevel,1]
]
const turn=[
 [-2115.13,864],[-2113.13,872],[-2108.14,880.71],[-2103.6,886.41],
 [-2096.14,894.11],[-2088.27,898.21],[-2081.17,898.43],[-2074.17,896.24]
]
const south=[
 [-2065.61,894,walkLevel,1],[-2050.12,894,walkLevel,.91],[-2035.57,894,walkLevel,.63],
 [-2020,894,walkLevel,.17],[-2008,890,-1.238,0],[-1998,885,.078,0],[-1988,879,.078,0]
]
const shore=[...west,...turn,...south]
const unit=(a,b)=>{
 const x=b[0]-a[0],z=b[1]-a[1],w=hypot(x,z)
 return [x/w,z/w]
}

// A section carries the deck, stone face, coping, planter and backfill.
// The same three corners define each collision plane and visible facet.
function section(grade,i){
 const [x,z,y=walkLevel,lift=1]=shore[i]
 const [a,b]=unit(shore[max(i-1,0)],shore[min(i+1,shore.length-1)])
 const at=(s,h)=>[x-b*s,grade(x-b*s,z+a*s)+h,z+a*s]
 // The hedge sits on a raised and slightly curved stone terrace.
 // Its western return steps down to meet the straight white rail.
 const station=i-west.length
 const bow=station>=2&&station<=5
 const stone=bow||station>=-4&&station<2
 const crown=[0,.578,.504,.089]
 const depth=bow?[1.12,2.268,2.271,3.917][station-2]:stone?2.234:5.506
 const returnFace=station>=-2&&station<2
 const crest=returnFace?[1.08,.492,.119,.054][station+2]:
  lift*1.275+.078+(bow?crown[station-2]:0)
 const ledge=-(depth+1.32)
 const back=-max(depth+3.145,11.14*lift)
 return {
  guard:at(3.756,y),edge:at(3.96,y),walk:at(2.067,y),toe:at(0,y),
  brim:at(-depth,crest-.122*lift),top:at(-depth-.29,crest),
  lip:at(ledge-.261,crest),bed:at(ledge-1.129,crest),
  rear:at(back,-.087),stone,lift,bow
 }
}

const xy=points=>points.flatMap(([x,,z])=>[Math.fround(x),Math.fround(z)])
const mix=(a,b,t)=>a.map((u,i)=>u+(b[i]-u)*t)

// Separate blocks flank the dark seam at the end of the west
// wall. Split the battered face itself so that these narrow strips
// cannot disappear inside a twisted panel at the bend.
function facing(a,b,joint){
 if(!joint)return [a,b]
 const split=(toe,brim)=>({toe:mix(a.toe,b.toe,toe),brim:mix(a.brim,b.brim,brim)})
 return [a,split(.786,.751),split(.815,.779),split(.947,.91),split(.975,.94),b]
}

function ground(data,floors,a,b,c){
 const left=b[0]-a[0],down=b[2]-a[2]
 const right=c[0]-a[0],side=c[2]-a[2]
 const area=left*side-right*down
 const l=b[1]-a[1],r=c[1]-a[1]
 const dx=(l*side-r*down)/area,dz=(r*left-l*right)/area
 const low=min(a[1],b[1],c[1]),high=max(a[1],b[1],c[1])
 const f=data.obstacle(xy([a,b,c]),low-3.67,high-low+3.67)
 f.platform=true
 f.roofY=(x,z)=>min(high,max(low,a[1]+dx*(x-a[0])+dz*(z-a[2])))
 index(floors,f,0)
}

function fence(data,a,b,w,h){
 const [dx,dz]=unit([a[0],a[2]],[b[0],b[2]])
 const side=([x,y,z],s)=>[x+s*dz*w,y,z-s*dx*w]
 const low=min(a[1],b[1]),high=max(a[1],b[1])
 const f=data.obstacle(xy([side(a,-1),side(b,-1),side(b,1),side(a,1)]),low-.094,high-low+h+.094)
 const tilt=(b[1]-a[1])/hypot(b[0]-a[0],b[2]-a[2])
 f.roofY=(x,z)=>a[1]+h+tilt*((x-a[0])*dx+(z-a[2])*dz)
}

function planting(trees,a,b){
 const grow=random(5863+floor(-a.guard[0]*4))
 const [x,,z]=a.bed,[u,,v]=b.bed
 const n=floor(hypot(u-x,v-z)/1.146)
 for(let i=0;i<n;i++){
  const [x,y,z]=mix(mix(a.lip,a.bed,.498),mix(b.lip,b.bed,.529),(i+.57)/n)
  const h=.84+grow()*.587
  trees.push({x,y:y+.167,z,kind:'shrub',h,width:1.59,tint:[1.581,1.213,.371]})
 }
}

// Clear the two long sightlines towards the round corner. Trees on
// the park path either side are retained outside the opening.
export function onPromenade(x,z){
 if(x< -2122||x> -1984||z<770||z>906)return false
 if(x< -2087&&z<858||z>877&&x> -2075)return true
 return x< -2052&&z>848&&x-z< -2921
}

function treesAbove(data,trees){
 // The park photograph has mature crowns behind both white rails,
 // an open lawn in front of the tower and smaller trees near its foot.
 for(const [x,z,h,kind] of [
  [-2103.7,818.25,8.87,'plane'],[-2098.5,827.7,7.47,'scholar'],
  [-2101.84,838.4,10.57,'pine'],[-2097.12,844.9,7.87,'plane'],
  [-2094.83,851.2,6.78,'scholar'],[-2087.6,851.12,7.53,'plane'],
  [-2083.7,855.14,10.96,'ginkgo'],[-2084.21,859.7,8.96,'scholar'],
  [-2080.94,858.31,6.55,'plane'],[-2069.87,856.86,7.54,'scholar'],
  [-2053.88,866.97,7.37,'plane'],[-2061.48,879.46,6.57,'scholar'],
  [-2051,882,8.22,'pine'],[-2043.8,878.14,7.49,'scholar'],
  [-2036.29,880.87,8.69,'ginkgo'],[-2028.79,879.6,8.54,'plane'],
  [-2019.75,877.39,7.07,'scholar'],[-2010.42,878.33,8.67,'pine']
 ]){
  trees.push({x,y:data.land(x,z),z,kind,h,width:.93})
 }
}

function sapling(data,trees,a,b,t,h){
 const root=s=>mix(mix(a.toe,a.walk,s),mix(b.toe,b.walk,s),t)
 const [x,y,z]=root(.281)
 trees.push({x,y:y+.151,z,kind:'scholar',h,width:1.12,tint:[1.15,1.02,.661]})
 // A low square frame allows the soil to sit above the timber.
 const r=.466
 data.obstacle([x-r,z-r,x-r,z+r,x+r,z+r,x+r,z-r],y-.051,.314)
 return [x,y,z]
}

export function cornerPark(data,grade,floors,place){
 const walks=[],trees=[]
 const profiles=shore.map((_,i)=>section(grade,i))
 let start=0
 const support=(a,b,c,d)=>{
  ground(data,floors,a,b,c)
  ground(data,floors,a,c,d)
 }
 for(let i=1;i<profiles.length;i++){
  const a=profiles[i-1],b=profiles[i]
  const stone=a.stone&&b.stone
  const upper=min(a.lift,b.lift)>.16
  const panels=facing(a,b,i===west.length+2)
  for(let j=1;j<panels.length;j++){
   const p=panels[j-1],q=panels[j]
   support(p.toe,q.toe,q.brim,p.brim)
  }
  for(const [l,r] of [['edge','toe'],['brim','top'],['top','bed'],['bed','rear']]){
   support(a[l],b[l],b[r],a[r])
  }
  fence(data,a.guard,b.guard,.096,1.062)
  const planted=a.bow&&b.bow
  if(planted){
   const middle=p=>mix(p.lip,p.bed,.5)
   fence(data,middle(a),middle(b),.434,.593)
   planting(trees,a,b)
  }else if(upper)fence(data,a.lip,b.lip,.12,1.054)
  const interval=p=>[p.walk[0],p.walk[2]]
  if(i>=3&&i<profiles.length-2)walks.push([interval(a),interval(b)])
  let pit
  if(i===west.length+4)pit=sapling(data,trees,a,b,.216,2.43)
  if(i===west.length+5)pit=sapling(data,trees,a,b,.246,2.33)
  place(a.walk,{kind:'promenade',a,b,panels,start,upper,stone,planted,pit})
  start+=hypot(b.toe[0]-a.toe[0],b.toe[2]-a.toe[2])
 }
 treesAbove(data,trees)
 return {trees,walks}
}
