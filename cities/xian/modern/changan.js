// First vertices from the Gaoxin survey. Four and five storeys let the
// long view from Shidai pass above the business park and reach the flats.
const park=new Map([
  [-7085.625,10171.875],[-7033.625,10126.875],[-6991.75,10097],
  [-6949.75,10070.375],[-6909.5,10039.375],[-6842.625,9996.375],
  [-6789.5,9965.25],[-6750.375,9938.125],[-6712.375,9909.75],
  [-6672.125,9883.875],[-6634.75,9857],[-6602.5,9829.625]
])

// Group by first northing. Several blocks start on the same meridian.
// Heights and paint are estimates for the visible stepped skyline.
const homes=new Map([
  [10091.5,[-6645.875,31,0xc08362]],
  [10057.625,[-6590.625,30,0xac745c]],
  [10033.875,[-6519.875,18,0xd39b79]],
  [10079,[-6520.5,18,0xc18f76]],
  [10061.625,[-6440.375,30,0xdfbf98]],
  [10079.375,[-6356,31,0xe4c297]],
  [10123.125,[-6520.5,18,0xca9778]],
  [10181.375,[-6606.125,30,0xbc9b87]],
  [10233.375,[-6604.375,18,0xbb9d89]],
  [10228.625,[-6527.625,30,0xaa8d7c]],
  [10236.375,[-6441,18,0xcfb191]],
  [10247.125,[-6746.25,25,0x998978]]
])

export function shidaiSkyline(f){
  if(f.x< -7120||f.x> -6300||f.z<9770||f.z>10300||f.flags&4||f.bot)return
  const [x,z]=f.pts
  if(park.get(x)===z)return f.right-f.left>60?20.75:16.86
  const home=homes.get(z)
  if(home&&home[0]===x){
    f.wallTone=home[2]
    return home[1]*3.03+.81
  }
}
