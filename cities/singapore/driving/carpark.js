// Public vehicle bay at Cecil Street. Coordinates share the podium
// survey axes in cities/singapore/art/sg-heritage/cecil.py. U goes along, B across.
const a=1.013,c=Math.cos(a),s=Math.sin(a)
const rise=(x,a,b)=>{const f=Math.max(0,Math.min(1,(x-a)/(b-a)));return f*f*(3-2*f)}
export const bayYaw=-a
export const bayPoint=(u,b)=>({x:-3862+c*u+s*b,z:-333-s*u+c*b})
export function carpark(p,margin=0){
 if(p.y>7.3||p.y<.8||Math.abs(p.x+3833)>45+margin||Math.abs(p.z+321)>36+margin)return null
 const x=p.x+3862,z=p.z+333
 const u=c*x-s*z,b=s*x+c*z
 if(u<-4.99-margin||u>17.12+margin||b<22.41-margin||b>54.49+margin)return null
 return {u,b}
}
export function coveredDrive(p){
 const q=carpark(p,18)
 if(!q)return 0
 return rise(q.b,6.449,18.17)*(1-rise(q.b,54.8,61))*(1-rise(Math.abs(q.u-6.28),11.8,18.4))
}
export function baySocket(p){
 const q=carpark(p)
 if(!q||q.b<47.1||q.b>53.65)return
 const index=Math.round((11.292-q.u)/2.862)
 if(index<0||index>5)return
 const u=11.292-index*2.862
 return {slot:index+1,side:q.u-u,depth:q.b-50.917,x:u,b:q.b}
}
