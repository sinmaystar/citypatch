const {abs,cos,sin,max,floor}=Math

// Half lengths, bearing and rise of the mown banks and river gardens.
// Their broad, eased crests keep the paths level at the nearest entrance.
export const banks=[
  [6278,-12513,17,32,-.31,.73],[6313,-12559,24,42,.37,1.25],
  [6284,-12469,32,17,.32,.84],[6278,-12390,21,14,.27,.58],
  [6307,-12350,31,24,-.47,1.21],[6274,-12313,21,44,-.33,.91],
  [6328,-12274,41,21,.27,1.41],[6357,-12299,19,17,.21,.63],
  [6302,-13811,24,52,-.19,1.16],[6312,-13761,24,17,.41,.58],
  [6292,-13665,23,26,.078,.86],[6336,-13529,27,48,-.18,1.14],
  [7144,-13143,19,31,.18,1.04],[7188,-13117,36,23,.54,1.42],
  [7157,-13078,31,23,-.16,1.07],[7239,-13129,24,51,.354,1.91],
  [7198,-13194,29,21,-.33,.85],[7133,-13031,22,15,.51,.61],
  [7167,-12832,28,18,-.48,.83],[7131,-12789,43,22,-.12,1.39],
  [7108,-12857,22,16,.19,.734],[7092,-12756,24,17,.18,.88],
  [7002,-12743,20,33,.48,1.22],[6730,-12789,51,26,.94,1.16],
  [6811,-12746,56,24,.44,1.18],[6894,-12729,31,41,.72,1.65],
  [6911,-13233,28,17,.21,.55],[7003,-13251,43,13,.13,.58],
  [7311,-12984,41,19,.12,.67],[7417,-12962,53,17,.12,.72],
  [7298,-12876,31,16,.14,.57],[7391,-12867,26,13,.12,.51],
  [7575,-12845,25,34,.26,.88],[7624,-12836,26,15,.26,.65],
  [7661,-12927,22,14,.08,.55],[7682,-12839,28,28,.42,1.08],
  [6658,-12904,26,29,-.13,.94],[6666,-13084,32,18,.25,1.12]
].map(([x,z,w,d,a,h])=>({x,z,w,d,c:cos(a),s:sin(a),h}))

function amplitude(bank,x,z){
  const {c,s,w,d}=bank,u=x-bank.x,v=z-bank.z
  const a=(c*u+s*v)/w,b=(c*v-s*u)/d
  const r=1-a*a-b*b
  return r>0?r*r*(3-2*r):0
}

const cell=(x,z)=>floor(x/64)*1024+floor(z/64)
const byCell=new Map()
for(const bank of banks){
  const r=max(bank.w,bank.d)
  for(let u=-r;u<r+64;u+=64)for(let v=-r;v<r+64;v+=64){
    const k=cell(bank.x+u,bank.z+v)
    if(!byCell.has(k))byCell.set(k,[])
    byCell.get(k).push(bank)
  }
}

export function relief(x,z){
  const near=byCell.get(cell(x,z))
  if(!near)return 0
  let h=0
  for(const bank of near)h=max(h,bank.h*amplitude(bank,x,z))
  return h
}

export function precinct(x,z){
  const v=z-.125*(x-6600)
  if(x<6504||x>7840||v< -13816||v> -12279)return
  if(x<6587||x>7520&&x<7576)return 3
  const north=v+13338,south=v+12661
  if(abs(north)<46||abs(south)<39)return 3
  if(north>0&&south<0){
    if(x>7560)return 1
    if(((x-7172)/59)**2+((z+13132)/83)**2<1)return 3
    if(((x-7123)/57)**2+((z+12821)/72)**2<1)return 3
    return relief(x,z)>.179||x<6632?3:1
  }
  const parallel=x+.127*(z+12983)
  const block=abs((parallel-6568)/308-Math.round((parallel-6568)/308))*308
  if(block<16||north< -286&&north> -311||south>245&&south<273)return 3
  if(north> -328&&north<0||south>0&&south<303)return 1
}
