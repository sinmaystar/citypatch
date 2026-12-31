import {M} from './finishes.js'

const {sin,cos,PI}=Math
const sides=[-1,1]

// Four excavated loess chambers, three together and a fourth behind.
// JICA, basic design report pp. 2-4 and 2-5, gives 9.5 m and
// 5.5 m beam spans and mentions the cut flues and fragile unlined crowns.
// https://openjicareport.jica.go.jp/pdf/11774742.pdf
const vaults=[[6.7,1.05],[.93,1.14],[-4.59,1.01],[-10.69,.88]]

function cavity(f,z,r){
  // Recess into the earthen bank. The receding profiles are open arches,
  // joined to the bank above the crown, with a dark blind end.
  const n=f.level>1?19:10
  const profile=(i,k)=>{
    const a=i*PI/n,b=r*(1+.041*sin(i*1.61+z)-.067*k)
    return [1.45+k*1.31+.131*cos(a*3+z),.03+b*(1.611-.07*k)*sin(a),z+b*1.16*cos(a)]
  }
  for(let i=0;i<n;i++){
    for(let k=0;k<2;k++){
      const shade=k===0?[1,1,.48,.48]:[.48,.48,.23,.23]
      f.quad(M.clay,profile(i,k),profile(i+1,k),profile(i+1,k+1),profile(i,k+1),undefined,shade)
    }
    const a=profile(i,0),b=profile(i+1,0)
    f.quad(M.soil,a,b,[1.48,2.44,b[2]],[1.48,2.44,a[2]])
    f.quad(M.black,profile(i,2),profile(i+1,2),[4.12,.03,z],[4.12,.03,z])
  }
  f.floor(1.45,z-1.29*r,4.28,z+1.29*r,.024,M.clay)
  f.rod([4.48,2.44,z],[4.48,2.55,z],.44*r,M.soil,9,.37*r)
  f.rod([4.48,2.552,z],[4.48,2.559,z],.245*r,M.black,9)
  return [profile(n,0),profile(0,0)]
}

export function kilns(f){
  f.box(4.86,0,-1.86,.97,2.391,25.52,M.soil)
  f.box(3.397,2.352,-1.86,3.873,.089,25.52,M.soil)
  for(const k of sides)f.box(3.397,0,-1.86+k*12.71,3.873,2.42,.111,M.soil)
  let previous=[1.48,.03,10.91]
  function bank(edge){
    f.quad(M.soil,previous,edge,[1.48,2.44,edge[2]],[1.48,2.44,previous[2]])
  }
  f.floor(1.11,-14.69,5.34,10.91,.012,M.soil)
  for(const [z,r] of vaults){
    const [left,right]=cavity(f,z,r)
    bank(right)
    previous=left
    const span=z< -9?5.5:9.5
    f.box(5.7-span*.5,3.36,z,span,.42,.41,M.ash)
    f.box(.38,3.32,z,.86,.059,.22,M.warm)
  }
  bank([1.48,.03,-14.62])
}
