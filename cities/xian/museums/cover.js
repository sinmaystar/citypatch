const {min,max,abs,hypot,cos,sin,PI}=Math

// The roof profiles are shared by the tile builder and the collision model.
// The two runs stop at the walls of the next storey on a lower canopy.
export function roofHeight(roof,u,t){
  return roof.eave+roof.rise*t*(.49+.51*t)+roof.kick*u**8*(1-t)**2
}

export const ridgeProfile=[[-.44,0,.43],[-.015,.41,.51],[.048,.81,.454],[-.08,1.17,.37],
    [-.275,1.308,.296],[-.584,1.372,.21],[-.792,1.314,.064]]

// The upturned end folds back over the ridge. Find the highest crossing
// of either edge of its profile at this distance from the ridge end.
function ridgeTop(x){
  let y=x<0?.45:0
  for(let i=1;i<ridgeProfile.length;i++){
    const [u,a,w]=ridgeProfile[i-1],[v,b,d]=ridgeProfile[i]
    for(const s of [-1,1]){
      const left=u+w*s,right=v+d*s
      if((x-left)*(x-right)>0)continue
      y=max(y,a+(b-a)*(x-left)/(right-left))
    }
  }
  return y
}

function pitch(m,site,w,d,eave,rise,run,kick,finish='tiles',edge=.3){
  const [dx,dz]=Array.isArray(run)?run:[run,run]
  const scale=min(1.45,max(.27,min(w,d)*.091))
  const front=site.kind==='entry'||site.kind==='hall'||site.kind==='eastPorch'
  const lip=front?.095:0,back=site.kind==='entry'?lip:0
  const roof=m.piece('roof',site,0,0,{w,d,eave,rise,dx,dz,kick,finish,edge,scale,lip,back,building:site.kind})
  const {x,z,y,angle}=roof,c=cos(angle),s=sin(angle)
  const u=w-dx,v=d-dz
  function top(p,q){
    const a=min(w,abs((p-x)*c+(q-z)*s)),b=min(d,abs((q-z)*c-(p-x)*s))
    if(min(u,v)<.04){
      const length=max(u,v),along=(u>v?a:b)-length,across=u>v?b:a
      if(length<.08){
        const r=hypot(a,b)/scale
        if(r<.49)return y+eave+rise+scale*(r<.18?1.68:r<.42?1.01:.27)
      }else{
        const t=along/scale
        if(across<.248*scale&&t>-.86&&t<.51){
          return y+eave+rise+scale*ridgeTop(t)
        }
        if(across<.275*scale&&abs(t)<.166){
          return y+eave+rise+scale*(.67+Math.sqrt(.166**2-t*t))
        }
        if(t<=0&&across<.2*scale)return y+eave+rise+scale*.45
      }
    }
    const tx=(w-a)/dx,tz=(d-b)/dz
    const t=min(tx,tz,1)
    const f=t===1?0:tx<tz?b/(d-dz*t):a/(w-dx*t)
    return y+roofHeight(roof,f,t)
  }
  const slab=(a,b,p,q)=>{
    const block=m.block(roof,a,b,p,q,eave+rise,eave-edge)
    block.roofY=top
  }
  if(lip)slab(0,d+lip/2,w*2,lip)
  if(back)slab(0,-d-back/2,w*2,back)
  if(min(u,v)<.04)slab(0,0,w*2,d*2)
  else for(const k of [-1,1]){
    slab(k*(u+dx/2),0,dx,d*2)
    slab(0,k*(v+dz/2),u*2,dz)
  }
}

export const capProfile=[[0,15.72],[1.14,11.95],[3.17,6.07],[5.24,2.32],[6.71,.89],[6.71,0]]
export const drumTop=21.09
export const spireBase=drumTop+capProfile.at(-1)[0]

