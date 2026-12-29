import {ShapeUtils,Vector2} from 'three'
import {BOARD,PANEL,ROOF,AMBER,STONE,LIGHT,SOFFIT} from './finishes.js'

// Raised parking decks follow the concave outlines above the approach roads.
export function garage(m,{ring,lo,ceiling,piers,h,name}){
  const roof=ring.map(([x,z])=>new Vector2(x,z))
  const point=(i,y)=>[ring[i][0],y,ring[i][1]]
  for(const [a,b,c] of ShapeUtils.triangulateShape(roof,[])){
    m.face(point(a,h),point(b,h),point(c,h),null,ROOF,0x97958c)
    if(m.level>=0)m.face(point(a,ceiling),point(c,ceiling),point(b,ceiling),null,SOFFIT,0x848684)
  }
  if(m.level>=0)for(const [x,z] of piers){
    m.slab(x,z,1.22,1.22,lo-.35,ceiling,0x9d9383,STONE)
    if(!m.detail)continue
    m.slab(x,z,1.71,1.71,ceiling-.62,ceiling,0xbbafa2)
    m.slab(x,z,1.34,1.34,ceiling-.75,ceiling-.62,0xffda9b,LIGHT)
    for(const y of [ceiling-3.63,ceiling-3.27]){
      m.slab(x,z,1.26,1.26,y,y+.18,0xe8b957)
    }
  }
  const floors=Math.round(h/3.65)
  for(let i=0;i<ring.length;i++){
    const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length]
    const w=Math.hypot(u-x,v-z)
    const edge={x,z,c:(u-x)/w,s:(v-z)/w}
    m.wall(edge,w,ceiling,h,floors)
    if(w<28||m.level<0)continue
    m.band(edge,0,w,h-.53,h,.02,.27,0xc0b9a6,false,PANEL)
    m.band(edge,0,w,ceiling,ceiling+.87,.01,.14,0x797972,false,STONE)
    if(m.detail){
      for(let j=1;j<floors;j++){
        const y=j*h/floors
        if(y<ceiling)continue
        m.band(edge,0,w,y-.13,y+.33,0,.23,0xaaa99e,false,PANEL)
      }
      const n=Math.round(w/11)
      for(let j=0;j<n;j++){
        const t=(j+.5)*w/n
        m.band(edge,t-.35,t+.35,ceiling,h-.5,.1,.39,0xa39883,true,STONE)
        m.band(edge,t-.08,t+.08,ceiling+.83,Math.min(h-.6,ceiling+5.03),.39,.47,0xffc87f,false,AMBER)
      }
    }
    if(w<41||Math.abs(edge.s)>.11)continue
    const t=w/2
    m.band(edge,t-12,t+12,h-4.64,h-1.12,.29,.62,0x244969,true,BOARD)
    m.caption(edge,t-11.4,t-8.74,h-4.23,h-1.53,.66,'parking')
    m.caption(edge,t-7.31,t+10.57,h-4.17,h-1.68,.66,name)
  }
}

export function offices(m,{x,z}){
  for(const side of [-1,1]){
    m.slab(x,z+(side>0?8.82:-10.47),60.51,.39,0,4.72,0x9d927d,STONE)
    for(const y of [4.72,15.45,30.57]){
      m.slab(x,z+side*10.56,61,.97,y,y+.61,0xbeb9a9,PANEL)
      m.slab(x,z+side*10.92,60,.29,y-.13,y,0xffd69b,AMBER)
    }
    if(!m.detail)continue
    for(let j=-2;j<=2;j++){
      m.slab(x+j*12,z+side*10.48,.42,.49,3.3,30.62,0xc7bdad,PANEL)
    }
  }
  m.flat(x,z,60.5,20.7,31.33,0x8e8d89,ROOF)
}
