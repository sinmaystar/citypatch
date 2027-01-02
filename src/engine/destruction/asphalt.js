import {closest,key} from '../survey/data.js'
import {anyCell,cellKey,cellSize,traceCells} from './grid.js'

const {abs,atan2,ceil,cos,floor,hypot,max,min,sin}=Math
export const segments=64,side=segments+1,spacing=cellSize/segments,cutDepth=.007,gradeClearance=.46
export const rimScale=(angle,theta)=>1+.093*cos(theta*7+angle)+.064*sin(theta*13-angle)

export function atGrade(f){
  return !(f.flags&35)&&!f.civic&&!f.civicY&&!f.joinDeck&&!f.concourse&&f.bore==null
}

export function roadway(data,x,z,padding=0){
  let best
  for(let j=floor((z-padding)/64);j<=floor((z+padding)/64);j++)
  for(let i=floor((x-padding)/64);i<=floor((x+padding)/64);i++){
    const ways=data.lines.get(key(i,j))
    if(!ways)continue
    for(const f of ways){
      if(f.type<16||f.type>19||!atGrade(f))continue
      const w=f.h*.5+padding
      if(x<f.left-w||x>f.right+w||z<f.top-w||z>f.bottom+w)continue
      const hit=closest(f,x,z,min(best?.d2??Infinity,w*w))
      if(hit)best=hit
    }
  }
  return best
}

export function asphaltField(){
  const cells=new Map()
  function cell(i,j){
    const id=cellKey(i,j)
    let result=cells.get(id)
    if(!result){
      result={i,j,x:i*cellSize,z:j*cellSize,scars:[]}
      cells.set(id,result)
    }
    return result
  }
  const at=(x,z)=>cells.get(cellKey(floor(x/cellSize),floor(z/cellSize)))
  function stamp({x,z,radius,depth,angle},height,minFloor){
    const changed=[]
    const c=cos(angle),s=sin(angle)
    const reach=radius*1.17
    for(let j=floor((z-reach)/cellSize);j<=floor((z+reach)/cellSize);j++)
    for(let i=floor((x-reach)/cellSize);i<=floor((x+reach)/cellSize);i++){
      const wx=i*cellSize,wz=j*cellSize
      const left=max(0,ceil((x-reach-wx)/spacing)),right=min(segments,floor((x+reach-wx)/spacing))
      const top=max(0,ceil((z-reach-wz)/spacing)),bottom=min(segments,floor((z+reach-wz)/spacing))
      let patch,lo=segments,hi=0,up=segments,down=0
      for(let b=top;b<=bottom;b++)for(let a=left;a<=right;a++){
        const u=(wx+a*spacing-x)/radius,v=(wz+b*spacing-z)/radius
        const along=u*c+v*s,across=(v*c-u*s)*1.23
        const theta=atan2(across,along)
        const dist=hypot(along,across)/rimScale(angle,theta)
        if(dist>=1)continue
        const falloff=cos(dist*Math.PI*.5)**1.45
        const contour=1-.113*dist*sin(theta*6+angle)*cos(dist*13)
        if(!patch){
          patch=cell(i,j)
          grow(patch,max(0,left-1),min(segments,right+1),max(0,top-1),min(segments,bottom+1))
        }
        const n=(b-patch.top)*patch.width+a-patch.left,amount=depth*falloff*contour
        const {depths}=patch.base,previous=depths[n]
        const settled=max(previous,amount)+.34*min(previous,amount)
        depths[n]=max(previous,min(4.8,depth*3.2,settled))
        if(depths[n]>gradeClearance)patch.deep=true
        lo=min(lo,a);hi=max(hi,a);up=min(up,b);down=max(down,b)
      }
      if(patch){
        extendBase(patch,max(0,lo-1),min(segments,hi+1),max(0,up-1),min(segments,down+1),height)
        if(minFloor){
          const {depths,floors}=patch.base
          for(let b=up;b<=down;b++)for(let a=lo;a<=hi;a++){
            const n=(b-patch.top)*patch.width+a-patch.left
            const room=max(0,floors[n]-minFloor(wx+a*spacing,wz+b*spacing))
            if(depths[n]>room)depths[n]=room
          }
          patch.deep=false
          for(let k=0;k<depths.length;k++)if(depths[k]>gradeClearance){patch.deep=true;break}
        }
        changed.push(patch)
      }
    }
    return changed
  }
  // Cuts only deepen. A triangle cannot be deeper than its deepest vertex.
  const deep=patch=>patch.deep
  const deepCutsIn=(left,top,right,bottom)=>anyCell(cells,deep,left,top,right,bottom)
  return {cells,cell,at,stamp,deepCutsIn,trace:(o,d,len)=>traceCells(cells,o,d,len,traceBed)}
}

