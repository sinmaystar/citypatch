const {sin,cos,PI,abs,min,max}=Math

// The single mapped layer-1 shell includes the gate, both galleries and
// their end buildings. Preserve the east-west garden walk underneath it.
function pavilion(d,x,z,w,depth,h,n=0,angle=0){
  const s=d.add('park',x,z,{w,d:depth,h,n,angle,posts:[]})
  const gate=n===5
  const shoulder=gate?6.64:n?3.84:4.55
  s.eave=shoulder
  const roof=d.block(s,0,0,w,depth,h,n?shoulder-(gate?1.72:.97):0)
  const a=w*.5+(gate?1.37:.71),b=depth*.5+(gate?1.26:.73)
  const run=min(a,b),kick=gate?.92:.314
  s.roof={a,b,run,kick}
  const co=cos(angle),si=sin(angle)
  roof.roofY=(u,v)=>{
    const i=abs((u-x)*co+(v-z)*si),j=abs((v-z)*co-(u-x)*si)
    const inset=max(0,min(a-i,b-j)),t=inset/run
    const across=a-i<b-j?j/(b-inset||1):i/(a-inset||1)
    return s.y+shoulder+(h-shoulder)*t*(.42+.58*t)+kick*across**8*(1-t)**2
  }
  d.plot(s,w,depth)
  if(!n)return
  const row=gate?7.12:depth/2-.4
  const half=gate?15:w/2-.41
  const r=gate?.35:.185
  for(let i=0;i<=n;i++){
    const u=half*(i*2/n-1)
    for(const v of [-row,row]){
      d.block(s,u,v,2.45*r,2.45*r,shoulder)
      s.posts.push({u,v,r})
    }
  }
  return s
}

function gate(d){
  const x=3305.91
  const s=pavilion(d,x,878.26,33.65,17.9,10.41,5)
  for(const sign of [-1,1]){
    // The middle bays are entrances. Behind them the side path crosses
    // at z=874 m. Only the south half of each outer bay is enclosed.
    d.block(s,sign*12,3.53,5.94,6.75,5.3)
    d.block(s,sign*11.97,8.97,3.88,.44,3.06)
    for(const u of [3,9])d.block(s,sign*u,2.12,.54,4.37,4.98)
  }
  d.add('parkName',x,878.26,{y:s.y})
  pavilion(d,3256.77,886.43,45.69,6.33,5.19,10,-.021)
  pavilion(d,3284.18,882.39,10.53,5.73,5.19,2,-.731)
  pavilion(d,3330.15,882.31,10.82,5.87,5.19,2,.707)
  pavilion(d,3358.58,885.69,49.38,5.7,5.19,10)
  pavilion(d,3234.34,895.08,15.67,7.19,5.19,4,PI/2)
  pavilion(d,3384.13,892.62,11.99,7.32,5.19,4,PI/2)
  pavilion(d,3223.75,907.93,30.24,10.23,6.83)
  pavilion(d,3382.39,906.27,14.19,15.34,6.83)
  pavilion(d,3399.07,905.35,18.74,7.37,6.41)
  d.court(3308,897.56,132.3,44.6,'sidewalk')
  d.court(3306.3,871.36,51.96,7.8,'sidewalk')
  d.court(3310.64,834.85,19.82,65.21)
  d.court(3310.79,921.23,10.23,2.74)
  d.route([3310.59,919.72],[3310.59,805.3],8.92)
  d.route([3300.41,918.72],[3300.41,864.05],7.22)
  d.route([3240.52,873.44],[3310.59,874.09],8.63)
  d.route([3310.59,874.12],[3388.29,871.75],8.03)
  d.route([3241.51,886.48],[3275.63,886.15],7.88)
  d.route([3338.23,885.73],[3380.23,885.73],7.08)
}

export function park(d){
  gate(d)
  for(const side of [-1,1]){
    const u=3310.67+side*27.81
    d.bikeStand(u,916.98,11)
    d.hedge(u,912.74,30.69,1.53,.72)
    d.hedge(u,895.67,30.69,1.53,.72)
    d.lamp(u-10,919.02)
    d.lamp(u+10,919.02)
    for(let i=0;i<5;i++){
      const x=u+(i-2)*6.47+.57*sin(i)
      d.tree(x,899.09+.45*cos(i),11.07+2.15*sin(1.84*i),'scholar')
      d.tree(x,909.39+.55*cos(i),12.63+1.93*sin(2.39*i),'plane')
    }
    const a=3310.67+side*12.66
    for(let i=0;i<8;i++){
      const z=806.35+i*8.61
      d.tree(a+1.31*sin(1.97*i),z,13.1+2.86*cos(i*3.6),'plane')
      if(i%2===0)d.lamp(a-side*4.26,z)
      if(i===1||i===4||i===7)continue
      d.mass('bench',a-side*3.28,z+1.82,2.19,.57,.9,{angle:side*PI/2})
    }
    d.route([a-side*6,804],[a-side*6,866],6.05)
    for(let j=0;j<8;j++){
      const x=side<0?3250.23:3371.24,r=side<0?10.42:5.04
      d.tree(x+r*cos(j*PI/4),838.21+r*sin(j*PI/4),5.68+.42*sin(2.4*j),'scholar')
    }
  }
}
