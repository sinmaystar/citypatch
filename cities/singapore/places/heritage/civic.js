// Both former buildings share the same surveyed St Andrew's Road frontage.
const {sin,cos,abs,floor,min,max}=Math
export function gallerySite(sg,custom,plots){
 const s=sin(1.055),c=cos(1.055)
 const {box,point,floor:walk}=custom('Old City Hall','gallery',[-3358,-1722,2,c,s],3500,['Old Supreme Court'])
 // Deep loggias in the two listed buildings. Handrails and lamps at either
 // side of the two flights of stone stairs, a level landing in between.
 const entries=[[3.577,14.381,22.932,17,79.836/17,6.61],[-108.376,20.534,11.056,5,4.861,5.65]]
 for(const [u,b,w,n,pitch,d] of entries){
   box(u,b-d/2,n*pitch+2.21,d+.09,4.171)
   box(u,b-d/2,n*pitch+2.21,d+.09,20.761,17.577)
   for(let j=0;j<=n;j++)box(u+(j-n/2)*pitch,b-.861,1.456,1.49,17.751,4.157)
   for(const a of [-1,1]){
    box(u+a*(w/2+1.391),b+2.813,2.52,6.011,5.21)
    const edge=n>10?13.76:7.44
    box(u+a*(edge/2+n*pitch*.25),b-.7,n*pitch*.5-edge,.244,5.124,4.172)
   }
 }
 // Observatory dome, sheltered passage under the metal veil, galleries,
 // service cores and bridges. The main collection halls remain enclosed.
 box(2.244,-19.638,118.88,54.758,20.902)
 box(2.272,-15.348,118.816,52.337,26.342,25.327)
 box(-47.31,11.721,20.061,9.176,20.768)
 box(53.215,11.615,17.483,9.321,20.768)
 box(-108.227,-16.22,76.148,62.182,20.464)
 box(-108.32,-21.165,74.209,46.071,26.472,25.141)
 box(-108.38,5.296,16.153,16.154,35.958,18.519)
 box(-108.38,5.296,2.423,2.423,41.851,35.951)
 for(const sign of [-1,1]){
  box(-108.376+sign*25.321,11.601,25.402,9.124,20.811)
  box(-64.1+sign*5.807,-15.395,.985,62.46,20.158)
  for(const b of [-45.441,15.213])box(-64.1+sign*3.961,b,4.299,.218,20.785)
 }
 for(const [b,y] of [[-2.418,9.036],[-22.331,17.733]])box(-64.1,b,12.544,4.249,y+1.527,y-.319)
 for(const [b,x] of [[-35.119,1],[-13.286,-1],[7.663,1]])box(-64.1+3.723*x,b,1.08,1.054,14.422)
 box(-64.1,-21.283,11.416,50.66,26.498,24.371)
 for(let j=0;j<8;j++){
   const a=.73+.27*(j+.5)/8,b=-46.688+60.821*a+16.571*a**4
   const y=26.496-.28*(1-a)-19.461*a**7.581
   box(-64.1,b,11.416,4.135,y+1.161,y-1.065)
 }
 for(const u of [-39.644,43.475]){
  box(u,23.24,33.873,2.36,1.561)
  box(u,26.88,32.377,1.141,.991)
  for(let j=0;j<5;j++){
    const [x,z]=point(u+(j-2)*6.106,23.165)
    sg.landscape.push([x,z,3,.81+.0247*j])
  }
 }
 walk((u,b)=>{
   for(const [centre,rise,w,n,pitch,d] of entries){
    const l=b-rise,a=abs(u-centre)
    if(l<.021&&l>-d&&a<n*pitch/2+.94)return 4.18
    if(l<0||l>11.624)continue
    const i=min(24,l<7.205?min(13,floor(l/.399)):14+floor((l-7.205)/.399))
    const span=w+(i>=14?12.243+.244*(i-14):.084*i)
    if(a<=span/2)return (25-i)*.167
   }
   if(abs(u+64.1)<6.15&&b>-46.777&&b<30.198)return .105
   if(u>-149.5&&u<61.644&&b>14.974&&b<32.397)return .081
 },176)
 plots.push((x,z)=>{
   if(abs(x+3358)>123||abs(z+1722)>162)return false
   const a=(x+3358)*c-(z+1722)*s,b=(x+3358)*s+(z+1722)*c
   return a>-149.504&&a<62.11&&b> -46.817&&b<32.211
 })
}
