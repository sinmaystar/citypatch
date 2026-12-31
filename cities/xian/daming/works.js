import {M} from './finishes.js'
import {paint} from '../heritage/finishes.js'

const sides=[-1,1]
const stone=paint(0xb6ad9e,.46,0,.07)
const terracotta=paint(0xc19c77,.41),ochre=paint(0xd0925b,.41)
const {sin,cos,PI}=Math

// Turn a ceramic body around a slightly wandering axis. Relative heights,
// radii and offsets preserve the lean of a pose in both front and side view.
function form(f,m,x,y,z,scale,rows,n=f.level>1?10:7){
  for(const [i,[v,w,d,u=0,a=0]] of rows.entries()){
    const points=[],normals=[]
    for(let j=0;j<n;j++){
      const c=cos(j*2*PI/n),s=sin(j*2*PI/n)
      points.push([x+scale*(u+c*w),y+scale*v,z+scale*(a+s*d)])
      normals.push([c,0,s])
    }
    f.ring(m,points,normals,i,false)
  }
}

function official(f,x,y,z,h,m){
  form(f,m,x,y,z,h,[
    [0,.113,.103],[.112,.118,.11],[.368,.122,.104],[.477,.133,.134,0,.019],
    [.61,.132,.117],[.721,.117,.098,0,-.008],[.783,.066,.067],
    [.795,.056,.077,0,.024],[.834,.092,.093,0,.036],[.908,.094,.1,0,.028],
    [.948,.079,.081,0,.008],[.99,.043,.061,0,-.022],[1,.003,.004,0,-.032]
  ])
  for(const k of sides){
    const point=(u,v,a)=>[x+k*h*u,y+v*h,z+a*h]
    const sleeve=point(.113,k<0?.531:.447,.057)
    f.rod(point(.109,.711,0),sleeve,.069*h,m,7,.061*h)
    if(k<0)f.rod(sleeve,point(.068,.518,.14),.061*h,m,6,.044*h)
    f.rod(point(.07,.039,.064),point(.099,.043,.162),.053*h,m,6,.037*h)
    if(f.level<2)continue
    f.rod(point(.062,.882,.112),point(.026,.874,.13),.0061*h,M.clay,4)
    if(k<0)f.rod(point(.063,.521,.159),point(.087,.519,.127),.024*h,m,6,.031*h)
    f.rod(point(.113,.747,.049),point(0,.656,.118),.014*h,m,6,.008*h)
    f.rod(point(.092,.879,.028),point(.081,.825,.064),.014*h,m,5,.011*h)
  }
  f.rod([x,y+.427*h,z+.019*h],[x,y+.442*h,z+.019*h],.15*h,M.linen,11,.146*h,false)
  f.rod([x,y+.891*h,z+.115*h],[x,y+.841*h,z+.145*h],.011*h,m,5,.018*h)
  f.rod([x-.031*h,y+.816*h,z+.126*h],[x+.029*h,y+.817*h,z+.126*h],.006*h,M.clay,4)
}

function horse(f){
  const m=M.amber
  f.box(0,.86,0,1.54,.083,.66,M.linen)
  f.rod([-.48,1.534,0],[.41,1.524,0],.229,m,10,.202)
  f.rod([.34,1.458,0],[.482,1.994,0],.183,m,10,.106)
  f.rod([.447,1.986,0],[.694,1.852,0],.123,M.biscuit,9,.081)
  f.rod([-.433,1.634,0],[-.677,1.251,0],.047,M.mahogany,8,.073)
  f.rod([-.677,1.251,0],[-.782,.994,0],.074,M.mahogany,8,.029)
  f.rod([.193,1.663,0],[.415,2.07,0],.109,M.mahogany,7,.067)
  f.rod([-.248,1.555,0],[.135,1.555,0],.235,M.jade,10,.229,false)
  f.rod([-.134,1.601,0],[.079,1.601,0],.229,M.biscuit,10,.221,false)
  for(const k of sides){
    f.rod([.42,2.01,k*.066],[.424,2.154,k*.094],.039,m,5,.016)
    f.rod([.519,1.985,.09*k],[.524,1.989,k*.124],.022,M.black)
    f.rod([.57,2.014,k*.083],[.58,1.841,k*.082],.014,M.jade)
    f.rod([.615,1.914,k*.086],[.078,1.661,k*.191],.012,M.jade)
    for(const a of sides){
      const x=.369*a,z=.102*k,u=x+.101*a*k
      f.rod([x,1.506,z],[u,1.198,z],.111,m,8,.047)
      f.rod([u,1.208,z],[u+.021,.949,z],.051,M.biscuit,8,.033)
      f.rod([u+.031,.943,z],[u+.012,.997,z],.059,M.mahogany,7,.041)
    }
  }
}

