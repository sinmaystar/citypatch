// Interpreted roof equipment on the surveyed South Street blocks.
// Flat space between the shafts, hipped pavilions and skylights is
// continuous so a visitor can circle a plant room without climbing it.
const decks={
  store:[
    ['monitor',10.2,405.4,19.2,13.3,1.79],
    ['works',27.4,409,6.04,20.11,1.725],
    ['stair',-23,432.71,6.14,8.86,3.18],
    ['works',-18.35,451.1,23.5,6.91,2.11],
    ['monitor',13.5,460.35,20,6.28,1.375],
    ['stair',26.18,470,8.67,5.28,2.87]
  ],
  bank:[['works',-145.2,388.2,11.2,4.27,1.28],['stair',-157.25,418.51,6.38,7.82,3.34]],
  securities:[['works',-20,495.63,12.39,4.48,1.39],['stair',-24.2,536,6.9,4.67,2.51]],
  ccb:[
    ['stair',17.46,550.29,8.25,8.17,2.69],
    ['monitor',-3.18,560.1,17.83,8.39,1.57],
    ['works',-11.08,581.41,4.5,11.8,1.51],
    ['works',6,601.2,21.56,7.84,1.93]
  ],
  zhongda:[
    ['works',-159.4,597,9.07,19.65,1.783],
    ['monitor',-111.1,596,10.71,6.1,1.67],
    ['stair',-106.4,609.5,6.14,6.36,2.91]
  ],
  fukang:[
    ['works',-135.8,468.73,6.72,16.66,1.6],
    ['stair',-110.43,496.21,7.1,6.7,2.68],
    ['monitor',-106.2,515.8,11.8,8.24,1.71],
    ['works',-102,548.13,6.54,14.62,1.462]
  ],
  orange:[['stair',-101,642,7.8,7.1,2.74],['works',-151.5,664,7.76,12.07,1.613]],
  boshu:[['monitor',-16.74,629.5,15.3,5.82,1.45],['works',9.48,634.1,7.23,12.5,1.796],
    ['stair',17.66,676.1,6.2,8.3,3.08]]
}

export function equipment(data,site){
 const pieces=decks[site.id]
 if(!pieces)return
 site.equipment=pieces
 const level=site.y+site.h
 for(const [kind,x,z,w,d,rise] of pieces){
  const l=x-w/2,r=x+w/2,t=z-d/2,b=z+d/2
  const roof=data.obstacle([l,t,r,t,r,b,l,b],site.y,site.h+rise,site.h)
  if(kind==='monitor'){
   roof.roofY=(_,v)=>level+rise-(rise-.471)*Math.min(1,Math.abs((v-z)*2/d))
  }
 }
}
