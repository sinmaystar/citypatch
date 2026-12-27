// A pier and its contact planes share the same local frame, in metres.
// The anchor is where the passenger can safely stand on land. The fairway
// coordinate is the centre of the hull. Stop short of the rubbing strake.
export function installPiers(space,anchors){
  const map=space.map,piers=[]
  const ground=map.ground,surface=map.surface
  for(const {id,x,z,bx,bz,offset,deck} of anchors){
    const dx=bx-x,dz=bz-z,d=Math.hypot(dx,dz)
    const length=d-offset
    const y=surface(x,z)+.064,sea=map.water(bx,bz)
    if(!Number.isFinite(deck+length)||length<1||length>22||y<sea+.1)throw Error('Unsafe pier anchor at '+id)
    const yaw=Math.atan2(dx,-dz),ux=dx/d,uz=dz/d
    const rise=Math.min(.215,Math.max(-.215,(sea+deck-y)/length))
    function point(t,lateral=0,up=0){
      return [x+ux*t-uz*lateral,y+rise*t+up,z+uz*t+ux*lateral]
    }
    const bottom=Math.min(y,y+rise*length),top=Math.max(y,y+rise*length)+1.08
    const block=(d,s,xz,width)=>{
      const [x,,z]=point(d,s)
      space.block(x,z,xz,width,bottom-.29,top,'metal',yaw)
    }
    for(const side of [-1,1])block(length*.5,side*1.32,.071,length*.5)
    block(length,0,1.32,.065)
    piers.push({x,z,y,yaw,ux,uz,sea,point,rise,length,width:1.36,id})
  }
  if(piers.length){
    const support=old=>(x,z,maxY=Infinity)=>{
      const level=old(x,z,maxY)
      for(const pier of piers){
        const dx=x-pier.x,dz=z-pier.z
        if(Math.abs(dx)>24||Math.abs(dz)>24)continue
        const t=dx*pier.ux+dz*pier.uz
        if(t<-.04||t>pier.length+.12||Math.abs(dx*pier.uz-dz*pier.ux)>pier.width)continue
        const y=pier.y+pier.rise*t
        if(y<=maxY)return Math.max(level,y)
      }
      return level
    }
    space.height=map.surface=support(surface)
    map.ground=support(ground)
  }
  return piers
}
