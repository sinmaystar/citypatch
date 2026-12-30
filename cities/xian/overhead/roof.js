import {crown} from './layout.js'
import {SHEET,GLASS,LATTICE,LIGHT,VENT,METAL} from './finish.js'

const {abs,round,max}=Math
const zinc=0xb8bcbc,lip=0xd8d7d1,rib=0x858b89

function end(m,q,u,sign,v,z,a,b,k){
  const base=q.eave-1.08
  const left=a-.335,right=b-.335
  const type=q.line===14||q.line===0?GLASS:VENT
  m.face([u,left,v],[u,right,z],[u,b,z],[u,a,v],METAL,lip,1,1,sign>0)
  const x=u-sign*1.52
  m.face([x,base,v],[x,base,z],[x,right,z],[x,left,v],type,
    type===GLASS?0x5f777e:0x677071,1,1,sign>0)
  if(!m.detail)return
  m.beam([u,a-.267,v],[u,b-.267,z],.093,0x747b78)
  m.beam([x+sign*.077,base,v],[x+sign*.077,left,v],.092,lip)
  if(m.close&&k%2===0){
    m.beam([x-sign*.3,base,v],[x-sign*.3,right,z],.062,rib)
  }
}

// Short standing-seam strips run parallel to the rails. The trusses are
// separate from the roof skin so a traveller sees the void between them.
export function shelter(m,q){
  const half=q.w/2+1.34,reach=q.d/2+.96
  const n=m.detail?q.line?16:12:8
  const span=reach*2/n
  const runs=max(3,round(q.w/(q.line?14.3:10.6)))
  const glass=q.line===14||q.line===10||q.line===0
  const foot=q.eave-1.08
  for(let k=0;k<n;k++){
    const v=-reach+k*span,z=v+span
    const a=crown(q,v),b=crown(q,z)
    const clear=glass&&abs(k+.5-n/2)<n*.13
    m.face([-half,a,v],[half,a,v],[half,b,z],[-half,b,z],clear?GLASS:SHEET,
      clear?0x577785:q.line===5?0x8c9494:zinc,1,1,true)
    for(const sign of [-1,1])end(m,q,half*sign,sign,v,z,a,b,k)
    if(!m.detail)continue
    m.face([-half,a-.325,v],[half,a-.325,v],[half,b-.325,z],[-half,b-.325,z],
      clear?GLASS:LATTICE,clear?0x7c929a:0xa6a89d)
    if(m.close||clear){
      m.beam([-half,a+.016,v],[half,a+.016,v],.069,clear?0x5a656a:0x929796)
    }
    for(let j=1;j<runs;j++){
      const x=q.w*(j/runs-.5)
      if(!m.close&&j%2===1)continue
      m.beam([x,a-.412,v],[x,b-.412,z],.239,lip,METAL,.21)
      if(m.close&&k>0&&k<n-1){
        const high=k%2===0
        m.beam([x,high?a-.42:foot,v],[x,high?foot:b-.42,z],.077,rib)
      }
    }
  }
  for(const sign of [-1,1]){
    const top=crown(q,reach)
    m.slab(0,(reach-.095)*sign,2*half,.19,top-.36,top+.044,lip)
    m.slab((half-1.47)*sign,0,.38,q.d+.94,foot-.16,foot+.17,lip)
    if(m.detail){
      m.slab(0,(reach-.378)*sign,2*half-.4,.18,q.eave-.61,q.eave-.38,0x666f71)
      const e=sign*(half-1.252)
      m.slab(e,0,.08,q.d+.4,foot-.063,foot+.027,0xe8dda7,LIGHT)
      for(let i=0;i<=runs;i++){
        const x=(i/runs-.5)*(q.w-.66),v=sign*(q.d*.5-.465)
        m.slab(x,v,.43,.38,q.track+.68,q.eave-.096,0xc8c7bc)
        if(m.close)m.beam([x,foot-1.42,v],[x,foot,v-sign*(q.line===10?.717:1.61)],.142,0x949991)
      }
    }
  }
  if(m.detail)for(let j=1;j<runs;j++){
    if(!m.close&&j%2===1)continue
    m.slab(q.w*(j/runs-.5),0,.206,q.d-.62,foot-.06,foot+.088,0xb2b4aa)
  }
}
