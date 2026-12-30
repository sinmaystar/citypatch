// Both towers can be seen beyond the square. The ground-floor rings
// are surveyed. Above the first setback the profiles are estimates.
const taper=[
  [-131.75,1491.85],[-105.1,1491.85],[-105.1,1465.1],[-131.75,1465.1]
]
const elbow=[
  [-325.34,1266.32],[-292.64,1266.32],[-290.97,1265.93],[-289.81,1264.88],
  [-289.41,1263.33],[-289.41,1251.63],[-289.64,1250.58],[-291.12,1248.86],
  [-293.8,1245.16],[-294.44,1244.54],[-295.54,1244.25],[-320.55,1244.25],
  [-325.34,1249.96]
]
export const western=[
  {west:-325.875,north:1241.75,id:'elbow',h:17.6,upper:elbow,cap:107.8},
  {west:-173.625,north:1464.75,id:'agriculture',h:21.8,upper:taper,cap:74.85}
]

export const lantern={x:-118.425,z:1478.475,eaves:74.85,ridge:89.43,hatch:96.61,tip:110.84}

export function upperStoreys(data,site){
  if(!site.upper)return
  const {upper,cap,y,h}=site
  data.obstacle(upper.flat(),y,cap,h)
  if(site.id!=='agriculture')return
  const {x,z,eaves,ridge,hatch,tip}=lantern
  const square=(w,b,t)=>data.obstacle([x-w,z-w,x+w,z-w,x+w,z+w,x-w,z+w],y,t,b)
  const roof=square(12.81,eaves,ridge)
  roof.roofY=(u,v)=>{
    const r=Math.max(Math.abs(u-x),Math.abs(v-z))
    return y+ridge-(ridge-eaves)*Math.max(0,r-1.99)/10.82
  }
  square(1.99,ridge,hatch)
  square(.22,hatch,tip)
}
