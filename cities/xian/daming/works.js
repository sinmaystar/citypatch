import {M} from './finishes.js'

const sides=[-1,1]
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
    [0,.161,.111],[.112,.159,.11],[.368,.122,.104],[.477,.133,.134,0,.019],
    [.61,.148,.117],[.721,.136,.098,0,-.008],[.783,.066,.067],
    [.795,.056,.077,0,.024],[.834,.092,.093,0,.036],[.908,.094,.1,0,.028],
    [.948,.079,.081,0,.008],[.99,.043,.061,0,-.022],[1,.003,.004,0,-.032]
  ])
  for(const k of sides){
    const point=(u,v,a)=>[x+k*h*u,y+v*h,z+a*h]
    const sleeve=point(.164,.474,.038)
    f.rod(point(.109,.711,0),sleeve,.069*h,m,7,.061*h)
    f.rod(sleeve,point(.122,.461,.139),.061*h,m,6,.039*h)
    f.rod(point(.07,.039,.064),point(.099,.043,.162),.053*h,m,6,.037*h)
    if(f.level<2)continue
    f.rod(point(.062,.882,.112),point(.026,.874,.13),.0061*h,M.clay,4)
    f.rod(point(.093,.458,.158),point(.151,.469,.127),.021*h,m,6,.034*h)
  }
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

function head(f){
  const m=M.limestone
  f.box(0,.857,0,.922,.056,.96,M.paper)
  f.box(0,.913,0,.809,.061,.85,M.cap)
  f.rod([0,.974,0],[0,1.144,0],.27,M.ash,14,.298)
  form(f,m,0,1.04,0,1,[
    [0,.215,.19],[.148,.297,.292,0,.091],[.248,.365,.376,0,.062],
    [.473,.421,.421,0,.02],[.741,.414,.427],[.91,.378,.399],[1.075,.266,.274],[1.144,.006,.008]
  ],18)
  for(const k of sides){
    f.rod([k*.362,1.64,0],[k*.391,1.297,.031],.111,m,8,.059)
    f.rod([.058*k,1.61,.453],[.218*k,1.631,.373],.027,M.ash,7,.018)
    f.rod([.053*k,1.639,.452],[.201*k,1.674,.374],.031,m,7,.044)
    f.rod([.023*k,1.703,.437],[.263*k,1.743,.337],.041,m,7,.038)
    f.rod([.132*k,1.386,.437],[0,1.341,.475],.017,M.ash,6,.022)
    f.rod([.127*k,1.363,.435],[0,1.313,.471],.014,m,6,.028)
  }
  f.rod([0,1.688,.421],[0,1.487,.538],.044,m,8,.067)
  if(f.level>1)for(let j=0;j<5;j++){
    const r=.427-.011*j*j,n=18-2*j
    for(let i=0;i<n;i++){
      const a=(i+j*.5)*2*PI/n,x=r*sin(a),z=r*cos(a),y=1.868+j*.062
      f.rod([x*.86,y,z*.86],[x,y+.043,z],.066,m,6,.027)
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
      for(let i=-1;i<=1;i++)official(f,.357*i,.862,.166,.491,i?M.biscuit:M.slip)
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
