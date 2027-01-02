import {DataTexture,DoubleSide,Float32BufferAttribute,LinearFilter,LinearMipmapLinearFilter,MeshLambertMaterial,SRGBColorSpace} from 'three'
import {floorTriangles,halfPlane} from '../../engine/destruction/structure-layout.js'
import {CityKit,hash,mix,random,tau} from '../structures/kit.js'
import {shopFront} from '../survey/blocks.js'

const {cos,floor,max,min,sin,sqrt}=Math
const unit=x=>min(1,max(0,x))
const fade=x=>x*x*(3-2*x)

function noise(x,y){
  const i=floor(x),j=floor(y),u=fade(x-i),v=fade(y-j)
  return mix(mix(hash(i,j),hash(i+1,j),u),mix(hash(i,j+1),hash(i+1,j+1),u),v)-.5
}

// Prepare one 100 KiB tile at load time so an explosion never has to
// synthesise pixels. Three only uploads it when a stain is visible.
const shared=sootMaterial()
function sootMaterial(){
  const n=160,pixels=new Uint8Array(n*n*4)
  const rand=random(752381)
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=(i+.5)*2/n-1,y=(j+.5)*2/n-1,r=sqrt(x*x+y*y)
    if(r>.99)continue
    const cloud=noise(5*x,5*y),dust=noise(17*x,17*y),chip=noise(44*x,44*y)
    const spoke=noise(x*16/(r+.04),y*16/(r+.04))
    const grit=rand()-.5
    const depth=.79-r+.4*cloud+.19*dust+.1*chip+.17*spoke+.12*grit
    let alpha=unit(depth*1.75)*(.88+.21*chip+.27*grit)
    let value=38+22*cloud+19*dust+23*grit
    // Flecks of light aggregate on the inner lip of the strike.
    const rim=r+.18*dust+.085*chip+.04*grit
    if(rim<.23){
      alpha=.97
      value=23+22*chip+(rim>.1?max(0,chip*217+grit*91+25):0)
    }else if(grit>.465&&r<.85)alpha+=.24
    const k=(j*n+i)*4
    pixels[k]=value
    pixels[k+1]=value*.90
    pixels[k+2]=value*.79
    pixels[k+3]=255*unit(alpha)*unit((.98-r)*6)
  }
  // Hairline cracks split as they run outwards. Rasterise once so the
  // fine ends disappear smoothly at distance without extra triangles.
  function fissure(x,y,direction,length){
    for(let i=0;i<length;i++){
      if(i%5===0)direction+=(rand()-.5)*1.17
      x+=cos(direction)
      y+=sin(direction)
      if(x<2||x>=n-2||y<2||y>=n-2)break
      const k=(floor(y)*n+floor(x))*4
      pixels[k]=38;pixels[k+1]=31;pixels[k+2]=27
      pixels[k+3]=max(pixels[k+3],224-84*i/length)
      if(length>32&&i===22)fissure(x,y,direction+(rand()<.5?-.86:.86),18+rand()*11)
    }
  }
  for(let i=0;i<7;i++)fissure(n/2,n/2,i*tau/7+rand()*.59,46+rand()*31)
  const map=new DataTexture(pixels,n,n)
  map.colorSpace=SRGBColorSpace
  map.generateMipmaps=true
  map.magFilter=LinearFilter
  map.minFilter=LinearMipmapLinearFilter
  map.needsUpdate=true
  return new MeshLambertMaterial({map,side:DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true})
}

// Clip the deposit to the remaining panels and deck triangles. Calculate
// UVs in the original impact plane, so neither edges nor later breaches
// squash the mark or leave a translucent sheet floating over the opening.
export function scorch(root,{plan,walls,floors},marks,point){
  if(!marks.length)return
  const kit=new CityKit(),uv=[]
  for(const m of marks){
    const {edge}=m
    const angle=hash(m.x,m.z,floor(m.y*16))*tau
    const r=m.size*1.65,c=cos(angle)*.5/r,s=sin(angle)*.5/r
    const put=(x,y,offset=.022)=>{
      uv.push(.5+x*c-y*s,.5+x*s+y*c)
      return point(plan,m,x,y,offset)
    }
    if(edge){
      const patch=(left,right,y,top,offset)=>{
        const a=left-m.u,b=right-m.u,low=y-m.y,high=top-m.y
        if(b-a<.002||high-low<.002)return
        kit.face(0xffffff,put(a,low,offset),put(b,low,offset),put(b,high,offset),put(a,high,offset))
      }
      const panel=wall=>{
        const left=max(m.u-r,wall.left),right=min(m.u+r,wall.right)
        const y=max(m.y-r,wall.y),top=min(m.y+r,wall.top)
        if(left>=right||y>=top)return
        patch(left,right,y,top)
        // A wide blast can cross multiple shop windows and mullions.
        // Their solid faces occlude the parts of the stain behind them.
        if(m.side<0||edge.pier||y>plan.base+3.245||top<plan.base)return
        shopFront(plan.style,edge,left,right,(_,mid,width,bottom,ceiling,depth)=>{
          patch(max(left,mid-width*.5),min(right,mid+width*.5),
            max(y,plan.base+bottom),min(top,plan.base+ceiling),depth*.5+.013)
        })
      }
      if(walls&&!edge.pier){
        for(const wall of walls)if(wall.edge===edge)panel(wall)
      }else panel({left:0,right:edge.width,y:edge.foot,top:edge.pier?.top??(edge.gable?plan.roof:plan.top)})
    }else{
      const {x,z}=m
      const parts=floors??(m.roof&&plan.slopes?plan.slopes:[plan])
      for(const piece of parts){
        if(floors&&piece.level!==m.level)continue
        for(let pts of floorTriangles(piece.pts)){
          pts=halfPlane(pts,1,0,x+r)
          if(pts)pts=halfPlane(pts,-1,0,r-x)
          if(pts)pts=halfPlane(pts,0,1,z+r)
          if(pts)pts=halfPlane(pts,0,-1,r-z)
          if(!pts)continue
          const vertex=i=>put(pts[i]-x,pts[i+1]-z)
          for(let i=4;i<pts.length;i+=2)kit.face(0xffffff,vertex(0),vertex(i-2),vertex(i))
        }
      }
    }
  }
  if(!uv.length)return
  const mesh=kit.put(root,'Soot and spalled masonry',false,shared)
  mesh.geometry.setAttribute('uv',new Float32BufferAttribute(uv,2))
}