// The worn, low-relief face in 131016. Recess the eye sockets, then
// follow the closed lids and the surviving lip rather than adding a
// separate nose or eyes to the front of the stone.
function head(f){
  const m=stone
  f.box(0,.857,0,.922,.056,.96,M.paper)
  f.box(0,.913,0,.809,.061,.85,M.cap)
  f.rod([0,.974,0],[0,1.144,0],.27,M.ash,14,.258)
  const close=f.level>1,n=close?52:28,count=close?54:29
  const y=t=>1.062+1.225*t
  const bell=t=>Math.exp(-t*t)
  function radius(t){
    const jaw=.336-.119*bell((t-.037)/.155)
    return jaw*Math.sqrt(Math.max(.0001,1-Math.max(0,(t-.648)/.352)**2))
  }
  function face(x,t){
    const a=Math.abs(x)
    const brow=bell((a-.182)/.13),lid=bell((a-.171)/.111)
    const cheeks=bell((a-.213)/.109)*bell((t-.328)/.124)
    const lip=bell(x/.103)*bell((t-.209-.024*(a/.123)**2)/.019)
    const bridge=bell(x/.055)*bell((t-.417)/.154)
    const tip=bell(x/.091)*bell((t-.354)/.031)
    return .026*cheeks+.039*brow*bell((t-.507-.087*brow)/.041)
      -.071*lid*bell((t-.459)/.081)+.049*lid*bell((t-.469-.022*lid)/.025)
      +.076*bridge+.079*tip+.027*lip-.023*bell(x/.109)*bell((t-.169)/.019)
  }
  function profile(t,x){
    return Math.sqrt(Math.max(0,radius(t)**2-x*x))+.081*bell((t-.255)/.206)+face(x,t)
  }
  for(let j=0;j<=count;j++){
    const t=j/count,r=radius(t)
    const points=[],normals=[]
    for(let i=0;i<n;i++){
      // Concentrate the samples at the front and close the back seam.
      const u=2*PI*i/n-PI,a=u-.62*sin(u),s=sin(a),c=cos(a)
      const x=s*r,z=c*r+(c>0?.081*c*bell((t-.255)/.206)+face(x,t):0)
      points.push([x,y(t),z])
      normals.push([s,0,c])
    }
    f.ring(m,points,normals,j,false)
  }
  for(const k of sides){
    f.rod([k*.308,1.741,0],[k*.307,1.384,.048],.057,m,8,.034)
    if(!close)continue
    function crease(from,to,h,width){
      const point=x=>[x*k,y(h(x)),profile(h(x),x)+.001]
      for(let j=0;j<6;j++){
        const dx=(to-from)/6,x=from+j*dx
        f.rod(point(x),point(x+dx),width,M.ash,4,width,false)
      }
    }
    crease(.084,.243,x=>.446+.012*bell((x-.174)/.118),.0057)
    crease(0,.099,x=>.233+.012*(x/.099)**2,.0047)
  }
  if(close)for(let j=0;j<7;j++){
    const t=.72+j*.043,r=radius(t),n=Math.round(r*103)
    for(let i=0;i<n;i++){
      const a=(i+j*.5)*2*PI/n,x=r*sin(a),z=r*cos(a)
      f.rod([x*.947,y(t)-.022,z*.947],[x*1.036,y(t)+.029,z*1.036],.034,m,6,.016,false)
    }
  }
}

function tile(f,x,y,r,m){
  const n=f.level>1?16:10
  f.rod([x,y,-.15],[x,y,-.056],r,m,n)
  f.rod([x,y,-.055],[x,y,-.039],r*.86,M.clay,n)
  f.rod([x,y,-.033],[x,y,.021],r*.236,m,9)
  for(let i=0;i<8;i++){
    const a=i*PI/4,u=r*sin(a),v=r*cos(a)
    f.rod([x+u*.26,y+v*.26,-.026],[x+u*.726,y+v*.726,-.028],r*.107,m,6,r*.137)
  }
}

function ridge(f){
  // 150 cm high, 100 cm along the base and 65 cm across (Zhaoling).
  // Follow the rising tail of the excavation display, not a modern dragon.
  const rows=[[0,.5],[.42,.5],[.78,.428],[1.02,.362],[1.235,.27],[1.417,.17],[1.5,.025]]
  for(let i=0;i<rows.length-1;i++){
    const [a,w]=rows[i],[b,h]=rows[i+1]
    const point=(u,k,v)=>[v*v*.31+u,.859+v,k*(.325-.103*v)]
    for(const k of sides){
      f.quad(M.ash,point(-w,k,a),point(w,k,a),point(h,k,b),point(-h,k,b))
      f.quad(M.slate,point(w*k,-1,a),point(w*k,1,a),point(h*k,1,b),point(h*k,-1,b))
      if(f.level>1)f.rod(point(-w,k,a),point(w,k,a),.024,M.brick,6)
    }
  }
  for(const k of sides)tile(f,1.79*k,1.52,.29,M.ash)
}

export function works(f,work){
  switch(work){
    case 'ridge':return ridge(f)
    case 'horse':return horse(f)
    case 'stone':return head(f)
    case 'envoys':
      for(let i=-1;i<=1;i++)official(f,.357*i,.862,.166,.491,i?terracotta:ochre)
      for(const k of sides)official(f,1.577*k,.862,.023,.78,M.biscuit)
      break
    case 'tiles':
      for(let i=-2;i<=2;i++)tile(f,.972*i,1.536,.239+.014*i,i%2?M.biscuit:M.ash)
      break
    case 'bricks':
      for(let i=-2;i<=2;i++){
        const x=i*1.048
        f.box(x,.863,-.149,.835,.813,.14,M.ash)
        tile(f,x,1.267,.31,M.brick)
      }
  }
}
