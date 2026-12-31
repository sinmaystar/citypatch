import {M} from './finishes.js'
import {paint} from '../heritage/finishes.js'

const sides=[-1,1]
const red=paint(0x803036,.34),ink=paint(0x584041,.23),grey=paint(0x70717a,.37)

// The outline is printed on the rear glass. Visitors can step aside and
// see a different mound through the very same aperture.
function elevation(f,s){
  const {tower,d}=s,z=-d+.009
  const scale=tower?.332:1
  const x=u=>u*scale,y=h=>tower?2.31+(h-1.71)*scale:h
  const rect=(a,b,c,e,m,layer=0)=>f.wall(x(a),y(b),x(c),y(e),z+.002*layer,m)
  const line=(a,b,c,e,t,m,layer=1)=>{
    const point=(u,h)=>[x(u),y(h),z+layer*.002]
    const n=t*.5/Math.hypot(c-a,e-b)
    const dx=n*(b-e),dy=n*(c-a)
    f.quad(m,point(a-dx,b-dy),point(c-dx,e-dy),point(c+dx,e+dy),point(a+dx,b+dy))
  }
  if(tower){
    // Back-projected switchback landings, in the pane's own elevation.
    const stairs=[[1.06,-.1],[.67,.44],[1.03,.68],[.58,1.07],[.82,1.33],[.42,1.55],[.74,1.7]]
    for(const k of sides){
      for(let i=1;i<stairs.length;i++){
        const [a,b]=stairs[i-1],[c,e]=stairs[i]
        rect(c*k-.14,e-.008,c*k+.14,e+.01,ink)
        line(a*k,b,c*k,e,.021,ink)
        line(a*k,b+.079,c*k,e+.079,.015,red)
        for(let j=0;j<=5;j++){
          const u=k*(a+(c-a)*j/5),v=b+(e-b)*j/5
          line(u,v,u,v+.079,.013,ink)
        }
      }
    }
    for(const i of [1,3,5,6]){
      const [width,h]=stairs[i],w=i===6?.914:width
      rect(-w,h-.007,w,h+.012,ink)
      rect(-w,h+.079,w,h+.094,red)
      for(let j=-4;j<=4;j++)rect(w*j*.25-.005,h,w*j*.25+.005,h+.079,red)
    }
  }else{
    rect(-.91,1.71,.913,1.782,M.shingle)
    rect(-.09,1.697,.206,1.796,M.cap,1)
    for(const u of [-.54,-.41,.27,.77])rect(u,1.704,u+.091,1.791,M.stone,1)
    for(const h of [1.754,1.782,1.821])rect(-.809,h,.879,h+.005,M.paper,4)
    for(let j=0;j<=24;j++){
      const u=-.804+j*.07
      rect(u,1.754,u+.007,1.828,M.cap,4)
    }
  }

  const count=tower?5:11
  for(const upper of tower?[false]:[false,true]){
    const e=upper?2.18:tower?2.184:1.989
    const base=upper?2.07:1.78
    const w=upper?.811:1.013
    const l=-w*.86,r=w*.622
    const step=(r-l)/count
    rect(l,base,r,e,red)
    rect(l,base+.135*(e-base),r,e-.044,ink,1)
    for(let j=0;j<=count;j++){
      const u=l+step*j
      rect(u-.009,base,u+.009,e,red,2)
      rect(u-.021,e-.023,u+.021,e,ink,3)
      if(j===count)continue
      rect(u+.012,e-.039,u+step-.012,e-.02,M.paper,2)
      line(u,e,u+.03,e-.06,.006,ink,3)
      line(u+step,e,u+step-.03,e-.06,.006,ink,3)
      if(f.level>1&&!upper)for(let i=1;i<=3;i++){
        rect(u+.011+i*step*.2,base+.013,u+.014+i*step*.2,e-.046,red,2)
      }
    }
    // Short return on the right, with diminishing bays.
    for(let j=0;j<4;j++){
      const a=r+.054*w*j
      rect(a,base+.002*j,a+.065,e-.001*j,ink)
      rect(a,base+.002*j,a+.009,e-.001*j,red,3)
    }
    const rise=upper||tower?.166:.085
    const hip=tower?.267:upper?.381:.639
    rect(-w,e-.012,w,e+.012,red,4)
    const roof=(u,h)=>[x(u),y(h),z+.008]
    f.quad(grey,roof(-w,e+.013),roof(w,e+.013),roof(hip,e+rise),roof(-hip,e+rise))
    rect(-hip,e+rise-.004,hip,e+rise+.006,ink,5)
    for(const k of sides){
      line(k*w,e+.015,k*hip,e+rise,.011,ink,5)
      line(k*w,e+.033,k*(w-.131),e+.015,.012,ink,5)
      if(!upper&&!tower)continue
      line(k*hip,e+rise,k*(hip+.022),e+rise+.054,.022,ink,5)
      line(k*(hip+.023),e+rise+.053,k*(hip-.007),e+rise+.079,.014,ink,5)
    }
  }
}

