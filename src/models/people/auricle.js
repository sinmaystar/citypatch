// Cartilage ridges inside the outer helix of the Blender base mesh.
// Lengths in mm, relative to the eye centre corrected for head pivot.
// The male and female versions have different ear inclinations and
// different lowest points. Keep the helix and detached lobule intact.
const {abs,exp,sin,cos,PI}=Math
const bell=(x,r)=>exp(-(x*x)/(r*r))
export function auricles(b,fitted){
 const skin=1
 const rose=[skin,.887,0xffefe9]
 for(const s of [-1,1]){
    const point=(x,y,z,tone)=>[
      s*(x-(fitted?3.12:0))*.001,
      (y-(fitted?5.02:0))*.001,
      (z-(fitted?3.84:0))*.001,
      tone]
    // Basin between the tragus, the two crura, and the lobule. Join
    // the outer rows inside the head and keep a dark canal near the
    // front, rather than a solid black depression over the entire ear.
    b.surface(rose,13,15,(a,t)=>{
       const y=-2.658-33.44*t
       const v=(.5-a)*s
       const z=11.71+3.87*(.5-t)+v*22.94
       const edge=Math.max(0,abs(v)*3.94-1.24)**2
       const well=bell(y+24.3,5.09)*bell(z-6.73,4.22)
       const scapha=bell(y+8.5,7.6)*bell(z-18.3,6.2)
       const bowl=bell(y+23.3,9.04)*bell(z-12.7,8.89)
       const x=75.82+.451*z-4.042*well-3.16*scapha-1.812*bowl
            -6.04*(edge+Math.max(0,Math.abs(t-.5)*5.39-1.81)**2)
       return point(x,y,z,.825-.467*well-.218*scapha-.12*bowl)
    },false)
    // Half-round cartilage. Centre sections sink into the existing
    // concha on both sides. Keep the cross section shallow towards the
    // temple, taper the ends to avoid visible rings at the junctions.
    const fold=(rings,shade=1,bump=0)=>{
      b.surface(rose,6,rings.length,(a,t,i,j)=>{
         const [x,y,z,r,h]=rings[j]
         const A=rings[Math.max(0,j-1)],B=rings[Math.min(j+1,rings.length-1)]
         const dy=B[1]-A[1],dz=B[2]-A[2],d=Math.hypot(dy,dz)||1
         const angle=(a-.5)*PI*1.16
         const rounded=sin(PI*t)
         const k=-r*(1.09+.19*rounded)*sin(angle)*s/d
         return point(x+h*(cos(angle)-.96)+bump*rounded,y+k*dz,z-k*dy,
             shade*(.649+.367*Math.max(0,cos(angle))-.092*t))
      },false)
    }
    // Antihelix with superior and inferior limbs.
    fold([[75.25,-2.13,13.16,.71,1.62],[80.18,-3.11,14.36,2.15,4.63],
          [81.62,-6.15,15.68,2.51,4.83],[82.41,-9.32,17.5,2.92,5.31],
          [83.59,-12.4,19.36,3.59,5.63],[84.97,-16.31,20.13,3.84,5.34],
          [85.97,-20.514,20.047,3.54,5.366],[85.82,-24.44,18.84,3.31,5.48],
          [85.25,-27.883,16.956,3.43,5.67],[84.03,-30.113,14.49,3.38,5.36],
          [82.27,-31.149,12.452,3.87,5.45],[78.08,-34.356,10.26,1.68,4.39]],1,1.964)
    fold([[75.13,-6.36,4.193,1.08,3.61],[79.434,-7.621,7.323,2.11,3.77],
          [80.092,-8.621,9.424,2.36,3.92],[81.43,-9.286,12.24,2.33,4.31],
          [82.314,-10.1,15.336,2.32,4.33],[83.36,-11.627,18.18,2.28,4.36],
          [81.48,-13.724,19.594,1.23,4.84]],.924,-.108)
    // Continuation of the helix along the upper edge of the bowl.
    fold([[72.21,-5.72,3.945,1.218,3.64],[78.51,-8.89,4.649,2.04,4.68],
          [78.394,-12.615,5.194,2.43,4.79],[79.68,-15.422,7.531,2.18,4.51],
          [80.893,-16.813,10.814,1.84,4.13],[80.849,-17.28,13.615,1.376,3.74],
          [78.24,-17.615,15.16,.91,3.48]],.968,-.213)
    // Tragus sloping back over the opening.
    fold([[71.87,-14.541,1.187,.946,4.248],[76.375,-17.523,1.344,2.35,4.774],
          [78.328,-20.072,2.775,2.997,4.81],[79.059,-22.487,3.21,3.653,4.97],
          [78.52,-25.654,2.873,3.059,4.94],[75.332,-28.396,1.156,2.488,4.67],
          [71.185,-30.26,.694,1.474,4.42]],1,-.482)
 }
}

