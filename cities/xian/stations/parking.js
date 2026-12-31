import {ShapeUtils,Vector2} from 'three'
import {BOARD,PANEL,ROOF,AMBER,STONE,LIGHT,SOFFIT,SEDUM} from './finishes.js'

// Raised parking decks follow the concave outlines above the approach roads.
export function garage(m,{ring,lo,ceiling,piers,h,roof,name}){
  const shape=ring.map(([x,z])=>new Vector2(x,z))
  const point=(i,y)=>[ring[i][0],y??roof(ring[i][1]),ring[i][1]]
  for(const [a,b,c] of ShapeUtils.triangulateShape(shape,[])){
    m.face(point(a),point(c),point(b),null,SEDUM,0x75814c)
    if(m.level>=0)m.face(point(a,ceiling),point(b,ceiling),point(c,ceiling),null,SOFFIT,0x848684)
  }
  if(m.level>=0)for(const [x,z] of piers){
    m.slab(x,z,1.22,1.22,lo-.35,ceiling,0x9d9383,STONE)
    if(!m.detail)continue
    m.slab(x,z,1.71,1.71,ceiling-.62,ceiling,0xbbafa2)
    m.slab(x,z,1.34,1.34,ceiling-.75,ceiling-.62,0xffda9b,LIGHT)
    if(m.close)for(const side of [-1,1]){
      m.slab(x,z+side*.636,1.11,.048,ceiling-2.84,ceiling-2.13,0x36464f,BOARD)
      m.type('qin',x,z+side*.68,.87,ceiling-2.49,.422,side)
    }
    for(const y of [ceiling-3.63,ceiling-3.27]){
      m.slab(x,z,1.26,1.26,y,y+.18,0xe8b957)
    }
  }
  const head=h-.97,mid=(ceiling+head)*.5
  for(let i=0;i<ring.length;i++){
    const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length]
    const w=Math.hypot(u-x,v-z)
    const edge={x,z,c:(u-x)/w,s:(v-z)/w}
    m.wall(edge,w,ceiling,head,2)
    m.face([x,head,z],[u,head,v],[u,roof(v),v],[x,roof(z),z],PANEL,0xbdbbb2)
    if(m.level<0)continue
    m.beam([x,roof(z),z],[u,roof(v),v],.23,0xbfbcb1,PANEL)
    if(w<14)continue
    m.band(edge,0,w,head-.17,head+.19,.02,.27,0xc0b9b1,false,PANEL)
    m.band(edge,0,w,ceiling,ceiling+.43,.01,.14,0x787975,false,STONE)
    m.band(edge,0,w,mid-.13,mid+.33,0,.23,0xaaa99e,false,PANEL)
    if(m.detail){
      const n=Math.round(w/10)
      for(let j=0;j<n;j++){
        const t=(j+.5)*w/n
        m.band(edge,t-.35,t+.35,ceiling,head,.1,.39,0xaca99f,true,STONE)
        m.band(edge,t-.064,t+.064,ceiling+.83,ceiling+2.7,.39,.47,0xffc87f,false,AMBER)
      }
    }
    if(w<65||Math.abs(edge.s)>.11)continue
    const t=w/2
    m.band(edge,t-6.1,t+6.1,mid+.51,head-.39,.29,.62,0x244969,true,BOARD)
    m.caption(edge,t-5.61,t-3.96,mid+.83,head-.71,.66,'parking')
    m.caption(edge,t-3.04,t+5.52,mid+.85,head-.73,.66,name)
    if(!m.detail)continue
    // Floor names follow the Qin, Han and Tang sequence on F1–F3.
    for(const [key,y] of [['han',ceiling+1.84],['tang',mid+1.84]]){
      m.band(edge,3,5.22,y-.63,y+.63,.35,.6,0x36464f,true,BOARD)
      m.caption(edge,3.23,5,y-.4,y+.4,.64,key)
    }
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
