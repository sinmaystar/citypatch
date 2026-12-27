// Bras Basah Complex, lined up with beach_books.py, not the library.
import {aisle} from './people-avenue.js'
const yaw=.667,c=Math.cos(yaw),s=Math.sin(yaw),y=2.142
const point=(u,v)=>[-3192.125+u*c-v*s,-2416.6625+u*s+v*c]
const path=(...list)=>({y,...aisle(list.map(([u,v])=>point(u,v)))})
const routes=[
   path([-24.14,-26.77],[83.2,-26.77]),
   // Turn short of the busier cross street. Leave space for the visitor
   // looking down the bookshop axis at u=36.978, v=-24.933.
   path([35.151,17.317],[35.151,-10.22],[33.919,-14.713],[33.919,-23.829])
]
export const bookshop={
 routes,origin:point(31,-15),
 populate(walking,guest){
    walking(0,.423,1,-.628,1,1.193,.697)
    walking(0,.717,-1,.628,4,1.272,.83)
    walking(1,.641,1,0,25,1.013,.524)
    const stand=(u,v,d,k,i,group)=>{
       const [x,z]=point(u,v),w=guest(k,i,i>=4?.583:.847)
       Object.assign(w,{x,y,z,yaw:yaw+d,homeX:x,homeZ:z,heading:yaw+d,bookTalk:group})
    }
    stand(40.003,-37.577,-.123,31,2)
    stand(35.13,-30.503,.156,3,3)
    stand(29.718,-29.517,1.385,0,4,1)
    stand(30.938,-29.42,-1.401,24,5,-1)
 }
}