function dome(m,site){
  const {x,z,y}=site
  const ring=(r,h,bottom)=>{
    const pts=[]
    for(let i=0;i<64;i++)pts.push(x+r*cos(i*PI/32),z+r*sin(i*PI/32))
    return m.data.obstacle(pts,y,h,bottom)
  }
  ring(12.45,drumTop-.84,13.35)
  const canopy=ring(15.72,spireBase,drumTop-.78)
  canopy.roofY=(a,b)=>{
    const d=hypot(a-x,b-z)
    for(let i=1;i<capProfile.length;i++){
      const [h,r]=capProfile[i]
      if(d<r)continue
      const [v,p]=capProfile[i-1]
      return y+drumTop+v+(h-v)*(p-d)/(p-r)
    }
  }
  ring(.704,spireBase+.701,spireBase-.03)
  ring(.418,spireBase+1.65,spireBase+.7)
  ring(.294,spireBase+3.47,spireBase+1.65)
  ring(.122,spireBase+5.31,spireBase+3.47)
}

export function cover(m,site){
  const {w,d,h,x,z}=site
  switch(site.kind){
    case 'entry':
      pitch(m,site,15.7,11.69,8.64,6.25,[10.72,11.69],1.02,'tiles',.395)
      break
    case 'hall':
      pitch(m,site,37.18,22.95,14.26,7.91,[19.44,22.95],1.29,'tiles',.46)
      pitch(m,site,39.34,25.02,7.09,2.69,[6.3,6.73],.93,'tiles',.4)
      break
    case 'wing':
      pitch(m,site,23.33,58.61,6.57,3.93,[23.33,13],.62)
      for(const k of [-1,1]){
        const tower={...site,z:z+k*58.56}
        pitch(m,tower,21.14,19.38,10.14,4.61,[15.76,19.38],1.17,'tiles',.43)
        pitch(m,tower,21.96,19.57,6.63,1.33,[5.8,5.23],.79)
      }
      break
    case 'treasury':
      pitch(m,site,36.5,35.44,8.52,4.68,[15,14],.89)
      pitch(m,site,15.6,14.3,13.48,4.07,[11.52,14.3],1)
      m.block(site,0,0,43.14,43.1,13.18,12.92)
      break
    case 'annex':
      pitch(m,site,w*.5+1.94,d*.5+1.92,h,3.14,d*.5+1.92,.73)
      break
    case 'link':{
      const a=w*.5+1.09,b=d*.5+1.09
      pitch(m,site,a,b,h+.27,1.89,min(a,b),.36)
      break
    }
    case 'rotunda':
      pitch(m,site,34.76,34.8,6.81,2.08,[11.27,11.31],.26,'tin',.46)
      pitch(m,site,28.72,28.72,12.78,1.01,12.8,.17,'tin',.51)
      pitch(m,{...site,kind:'eastPorch',x:x+30.76},15.12,5.85,7.63,1.01,5.85,.22,'tin')
      for(const a of [-1,1])for(const b of [-1,1]){
        const corner={...site,x:x+a*20.44,z:z+b*20.44}
        pitch(m,corner,5.24,5.24,15.22,1.08,5.24,.38,'tin')
        m.block(corner,0,0,7.61,7.61,15.22,12.38)
      }
      for(const s of [-1,1]){
        m.block(site,s*13.62,0,5.3,32.4,13.61,13.37)
        m.block(site,0,s*13.62,32.4,5.3,13.61,13.37)
      }
      dome(m,site)
      break
    case 'ticket':
      pitch(m,site,8.53,4.71,4.44,1.37,4.71,.45)
      pitch(m,{...site,x:x+site.s*4.38,z:z-10.78},4.85,8.12,4.44,1.37,4.85,.45)
      break
    case 'booth':
      pitch(m,site,w/2+1,d/2+.76,4.29,1.59,min(w/2+1,d/2+.76),.43)
      break
    case 'west':
      pitch(m,site,7.91,3.29,4.68,1.91,3.29,.49)
      break
    case 'lantern':
      pitch(m,site,.61,.61,1.92,.27,.61,.086,'stone',.072)
      break
  }
}
