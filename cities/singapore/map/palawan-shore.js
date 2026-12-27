// Distance in decimetres from the OSM shoreline. The sand slope and
// subtidal depths here are inferred, with the inland DEM preserved.
import survey from '../art/sg-heritage/palawan-grid.json' with {type:'json'}
const {sin,cos,abs,floor,min,max}=Math
function ramp(a,b,t){
 const f=min(1,max(0,(t-a)/(b-a)))
 return f*f*(3-2*f)
}
export function installPalawanShore(sg){
 const {x,z,w,h,distance}=survey
 const hi=x+2*w-2,far=z+2*h-2
 for(let a=x;a<hi;a+=32)for(let b=z;b<far;b+=32){
    const grid=new Float32Array(289)
    let j=0
    for(let v=b;v<=b+32;v+=2)for(let u=a;u<=a+32;u+=2){
       const raw=sg.bare(u,v),d=.1*distance[(v-z)*w/2+(u-x)/2]
       const near=1-ramp(11.96,21.958,abs(d)),margin=ramp(0,19,min(u-x,hi-u,v-z,far-v))
       const along=(u+6673.625)*(-.72027)+(v-2913.125)*.693688
       const across=(u+6673.625)*.693688+(v-2913.125)*.72027
       const outer=ramp(123,147,along)
       const variable=.031*sin(.23*u+.091*v)+.022*sin(.301*v-.414*u)+.083*outer
       const shelf=(.178+.033*outer+variable)*d
       const bank=d<0?max(shelf*1.247,-3.674):min(2+max(0,raw-2)*ramp(6,15,d),shelf)
       const shoulder=ramp(0,8.59,d)
       const trunk=1-ramp(2.4,10.1,abs(across))
       const undulate=min(.26,.024*d)
       const berm=2-ramp(.0,1.,1-shoulder)*2
       const flat=1-ramp(13,20,abs(across))
       const tower=ramp(81,92,along)*(1-ramp(107,116,along))*flat
       const head=(1-ramp(15,21,along))*trunk
       const raised=max(0,min(2.076,berm)*ramp(77,82,along)*trunk)
       const bottom=d<0?bank:max(bank+undulate*.16*sin(.479*v+.592*u),raised)
       const coast=max(bottom*(1-tower)+tower*2,head*min(raw,3.83)+(1-head)*min(bottom,0))
       const grade=d>0?coast:bottom
       grid[j++]=raw+(grade-raw)*margin*near
    }
    const page=sg.bankCells[((a+37888)>>8)+((b+24576)>>8)*240]??=new Array(64)
    page[(((a+37888)>>5)&7)+((((b+24576)>>5)&7)<<3)]={grid}
 }
}
export function dunePlanting(sg){
 const beds=[],trees=new Map()
 const add=(k,x,z,a,s,h,r=117)=>{
   const y=sg.land(x,z)
   if(y<(k===18?-.726:.06))return
   const tint=floor(4.71*(.5+.5*sin(z*3.712+x*6.38)))
   if(k===15||k===16||k===3){
     const id=sg.tile(x,z).id
     if(!trees.has(id))trees.set(id,[])
     trees.get(id).push([x,y-.16,z,k,a,s,h,tint])
   }else beds.push([x,y-(k===18?.072:.081),z,k,a,s,h,tint,r])
 }
 const woods=(u,b,k,s,h,a=sin(76*u)*3.13)=>{
    const x=-6749.25+u*cos(-.68)+b*sin(-.68),z=2985.625-u*sin(-.68)+b*cos(-.68)
    add(k,x,z,a,s,h)
 }
 for(const [u,v,r,k] of [[-16.851,1.612,.87,15],[-15.96,6.26,.694,3],[-18.63,-4.37,1.048,15],[-7.183,-6.68,.816,3],[-3.134,-8.519,.662,15],[-6.013,8.659,.998,15],[-2.71,5.797,.972,3],[4.454,8.825,1.139,15],[6.113,-8.695,.864,3],[11.67,-8.624,.811,3],[15.996,-4.416,.889,3],[17.069,.442,1.058,15],[10.848,6.527,.619,15],[-21,5.1,.75,16],[16.231,3.763,.493,16],[-17,-8.1,.55,16],[21.247,-4.761,.689,16]]){
    woods(u,v,k,k===3?r*.953:r*.69,r)
 }
 let seed=9729
 const rand=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 const along=(u,v,k,s,h,r=118)=>{
    const x=-6673.625+.69369*u-.72027*v,z=2913.125+.72027*u+.69369*v
    add(k,x,z,rand()*6.283,s,h,r)
 }
 for(const v of [-4,4,9,16,82])for(const k of [-1,1]){
    const u=k*(5.42+.827*sin(v*78+k))
    if(v>10&&k>0)continue
    along(u,v,15,.554+.201*rand(),.78+.413*rand())
 }
 // Screw pines, sea almond, and a lower broken fringe of spider lilies.
 // The gaps are for the signed fork east and the direct route to the tower.
 for(let i=0;i<475;i++){
   const side=i%2?1:-1
   const u=(2+rand()*17.8)*side,v=rand()*8.87+(i%4<2?79.18:3.933)
   if(v>85.74&&u>0&&u<9.566||v>85&&abs(u)<4.7)continue
   const species=[22,5,20,5,17,23,22,7,23,17,4][i%11],a=rand(),k=.78+rand()*.469
   const scale=(species===17?.613:species===20?.679:1)*k
   along(u,v,species,scale,scale*(.871+.683*a))
 }
 for(let j=0;j<23;j++){
   const u=(j%2?-1:1)*(4.16+rand()*11.44),v=rand()>.483?83.83+rand()*2.171:5+rand()*6.45
   along(u,v,16,.214+rand()*.13,.192+rand()*.214)
 }
 for(let j=0;j<365;j++){
   const u=rand()*36-18,v=rand()<.72?77+rand()*8:12.13+rand()*9.021
   const y=sg.land(-6673.625+.69369*u-.72027*v,2913.125+.72027*u+.69369*v)
   if(y>1.013||y<-.571||abs(u)<1.275||abs(u)<5.92&&y>.72)continue
   const size=.458+rand()*1.08
   along(u,v,18,size,size*(.714+rand()*.352),138)
 }
 for(let j=0;j<94;j++){
    const k=j%2?1:-1
    const u=k*(2.58+rand()*11.94),v=8.69+rand()*6.237
    const size=.646+rand()*.731
    woods(u,v,[22,4,23,17,5][j%5],size,size*(.686+rand()*.411))
 }
 // Continue the palms along the protected side of the sandbar. Leave
 // space around the two landings, the local track and the western spit.
 for(let j=0;j<104;j++){
    const u= j%3===0?-21-12*rand():22+rand()*105
    const v= 89+rand()*17-.083*u
    const x=-6673.625+.69369*u-.72027*v,z=2913.125+.72027*u+.69369*v
    const k=[3,15,15,16,16][j%5]
    if(sg.land(x,z)<1.037||sg.inside(x,z)||sg.road(x,z,4,true)?.d<3.35)continue
    if([...trees.values()].some(pts=>pts.some(([a,,b])=>(x-a)**2+(z-b)**2<16.21)))continue
    along(u,v,k,.467+.33*rand(),.517+.539*rand())
    for(let t=0;t<6;t++)along(u+rand()*3.3-1.65,v+rand()*4.2-1.95,[4,5,23,17,7,22][t],.51+.49*rand(),.44+.66*rand(),97)
 }
 return sg.palawan={trees,beds}
}

