import {hall} from './roof.js'

const sides=[-1,1]
const {abs}=Math

// The 2010 shelter encloses the dig. The Northwest Design Institute's
// section puts the island and north walk at +4.20 m, the south walk at
// +3.00 m and the walls at +8.55 m. Plan edges between the survey bends
// are estimates. All dimensions refer to the same local gate coordinates.
export function museum(p,s,uplight){
  const at=(x,z)=>p.point(s,x,z)
  const {y}=s,top=8.55,north=4.2,south=3,deck=14.81
  s.parts=[]
  function piece(a,b,l,r,base,high,finish,role){
    const u=(a+b)*.5,v=(l+r)*.5,w=abs(b-a),d=abs(r-l)
    const part=p.block(s,u,v,w,d,high,base)
    if(role==='roof')p.shelter(part)
    if(role==='walk'){
      const [x,z]=at(u,v)
      p.plot({x,z,angle:s.angle},w,d,()=>y+high)
    }
    s.parts.push({u,v,w,d,base,high,finish})
  }
  const walk=(a,b,l,r,h)=>piece(a,b,l,r,h-.31,h,'museum','walk')
  const roof=(a,b,l,r)=>piece(a,b,l,r,7.87,top,'sandstone','roof')
  function rail(a,l,b,r,h,finish='display',end=h){
    p.rail(...at(a,l),...at(b,r),y+h,finish,end-h,h)
  }
  function flight(x,z,u,v,width,low,high,finish='gallery'){
    p.run(at(x,z),at(u,v),width,y+low,y+high,finish,low)
    for(const k of sides){
      const dx=z===v?0:k*width*.5,dz=x===u?0:k*width*.5
      rail(x+dx,z+dz,u+dx,v+dz,low,finish==='sandstone'?'court':'display',high)
    }
  }
  function display(x,z,h){
    s.cases.push([x,z,h])
    p.block(s,x,z,4.4,1.2,h+1.71,h)
  }

  // Four remnants remain above grade on the west and in the centre.
  // The eastern end was largely destroyed. Do not mirror the west there.
  for(const [u,v,w,d,h] of [[-32.67,0,6.9,24.1,1.94],[-18.45,.63,3,21.94,1.68],
    [-6.15,.35,3,22.8,1.37],[6.15,-.38,3,20.97,.97]]){
    s.piers.push({u,v,w,d,h})
    p.block(s,u,v,w,d,h)
  }
  // Preserve the documented jamb stones and the threshold crest. The
  // surviving part of the fourth passage stops halfway across.
  for(const u of [-24.6,-12.3,0,12.3]){
    const mid=u===12.3?u-2.25:u,w=u===12.3?4.5:9
    const [x,z]=at(mid,0)
    p.plot({x,z,angle:s.angle},w,23.4,(a,b)=>{
      const v=(b-z)*Math.cos(s.angle)-(a-x)*Math.sin(s.angle)
      const run=abs(v-2)
      return y+(run<6?.51-.444*run/6:.057)
    })
    p.block(s,mid,2,w,.33,.53)
    if(u===0||u===-24.6)for(const k of sides)p.block(s,u+1.94*k,2,1.08,.39,1.03)
  }
  p.block(s,-61,-2.38,40,5.65,.43)
  for(const side of sides){
    for(const {x} of s.doors)s.fixtures.push({u:x,v:10.54*side,h:8.27,track:true})
    // Jambs of the two passages between the island and galleries.
    p.block(s,38.82*side,-10.72,2.36,12,12.5)
    p.block(s,38.82*side,10.72,2.36,12,12.5)
    p.block(s,36.54*side,0,2.26,9.44,10.85,7.48)
  }

  // Look down from the island. Two short flights join the raised walks.
  walk(19.14,37.92,-11.81,5.72,north)
  walk(-35.81,35.81,-16.53,-11.81,north)
  walk(-35.81,35.81,11.79,16.53,south)
  walk(-35.81,-31.74,-6.16,11.79,south)
  flight(32.26,11.79,32.26,5.72,3.91,south,north)
  flight(-33.78,-6.16,-33.78,-11.81,3.94,south,north)
  rail(-31.8,-11.87,19.14,-11.87,north)
  rail(19.21,-11.87,19.21,5.72,north)
  rail(19.21,5.68,30.31,5.68,north)
  rail(34.21,5.68,35.87,5.68,north)
  rail(-31.8,-6.16,-31.8,11.86,south)
  rail(-31.8,11.86,12.95,11.86,south)
  rail(15.41,11.86,30.31,11.86,south)
  rail(34.21,11.86,35.81,11.86,south)
  // Visitors can descend to the site from the southern walk.
  flight(14.18,1.49,14.18,11.79,2.46,0,south)
  for(const x of [8.95,16.84])rail(x,-11.68,x,1.49,0,'iron')
  for(const x of [-24.6,-12.3,0,12.3])display(x,-15.67,north)
  display(25.2,.84,north)
  display(-23.8,15.67,south)

  for(const side of sides){
    const end=side<0?109.5:104.25,landing=end-54,elbow=side<0?49.12:45.4
    const banners=[]
    s.wings.push({side,end,landing,elbow,banners})
    const edge=(x,z)=>at(side*x,z)
    for(let x=42;x<end;x+=5.68){
      if(side>0&&x>60&&x<72)continue
      s.fixtures.push({u:side*x,v:-.32,h:7.53,track:'wing'})
    }
    for(let u=43;u<end-1;u+=12){
      uplight(u*side,8.75)
      if(u>elbow)uplight(u*side,-14.15)
    }
    const [x,z]=edge((end+39)*.5,-.4)
    p.plot({x,z,angle:s.angle},end-39,13.16,()=>y)

    // East and west end doors. The smaller lateral door under the
    // west return remains closed, as seen from the Imperial Way.
    const wall=(a,b,l,r)=>piece(a*side,b*side,l,r,0,7.87,'adobe')
    wall(39,end,-6.96,-5.35)
    wall(39,end,4.78,6.05)
    wall(end-1.56,end,-5.35,-3.96)
    wall(end-1.56,end,3.96,4.78)
    piece(side*(end-1.56),side*end,-3.96,3.96,5.26,7.87,'adobe')
    for(const k of sides)p.block(s,side*(end-.76),3.21*k,1.25,1.5,5.26)
    piece(38*side,elbow*side,-15.11,-6.96,0,top,'adobe')
    piece(elbow*side,landing*side,-11.04,-6.96,0,top,'adobe')
    const foot=edge(end+5.91,0)
    p.run(foot,edge(end,0),8.18,p.data.land(...foot)+.13,y,'sand')

    // The wall walk continues over the exhibits. On the east leave a
    // real opening for the second escalator and adjacent fixed flight.
    if(side>0){
      roof(37.14,60.71,-6.96,6.05)
      roof(60.71,71.71,-6.96,-2.69)
      roof(60.71,71.71,2.49,6.05)
      roof(71.71,end,-6.96,6.05)
      rail(60.71,-2.69,71.71,-2.69,top,'iron')
      rail(60.71,2.49,71.71,2.49,top,'iron')
      rail(71.71,-2.69,71.71,2.49,top,'iron')
    }else roof(-end,-37.14,-6.96,6.05)
    const footRamp=edge(end,-9),crest=edge(landing,-9)
    const low=p.data.land(...footRamp)+.12
    p.run(footRamp,crest,4.08,low,y+top,'incline')
    p.rail(...edge(end,-10.94),...edge(landing,-10.94),low,'parapet',y+top-low)
    const parapet=(a,l,b,r)=>rail(side*a,l,side*b,r,top,'parapet')
    parapet(landing,-10.94,elbow,-10.94)
    parapet(elbow,-10.94,elbow,-15)
    parapet(elbow,-15,38,-15)
    parapet(landing,-6.86,end,-6.86)
    parapet(end,-6.86,end,5.57)
    p.block(s,side*(39+end)*.5,5.53,end-39,.84,top+1.11,top)
    for(let u=53;u<end-1.5;u+=5.8){
      banners.push(u*side)
      p.block(s,side*u,-5.51,.14,.14,16.15,top)
    }
    // A second, steeper access connects each wall top to the balcony.
    flight(50.32*side,0,hall.deckX*side,0,5.04,top,deck,'sandstone')
    const w=hall.deckX-.55,d=hall.deckZ-.55
    p.block(s,0,d*side,2*w,.16,deck+1,deck)
    for(const k of sides)p.block(s,w*side,k*(d+2.52)*.5,.16,d-2.52,deck+1,deck)
  }

  // Westbound route from the east vestibule. The southern lane beside
  // the upper escalator stays clear all the way to the viewing island.
  walk(37.92,78.92,-5.35,4.78,north)
  flight(88.38,-1.42,78.92,-1.42,2.47,0,north,'escalator')
  flight(88.38,2.27,78.92,2.27,3.21,0,north)
  rail(78.92,-5.31,78.92,-2.65,north)
  rail(78.92,-.19,78.92,.67,north)
  rail(78.92,3.87,78.92,4.78,north)
  flight(71.71,-1.39,60.71,-1.39,2.56,north,top,'escalator')
  flight(71.71,1.19,60.71,1.19,2.56,north,top)
  display(52.63,-4.41,north)
  display(96.11,-4.31,0)

  walk(-77.45,-35.81,.11,4.71,south)
  rail(-77.45,.19,-35.81,.19,south)
  flight(-85.48,2.5,-77.45,2.5,3.88,0,south)
  for(const x of [-70,-61,-51,-43])display(x,1.19,south)
  display(-92.4,-4.32,0)
  display(-102.8,4.08,0)
}
