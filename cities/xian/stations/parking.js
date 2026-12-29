import {ShapeUtils,Vector2} from 'three'
import {BOARD,PANEL,ROOF,AMBER,STONE} from './finishes.js'

// The parking structures wrap around approach ramps. Their actual
// concave plans leave the streets and taxi access outside the walls.
export function garage(m,{ring,lo,h,name}){
  const roof=ring.map(([x,z])=>new Vector2(x,z))
  const top=i=>[ring[i][0],h,ring[i][1]]
  for(const [a,b,c] of ShapeUtils.triangulateShape(roof,[])){
    m.face(top(a),top(b),top(c),null,ROOF,0x97958c)
  }
  const floors=Math.round(h/3.65)
  for(let i=0;i<ring.length;i++){
    const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length]
    const w=Math.hypot(u-x,v-z)
    const edge={x,z,c:(u-x)/w,s:(v-z)/w}
    m.wall(edge,w,lo,h,floors)
    if(w<28||m.level<0)continue
    m.band(edge,0,w,h-.53,h,.02,.27,0xc0b9a6,false,PANEL)
    m.band(edge,0,w,0,1.2,.01,.14,0x797972,false,STONE)
    if(m.detail){
      for(let j=1;j<floors;j++){
        const y=j*h/floors
        m.band(edge,0,w,y-.13,y+.33,0,.23,0xaaa99e,false,PANEL)
      }
      const n=Math.round(w/11)
      for(let j=0;j<n;j++){
        const t=(j+.5)*w/n
        m.band(edge,t-.35,t+.35,0,h-.5,.1,.39,0xa39883,true,STONE)
        m.band(edge,t-.08,t+.08,1.3,6.03,.39,.47,0xffc87f,false,AMBER)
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
    m.slab(x,z+side*10.47,60.51,.39,0,3.16,0x9d927d,STONE)
    for(const y of [3.18,15.45,30.57]){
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
