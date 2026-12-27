// The four publicly traversable levels share measured OSM centre lines.
// See cities/singapore/art/sg-street-pinnacle/layout.py for the source of all site dimensions.
import site from '../art/sg-street-pinnacle/site.json' with {type:'json'}
import {contains} from '../map/data.js'
const ring=pts=>({pts,left:-4610,right:-4450,top:-365,bottom:-24})
export function installPinnacle(sg){
 if(sg.pinnacle)return sg.pinnacle
 const old=sg.plazaY
 const covered=ring(site.clear),sky=ring(site.sky),podium=ring(site.podium),crossing=ring(site.crossing)
 const cut=new Set()
 // Keep ordinary footprints in the address index but replace their solid
 // rectangular collision volumes. Voids at plaza and sky levels are real.
 for(const idx of site.omit){
    const f=sg.buildings[idx]
    if(!f||!contains(covered,f.x,f.z)&&!(f.x>=-4535&&f.x< -4527&&f.z< -334))continue
    f.flags|=1
    cut.add(f)
 }
 for(let i=-74;i<=-69;i++)for(let j=-7;j<=0;j++){
    const key=i+4096*j,list=sg.walls.get(key)
    if(list?.some(f=>cut.has(f)))sg.walls.set(key,list.filter(f=>!cut.has(f)))
 }
 for(const [lo,hi,pts] of site.walls){
    const bottom=lo<=2.153&&hi>=2.424?0:lo
    sg.obstacle(pts,0,hi,bottom).duxton=true
 }
 const steps=site.stairs
 for(const idx of [259494,259496,259497]){
    const f=sg.ways[idx]
    if(!f||f.type!==20||f.left< -4590||f.right> -4510)continue
    f.civic='Pinnacle'
    f.civicY=idx===259497?(x,z)=>stair(steps[1],x,z)??(z< -40?2.065:8.44):()=>8.44
 }
 function stair(r,x,z){
    const dx=x-r[0],dz=z-r[1],u=dx*r[2]+dz*r[3]
    if(u<-.025||u>r[4]+.03||Math.abs(dz*r[2]-dx*r[3])>r[5]+.04)return
    for(const s of r[6])if(u<=s[0])return s[1]
    return 8.44
 }
 const clear=(x,z)=>contains(covered,x,z)||x> -4589&&x< -4535&&z> -61&&z< -30||x> -4534&&x< -4529&&z>= -360&&z< -332||
   x> -4549&&x< -4532&&z> -77&&z< -37
 function floor(x,z,max=Infinity){
    if(x< -4600||x> -4450||z< -361||z> -33)return
    if(max>=81.058&&contains(sky,x,z))return max>=158.058?158.06:81.06
    if(max>=8.438&&(contains(podium,x,z)||contains(crossing,x,z)))return 8.44
    for(const r of steps){
       const y=stair(r,x,z)
       if(y!=null&&y<=max+.001)return y
    }
    if(max>=2.088&&contains(podium,x,z))return 2.09
 }
 sg.plazaY=(x,z,max)=>x> -4600&&x< -4450&&z> -361&&z< -33?
    (floor(x,z,max)??old?.(x,z,max)):old?.(x,z,max)
 const trees=new Map(),beds=[]
 for(const r of site.beds){
   const k=r[3]
   if(k===0||k===1||k===3||k===14||k===16||k===30){
     const key=sg.tile(r[0],r[2])?.id
     if(!trees.has(key))trees.set(key,[])
     trees.get(key).push(r)
   }else beds.push(r)
 }
 const bank=sg.bankSeats??=new Map()
 for(const [x,y,z,yaw] of site.seats)bank.set(x+','+z,{x,y,z,yaw,height:.478})
 return sg.pinnacle={...site,trees,beds,clear,floor,removed:cut.size}
}