function title(f,x,y,z,w,h,tower){
  const band=tower?90:0
  f.wall(x-w*.5,y,x+w*.5,y+h,z,M.legends,[0,1-(band+87)/256,1,1-band/256])
}

function information(f,s){
  const {side,d,w}=f.frame.site
  const left=side<0
  const {tower}=s
  f.box(0,0,0,w*2,s.height,2*d,left?M.corten:M.bead)
  if(f.level<1)return
  if(!left){
    title(f,0,1.98,d+.004,.394,.141,false)
    f.wall(-w*.78,.99,w*.77,1.31,d+.004,M.detail)
    for(const start of [1.38,.61])for(let i=0;i<14;i++){
      const y=start+i*.026
      f.wall(-w*.773,y,w*(i%4?.735:.395),y+.007,d+.004,M.aged)
    }
    return
  }
  const trim=tower?M.brass:M.truss
  const x=-w*.405
  title(f,0,2.271,d+.012,.491,.148,tower)
  f.box(x,1.248,d,.372,.583,.046,M.bronze)
  f.wall(x-.174,1.26,x+.174,1.821,d+.026,M.diagram)
  for(const j of tower?[0]:[0,1]){
    const y=1.273+j*.304
    f.box(w*.412,y,d,.381,.26,.052,M.brass)
    f.wall(w*.412-.182,y+.007,w*.412+.182,y+.251,d+.028,j?M.detail:M.plans[0])
  }
  // Outline crest pin-mounted above the bilingual title.
  if(tower){
    const edge=(x,y,u,v)=>f.rod([x,y,d+.026],[u,v,d+.026],.006,trim,4,.006,false)
    for(const k of sides){
      edge(k*.121,2.458,k*.073,2.643)
      edge(k*.102,2.658,k*.04,2.698)
      edge(k*.04,2.648,k*.04,2.697)
      for(let j=0;j<3;j++){
        const w=.121-.016*j,h=2.458+.061*j
        edge(k*w,h,k*.014,h+.061)
        edge(k*(w-.016),h+.061,k*.014,h)
      }
    }
    for(const [w,h] of [[.121,2.458],[.088,2.643],[.102,2.658],[.04,2.698]])edge(-w,h,w,h)
  }else{
    f.beam(-.272,2.46,.272,2.46,d+.024,.011,.021,trim)
    for(const k of sides)f.beam(k*.092,2.573,k*.251,2.486,d+.024,.013,.021,trim)
    for(let j=0;j<3;j++){
      const h=2.497+j*.037,w=.23-.061*j
      f.beam(-w,h,w,h,d+.027,.011,.018,trim)
    }
  }
}

export function viewer(f,s){
  const {w,d,opening:a,sill,head,height,bevel}=s
  for(const k of sides)f.box(k*(a+w)*.5,-.133,0,w-a,height+.133,d*2,M.bead)
  f.box(0,head,0,2*a,height-head,2*d,M.bead)
  for(const k of sides){
    f.wall(-a,-.133,a,sill+(k<0?bevel:0),k*d,M.bead)
  }
  f.quad(M.bead,[-a,sill,d],[a,sill,d],[a,sill+bevel,-d],[-a,sill+bevel,-d])
  for(const leaf of s.panels)information(f.batch.facade(leaf),s)
  if(f.level<1)return
  f.quad(M.legends,[-.166,sill+bevel*.31+.008,d*.38],[.166,sill+bevel*.31+.008,d*.38],
    [.166,sill+bevel*.73+.008,-d*.46],[-.166,sill+bevel*.73+.008,-d*.46],[0,0,1,.305])
  elevation(f,s)
}
