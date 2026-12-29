export function platform(site){
  const {x,y,z,heading}=site,c=Math.cos(heading),s=Math.sin(heading)
  const volume=(u,v,w,d,h,bottom=-.14)=>[
    x+c*u+s*v,z+s*u-c*v,w/2,d/2,y+bottom,y+h,'metal',heading
  ]
  return [
    volume(1.17,0,.19,6.44,2.6),
    volume(.866,.08,.53,2.51,.49),
    volume(.216,0,2.27,6.89,2.805,2.54),
    volume(-.84,2.89,.186,.186,2.54)
  ]
}
