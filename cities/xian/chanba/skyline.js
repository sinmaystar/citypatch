// The west-bank photograph resolves the tops of two groups of towers
// behind the railway approach. The building survey resolves the plans.
// Storey counts are a fit to their shared silhouette, including the
// visible breaks between rows. They are not surveyed floor tags.
const terraces=new Map([
  // Xianghuwan, west of the broad gap in the skyline.
  [10168.125,[-8583.125,19]],[10220.5,[-8621.75,21]],
  [10183.875,[-8526,19]],[10178.25,[-8471,18]],[10244.125,[-8564,20]],
  // Remaining south-facing rows and the taller blocks behind them.
  [10223.625,[-8456.75,18]],[10222.375,[-8379.375,19]],
  [10313.5,[-8525.625,19]],[10185.25,[-8345.25,18]],
  [10241.875,[-8424.875,17]],[10469.25,[-8738,21]],
  [10425.25,[-8566.75,20]],[10449.25,[-8564,20]],
  [10520.75,[-8484.125,21]],[10572,[-8477.25,22]],
  [10650.875,[-8721.25,25]],[10750.625,[-8715.75,26]],
  [10841.125,[-8710.875,26]],[10793.25,[-8578.25,24]]
])

export function xianghuwan(f){
  if(f.x<10100||f.x>10900||f.z< -8800||f.z> -8300||f.flags&4||f.bot)return
  const group=terraces.get(f.pts[0])
  if(group&&group[0]===f.pts[1])return group[1]*3.08+.58
}