// A long strafing run may touch hundreds of cells just once. Retain only
// the rectangle around the cuts, plus one sample for the bordering triangles.
function grow(patch,left,right,top,bottom){
  const old=patch.base
  if(old){
    if(left>=patch.left&&right<=patch.right&&top>=patch.top&&bottom<=patch.bottom)return
    left=min(patch.left,left);right=max(patch.right,right)
    top=min(patch.top,top);bottom=max(patch.bottom,bottom)
  }
  const width=right-left+1,n=width*(bottom-top+1)
  const base={depths:new Float32Array(n),floors:new Float32Array(n),land:new Float32Array(n),ready:new Uint8Array(n)}
  if(old){
    for(const k of Object.keys(base))for(let j=patch.top;j<=patch.bottom;j++){
      const start=(j-patch.top)*patch.width
      base[k].set(old[k].subarray(start,start+patch.width),(j-top)*width+patch.left-left)
    }
  }
  Object.assign(patch,{left,right,top,bottom,width,base})
}

function extendBase(patch,left,right,top,bottom,height){
  const {floors,land,ready}=patch.base
  for(let j=top;j<=bottom;j++)for(let i=left;i<=right;i++){
    const k=(j-patch.top)*patch.width+i-patch.left
    if(ready[k])continue
    const [raw,grade]=height(patch.x+i*spacing,patch.z+j*spacing)
    patch.ceiling=max(patch.ceiling??-Infinity,grade)
    land[k]=raw
    floors[k]=grade
    ready[k]=1
  }
}

export function depthAt(cell,x,z){
  return cell?.base?sample(cell.base.depths,cell,x,z):0
}

export function floorAt(cell,x,z,depth){
  return sample(cell.base.floors,cell,x,z)-depth
}

function sample(grid,{x,z,left,right,top,bottom,width},wx,wz){
  const u=(wx-x)/spacing,v=(wz-z)/spacing
  if(u<left||u>right||v<top||v>bottom)return 0
  const ix=min(right-1,floor(u)),iz=min(bottom-1,floor(v))
  const a=u-ix,b=v-iz,k=ix-left+(iz-top)*width
  return a+b<=1?grid[k]*(1-a-b)+grid[k+1]*a+grid[k+width]*b:
    grid[k+width+1]*(a+b-1)+grid[k+1]*(1-b)+grid[k+width]*(1-a)
}

function nextLine(x,speed){
  return speed?((floor(x/spacing)+(speed>0))*spacing-x)/speed:Infinity
}

