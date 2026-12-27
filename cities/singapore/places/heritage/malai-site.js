// The bench is on the 12.1 metre frontage west of the museum. Origin
// and yaw use the same parcel chord as cities/singapore/art/sg-heritage/malai.py.
export const stall=[-3346.92179,-3404.2414,10/3,Math.cos(-.6155),Math.sin(-.6155)]
export const handloom={u:-1.352,b:2.459,height:1.032}
export function flowerPoint(u,b,h=0){
 const [x,z,y,c,s]=stall
 return {x:x+c*u+s*b,y:y+h,z:z-s*u+c*b}
}

