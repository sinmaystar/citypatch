import {cutUnderpass} from '../streets/underpass.js'
// The attraction has a dry public concourse below the ocean datum.
// Trim both far-field surfaces a little way inside the L1 slab. Its
// perimeter overlaps the rock around B2, even at the coarsest terrain LOD.
export const cutAtrium=cutUnderpass+`
 bool underJewel(vec2 p){
    vec2 q=p-vec2(11986.86,-9412.20);
    return dot(q,q)<1764.;
 }`
export function indoor(sg,p){
 return !!sg?.inT4Tunnel?.(p.x,p.z,p.y)||!!(sg?.inJewel&&p.x>11870&&p.x<12105&&p.z< -9280&&p.z> -9540&&sg.inJewel(p.x,p.z))
}
// Sample the height at the lens, not at the player's feet. On a descent
// a tread behind the viewer may be 0.9 m higher than the current tread.
// Query from below the soffit exclusion band to include thin stair ramps.
export function lensObstruction(sg,x,y,z){
 if(!sg)return
 const jewel=sg.jewelFloor?.(x,z,y+.338)
 const support=jewel??sg.airportY?.(x,z,y+.338)
 if(support==null)return
 const ceiling=(jewel!=null?sg.jewelCeiling?.(x,z,y-.752):sg.airportCeiling?.(x,z,y-.752))??Infinity
 return Math.min(y-support,ceiling-y+.163)
}
