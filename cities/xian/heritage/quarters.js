const {cos,sin,PI,min,max,round}=Math

// West and north bounds in the original survey. Preserve the actual
// doorway direction at the two internal gates and beside the east wall.
// The last three numbers are the eave, crest and forward face (S,W,N,E).
const buildings=[
 [1443.375,4459,3.6,6,0],[1441.625,4483.625,4.1,7.3,0],
 [1586.625,4488.75,3.4,5.1,1],[1432.25,4502.5,3.47,6.28,3],
 [1490.875,4503.625,3.6,4.64,3,'walk'],[1532.625,4503.625,3.6,4.64,1,'walk'],
 [1589.875,4505.125,4.39,6.65,3,'gate'],
 [1448,4567.375,3.89,6.76,0,'peony'],
 [1584,4579.875,4.12,7.39,1],[1582.75,4598.375,5.72,9.57,1],
 [1436.125,4601.125,8.92,13.58,0,'abbot'],
 [1454.5,4614.625,3.92,6.2,1],[1455.75,4627.625,3.64,5.05,1,'gate'],
 [1585,4637.875,4.1,7.37,1],[1442.625,4638.5,4.9,8.36,2],
 [1434.625,4639.375,4.45,6.95,3],[1434.625,4651.125,3.68,5.22,0,'walk'],
 [1454.25,4654.625,4.28,7.36,1],[1435.5,4654.875,4.65,7.99,3],
 [1583.875,4660.25,4.37,7.8,1],[1570.625,4661,4.13,7.35,0],
 [1570.625,4676.75,4.56,7.69,2],[1454.25,4686.5,4.68,7.65,1],
 [1562.125,4691.625,5.12,9.13,2],[1435.125,4702.625,5.08,8.83,0],
 [1566.625,4704,3.36,4.88,0,'walk'],[1561.25,4705.75,6.43,10.2,0,'gallery'],
 [1435.125,4714,4.24,7.9,3],[1460.5,4714,4.39,6.25,3,'gate'],
 [1435.125,4730.25,5.42,9.11,2],[1435.125,4741.75,4.09,7.13,3],
 [1584.25,4741.875,4.63,8.2,1],[1448.5,4754.125,4.03,6.92,2],
 [1539.625,4754.125,4.03,6.92,2],[1578.625,4756.125,3.19,4.66,0]
]
const key=(x,z)=>x+z*524288
const byCorner=new Map(buildings.map(row=>[key(row[0],row[1]),row]))
export const quarterAt=f=>byCorner.get(key(f.left,f.top))

function enclosure(data,site,u,v,w,d,top,base=0){
 const c=cos(site.angle),s=sin(site.angle)
 const at=(x,z)=>[site.x+c*x-s*z,site.z+s*x+c*z]
 data.obstacle([...at(u-w,v-d),...at(u+w,v-d),...at(u+w,v+d),...at(u-w,v+d)],site.y,top,base)
}

function wing(data,{left,top,right,bottom},eave,h,i,kind='wing'){
 const x=(left+right)/2,z=(top+bottom)/2
 const w=(i%2?bottom-top:right-left)/2,d=(i%2?right-left:bottom-top)/2
 const a=w-min(.61,w*.17),b=d-min(1.11,d*.25)
 const site={id:'quarter',kind,x,z,y:data.land(x,z),w,d,a,b,angle:i*PI/2,eave,h}
 const count=max(3,round((2*a/3.31-1)/2)*2+1)
 site.posts=[]
 if(kind==='peony'){
  for(let j=0;j<8;j++){
   const t=(2*j+1)*PI/8
   site.posts.push([cos(t)*2.47,sin(t)*2.47])
  }
 }else if(kind==='gate'){
  const gap=1.68
  for(const s of [-1,1])enclosure(data,site,s*(a+gap)/2,0,(a-gap)/2,b,h)
  enclosure(data,site,0,0,gap,b,h,eave-.62)
  site.gap=gap
 }else if(kind==='walk'){
  for(const s of [-1,1])for(const sign of [-1,1])site.posts.push([s*a,sign*b])
 }else{
  enclosure(data,site,0,0,a,b,h)
  for(let j=0;j<=count;j++)site.posts.push([a*(2*j/count-1),d-.47])
 }
 for(const [u,v] of site.posts)enclosure(data,site,u,v,.13,.13,eave)
 data.heritage.push(site)
}

export function quarters(data,f,[,,eave,h,i,kind]){
 if(kind!=='gallery')return wing(data,f,eave,h,i,kind)
 // The roof of Wenbao Ge surrounds a skylit rectangle. Split the
 // footprint on its inner parapets instead of filling the courtyard.
 const {left,top,right,bottom}=f
 const north=top+10.66,south=bottom-9.26
 wing(data,{left,top,right,bottom:north},eave,h,2)
 wing(data,{left,top:south,right,bottom},eave-.2,h-.37,0)
 wing(data,{left,top:north,right:left+8.83,bottom:south},eave-.47,h-.92,3)
 wing(data,{left:right-8.83,top:north,right,bottom:south},eave-.47,h-.92,1)
}
