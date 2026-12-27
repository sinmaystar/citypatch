// Identify a continuous shop-front by testing both short sides of each
// surveyed quadrangle against named street axes. Keep other shapes on the
// normal cadastral mesh. No geometry is stretched across public lanes.
import {closest} from '../map/data.js'
import {reserveHouse} from '../places/heritage/market-plan.js'
const {abs,min,max,hypot,floor}=Math
const names=new Set(('Pagoda Street|Smith Street|Trengganu Street|Temple Street|Sago Street|Sago Lane|South Bridge Road|Mosque Street|Upper Cross Street|Cross Street|Chin Chew Street|Amoy Street|Telok Ayer Street|Club Street|Ann Siang Road|Ann Siang Hill|Keong Saik Road|Jiak Chuan Road|Bukit Pasoh Road|Neil Road|Tanjong Pagar Road|Duxton Hill|Duxton Road|Craig Road|Banda Street|Teck Lim Road|Kreta Ayer Road|Boat Quay|Circular Road|South Canal Road|Upper Circular Road|Lorong Telok|Hongkong Street|North Canal Road|Haji Lane|Arab Street|Bali Lane|Bussorah Street|Muscat Street|Sultan Gate|Kandahar Street|Aliwal Street|North Bridge Road|Beach Road|Baghdad Street|Pahang Street|Jalan Sultan|Serangoon Road|Dunlop Street|Campbell Lane|Upper Dickson Road|Dickson Road|Kerbau Road|Buffalo Road|Desker Road|Race Course Road|Veerasamy Road|Chander Road|Koon Seng Road|Joo Chiat Road|Joo Chiat Place|Joo Chiat Terrace|Joo Chiat Lane|East Coast Road|Tembeling Road|Everitt Road|Marshall Road|Emerald Hill Road|Killiney Road|Cuppage Road|Purvis Street|Liang Seah Street|Seah Street|Tan Quee Lan Street|Middle Road|Geylang Road|Jalan Besar|Kitchener Road|Lavender Street|Tyrwhitt Road|Petain Road|Sam Leong Road|Rowell Road|Boon Tat Street|Stanley Street|Chinatown Food Street').split('|'))
function front(sg,f,i,corridor=false){
 const a=f.pts,j=(i+2)%8,k=(i+4)%8,l=(i+6)%8
 const len=(i,j)=>hypot(a[i]-a[j],a[i+1]-a[j+1])
 const w=len(i,j),back=len(k,l)
 if(w<(corridor?2.39:3.81)||w>9.78||abs(back-w)>.41*w) return
 const depth=(len(l,i)+len(j,k))*.5
 if(depth<max(w*1.24,9.41)||depth>38)return
 const ux=(a[j]-a[i])/w,uz=(a[j+1]-a[i+1])/w
 const x=(a[i]+a[j])*.5,z=(a[i+1]+a[j+1])*.5
 let nx=-uz,nz=ux
 if((f.x-x)*nx+(f.z-z)*nz>0){nx=-nx;nz=-nz}
 const backX=(a[k]+a[l])*.5,backZ=(a[k+1]+a[l+1])*.5
 const gap=(x-backX)*nx+(z-backZ)*nz
 if(gap<.89*depth||abs(len(l,i)-len(j,k))>depth*.26)return
 let pick,best=28
 const temp={}
 for(let X=floor((x-24)/64);X<=floor((x+24)/64);X++)
 for(let Z=floor((z-24)/64);Z<=floor((z+24)/64);Z++)for(const f of sg.lines.get(X+4096*Z)||[]){
   if(f.flags&3||x<f.left-23||x>f.right+23||z<f.top-23||z>f.bottom+23||!names.has(f.name)||!closest(f,x,z,24*24,false,temp))continue
   const dx=temp.x-x,dz=temp.z-z,dist=hypot(dx,dz),across=dx*nx+dz*nz
   if(across<2.3||across<.51*dist||dist>max(13,f.h*1.84))continue
   const v=f.pts,t=temp.i
   const mx=v[t]-v[t-2],mz=v[t+1]-v[t-1]
   const skew=abs(mx*nx+mz*nz)/max(.01,hypot(mx,mz))
   if(skew>.55)continue
   const score=dist+skew*9.9+(dist-across)*2.4
   if(score>=best)continue
   best=score
   pick={x,z,nx,nz,w,depth:gap,street:f.name,dist,best,i,j,k,l,backX,backZ}
 }
 return pick
}
export function shopAxes({x,z,nx,nz,w,backX,backZ}){
 return {widthX:nz*w/6,widthZ:-nx*w/6,depthX:(x-backX)/20,depthZ:(z-backZ)/20}
}
function installArcade(sg,front,head){
 const {x,y,z,sy}=front
 const {widthX,widthZ,depthX,depthZ}=shopAxes(front)
 const point=(u,d)=>[x+widthX*u+depthX*d,z+widthZ*u+depthZ*d]
 const rect=(u,d,w,l)=>[
   ...point(u-w,d-l),...point(u+w,d-l),...point(u+w,d+l),...point(u-w,d+l)
 ]
 // The Blender pillars sit inside the lot edges. Their stone bases are
 // wider than the shafts. Collide at the same scale, rotation and skew as
 // the rendered shophouse so the covered path stays open behind them.
 for(const side of [-1,1])sg.obstacle(rect(side*2.801,-.147,.245,.3345),y,head)
 sg.obstacle(rect(2.923,.279,.077,.077),y,head)
 // The tiled floor and its higher stone edge support the visible feet.
 sg.obstacle(rect(0,-1.03,3.0125,1.1755),y,.068*sy).platform=true
 sg.obstacle(rect(0,.096,3.006,.1155),y,.1305*sy).platform=true
}
export function shopLots(sg){
 const list=[],districts=new Map()
 sg.customBuildings??=new Set()
 reserveHouse(sg)
 const stat={}
 for(const f of sg.buildings){
  // The river terraces are surveyed as individual parcels with no storey
  // counts. Their placeholder 15 m roof is not a measured tower height.
  const riverside=f.flags&4&&f.h===15&&f.x> -3691&&f.x< -3548&&f.z> -1514&&f.z< -1177
  if(sg.customBuildings.has(f)||f.pts.length!==8||f.type>3||f.bot>0||f.flags&3||f.h<5.9||f.h>(f.flags&8||riverside?16.15:14.75)||f.z>300||f.z< -6740||f.x<-7400||f.x>4460)continue
  // The same terrace fronts both Muscat and Bussorah Streets. Choosing
  // the closest axis alone gave the pedestrian lane an unbroken back wall.
  const corridor=f.x> -2556&&f.x< -2437&&f.z> -3019&&f.z< -2892
  let a,second,walk
  for(const n of [0,2,4,6]){
   const p=front(sg,f,n,corridor)
   if(p&&corridor){
     if(p.street==='Bussorah Street')walk=p
     if(p.street==='Muscat Street')second=p
   }
   if(p&&(!a||p.best<a.best))a=p
  }
  if(walk)a=walk
  if(!a||riverside&&a.street!=='Boat Quay'&&a.street!=='Circular Road')continue
  const {x,z,nx,nz,w,depth,street,i,j}=a
  const seed=(Math.imul(floor(x*8),3413)^Math.imul(floor(z*8),1073333))>>>0
  const tag=street==='Pagoda Street'
  let style=(seed^(seed>>>7))>>>0
  style=style%6
  if(tag&&x< -4227)style=z<.58*(x+4218)-945?0:[0,4,1,0][seed%4]
  if(tag&&x> -4197&&x< -4152&&nz>0)style=[1,2,1,0,3][abs(Math.round((x+4197)/4.95))%5]
  if(tag||street==='Trengganu Street'){
    const u=(x+4218)*.8661847+(z+945)*.499724
    const v=(z+945)*.8661847-(x+4218)*.499724
    a.cleanSill=Math.abs(u-43)<64&&Math.abs(v)<33&&!(u>34&&u<36||u>63&&u<66||u< -16)
    if(v<0&&tag&&u>12&&u<56){
       a.passageLabel=[3,2,0,1,5,6,4,7,3][Math.max(0,Math.min(8,Math.round((u-14.42)/5.099)))]
       if(u>18&&u<27)style=4
    }
  }
  const y=sg.land(x,z)
  if(y<.36||abs(sg.land(a.backX,a.backZ)-y)>2.8)continue
  const sy=riverside?[.846,.924,1.031,1.098,.983,.871,.959][(seed>>>5)%7]:max(.766,min(1.18,(f.h+(f.h>10.2?0:1.06))/11.07))
  Object.assign(a,{seed,style,y,sy,f})
  stat[street]=(stat[street]||0)+1
  list.push(a)
  const t=floor(x/128)+floor(z/128)*4096
  let tile=districts.get(t)
  if(!tile){tile={x:floor(x/128)*128+64,z:floor(z/128)*128+64,houses:[]};districts.set(t,tile)}
  tile.houses.push(a)
  sg.customBuildings.add(f)
  // Upper volume + a parallel recessed ground floor. Add the two piers
  // as narrow physical columns, leaving each arcade open at both ends.
  f.bot=3.414*sy;f.baseY=y;f.h=12.4*sy
  const wall=Array.from(f.pts)
  const frontages=[a]
  if(walk&&second&&second.nx*walk.nx+second.nz*walk.nz<-.857&&depth>19.55){
    const middleX=(x+a.backX)*.5,middleZ=(z+a.backZ)*.5
    Object.assign(a,{backX:middleX,backZ:middleZ,depth:depth*.5})
    Object.assign(second,{seed:(seed+29)>>>0,style:(style+1)%6,sy,y,f,backX:middleX,backZ:middleZ,depth:depth*.5})
    list.push(second);frontages.push(second);tile.houses.push(second)
    stat[second.street]=(stat[second.street]||0)+1
  }
  for(const side of frontages){
    installArcade(sg,side,f.bot)
    for(const n of [side.i,side.j]){
      wall[n]-=side.nx*side.depth*.1
      wall[n+1]-=side.nz*side.depth*.1
    }
  }
  sg.obstacle(wall,y,f.bot)
 }
 return {list,districts,stat}
}
