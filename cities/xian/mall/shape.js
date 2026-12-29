const {cos,sin}=Math

export function at({x,z,angle},u,v){
 return [x+cos(angle)*u-sin(angle)*v,z+sin(angle)*u+cos(angle)*v]
}

export function solid(data,frame,x,z,w,d,bottom,top){
 const l=x-w/2,r=x+w/2,a=z-d/2,b=z+d/2
 return data.obstacle([...at(frame,l,a),...at(frame,r,a),...at(frame,r,b),...at(frame,l,b)],0,top,bottom)
}

const world={x:0,z:0,angle:0}
export function block(data,x,z,w,d,bottom,top){
 return solid(data,world,x,z,w,d,bottom,top)
}
