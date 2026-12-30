// First vertices from the Gaoxin survey. Four and five storeys let the
// long view from Shidai pass above the business park and reach the flats.
const park=[
  [-7085.625,10171.875],[-7033.625,10126.875],[-6991.75,10097],
  [-6949.75,10070.375],[-6909.5,10039.375],[-6842.625,9996.375],
  [-6789.5,9965.25],[-6750.375,9938.125],[-6712.375,9909.75],
  [-6672.125,9883.875],[-6634.75,9857],[-6602.5,9829.625,5]
]

// Several buildings share a first easting. Match the pair, including
// the diagonal double wing of Shengshi Chang'an and Jinyu Lanyuan 8.
const homes=[
  [-6645.875,10091.5,31,0xc99874],
  [-6590.625,10057.625,30,0x9a684d],
  [-6519.875,10033.875,18,0xba9176],
  [-6520.5,10079,18,0xb5886e],
  [-6440.375,10061.625,30,0xd8c2a1],
  [-6356,10079.375,31,0xe3cdaa],
  [-6520.5,10123.125,18,0xb6856e],
  [-6606.125,10181.375,30,0xb4aba0],
  [-6604.375,10233.375,18,0xb99f8d],
  [-6527.625,10228.625,30,0xa59686],
  [-6441,10236.375,18,0xccb69b],
  [-6746.25,10247.125,25,0x928b83]
]

const plots=new Map()
for(const [x,z,floors=4] of park){
  plots.set(z,{x,floors,office:true,h:Math.round((floors*3.89+1.3)*10)/10})
}
for(const [x,z,floors,paint] of homes){
  plots.set(z,{x,floors,paint,h:Math.round((floors*3.03+.81)*10)/10})
}

export function shidaiPlot(f){
  if(f.x< -7120||f.x> -6300||f.z<9770||f.z>10300||f.flags&4||f.bot)return
  const plot=plots.get(f.pts[1])
  if(plot?.x===f.pts[0])return plot
}

export function shidaiSkyline(f){
  return shidaiPlot(f)?.h
}