// A grazing shot can cross a whole kerb between two terrain samples.
// On either side of each grid line and diagonal the cut and clearance
// are both linear. Solve the first crossing without mounting a mesh.
function traceBed(cell,o,d,len,start,end){
  if(!cell.base||start>=end||o.y+min(d.y*start,d.y*end)>cell.ceiling)return len
  const x=o.x+start*d.x,z=o.z+start*d.z,diag=d.x+d.z
  const dx=spacing/abs(d.x),dz=spacing/abs(d.z),ds=spacing/abs(diag)
  let tx=start+nextLine(x,d.x),tz=start+nextLine(z,d.z),ts=start+nextLine(x+z,diag)
  let a=depthAt(cell,x,z),h=o.y+start*d.y-floorAt(cell,x,z,a)
  while(start<end){
    const next=min(end,tx,tz,ts)
    const u=o.x+next*d.x,v=o.z+next*d.z
    const b=depthAt(cell,u,v),k=o.y+next*d.y-floorAt(cell,u,v,b)
    if(a>cutDepth||b>cutDepth){
      const from=a>cutDepth?0:(cutDepth-a)/(b-a)
      const to=b>cutDepth?1:(cutDepth-a)/(b-a)
      const near=h+(k-h)*from,far=h+(k-h)*to
      if(a<=cutDepth&&near<=0&&near>=-gradeClearance)return start+from*(next-start)
      if(near*far<=0&&h!==k)return start+h/(h-k)*(next-start)
      if(b<=cutDepth&&far<=0&&far>=-gradeClearance)return start+to*(next-start)
    }
    if(next===tx)tx+=dx
    if(next===tz)tz+=dz
    if(next===ts)ts+=ds
    a=b;h=k;start=next
  }
  return len
}

export function looseHeight(data,surface){
  return (x,z)=>{
    const land=data.land(x,z),grade=surface(x,z,land+gradeClearance)
    return [land,abs(grade-land)<=gradeClearance?grade:land]
  }
}

// A 16 m patch keeps its height field for the session. Only the loose
// surfacing has a budget. Repeated fire displaces the smallest old piles
// first, so a spray of bullets cannot erase a shell crater's broken rim.
export function scatterAsphalt({scars},shape,seed,retire){
  const {x,z,radius,depth,angle}=shape
  const index=scars.findIndex(s=>hypot(x-s.x,z-s.z)<min(radius,s.radius)*.46)
  const scar=index<0?{...shape,seed}:scars.splice(index,1)[0]
  if(index>=0){
    if(radius>scar.radius){scar.radius=radius;scar.angle=angle}
    scar.depth=min(4.8,max(depth,scar.depth)+min(depth,scar.depth)*.32)
  }
  scar.blocks=scar.depth>.21?min(34,ceil(scar.radius*4.6+scar.depth*1.5)):0
  scar.chips=min(148,ceil(scar.radius**2*5+9))
  scar.volume=scar.radius**2*scar.depth
  let blocks=scar.blocks,chips=scar.chips
  for(const s of scars){blocks+=s.blocks;chips+=s.chips}
  while(scars.length>=32||blocks>128||chips>512){
    let least=0
    for(let i=1;i<scars.length;i++)if(scars[i].volume<scars[least].volume)least=i
    const displaced=scars.splice(least,1)[0]
    blocks-=displaced.blocks;chips-=displaced.chips
    retire(displaced)
  }
  scars.push(scar)
  return scar
}

// A torn piece of surfacing pitches with the lip beneath it. Its footprint
// is shared by the collision index, wheel supports and the concrete mesh.
export function asphaltPlate(x,z,w,d,h,yaw,random,height){
  const c=cos(yaw),s=sin(yaw),top=height(x,z)+h
  const reach=w*.39
  const slope=(dx,dz)=>max(-.5,min(.5,(height(x+dx,z+dz)-height(x-dx,z-dz))/(2*reach)))
  const riseX=slope(reach,0)+.15*(random(23)-.5)
  const riseZ=slope(0,reach)+.15*(random(24)-.5)
  const pts=[]
  const count=5+floor(random(25)*3)
  let y=top-h-.043
  for(let i=0;i<count;i++){
    const t=2*Math.PI*(i+random(i+26)*.42)/count
    const radius=.33+.26*random(i+34)
    const u=w*radius*cos(t),v=d*radius*sin(t)
    const dx=u*c-v*s,dz=u*s+v*c
    pts.push(x+dx,z+dz)
    y=min(y,height(x+dx,z+dz)-.034-dx*riseX-dz*riseZ)
  }
  return {x,z,w,d,y,top,yaw,pts,riseX,riseZ,material:'stone'}
}
