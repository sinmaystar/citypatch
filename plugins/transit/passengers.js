const {sin,cos}=Math
const seats={
 ferry:[[-1.416,3.842,-4.193,-.142,1],[-.823,3.842,-4.193,.058,3],[1.644,3.842,-3.028,.239,0],[.985,3.842,-3.028,.133,1],[-1.544,3.842,-.698,-.214,2],[.819,3.842,.467,.093,2],[1.391,3.842,.467,.21,3],[-1.727,3.842,2.797,-.334,0],[1.298,3.842,4.127,.182,1]],
 launch:[[.519,.621,-.381,0,0],[-.527,.621,.721,-.146,1]],

 bumboat:[[.9,.575,-2.945,0,0],[-1.132,.574,-1.579,-.233,1],[.734,.574,-.166,.089,2],[1.217,.574,-.166,.157,3],[-.811,.574,1.247,-.389,0],[.733,.574,2.66,-.018,1],[-.933,.575,4.814,.092,2]]
}
export function crewOnDeck({guest,cast}){
 return v=>{
  const deck=seats[v.kind]
  if(!deck||v.d>96)return
  if(!v.crew)v.crew=deck.map((a,i)=>guest(a[4],v.id*121+i+103,i||v.kind==='ferry'?'voyager':'captain'))
  const sx=sin(v.pitch),cx=cos(v.pitch),sz=sin(v.roll),cz=cos(v.roll)
  for(let i=0;i<deck.length;i++){
    const [x,y,z,yaw]=deck[i],w=v.crew[i]
    const across=x*cz-y*sz,up=x*sz+y*cz,back=z*cx+up*sx
    w.x=v.x+(v.rx*across-v.fx*back)*v.scale;w.z=v.z+(v.rz*across-v.fz*back)*v.scale
    w.y=v.p.y+(up*cx-z*sx)*v.scale;w.yaw=v.yaw+yaw;w.pitch=v.pitch;w.bank=v.roll
    w.seatHeight=.43*v.scale;cast(w)
  }
 }
}
