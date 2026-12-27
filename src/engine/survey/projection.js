// Local tangent-plane approximation in metres. The GeoJSON/easting input is
// longitude first. toGeo returns [latitude, longitude] for a map readout.
export function coordinates(grid,projection){
  const {x,z,width,height,step}=grid
  const {lon,lat,east,north}=projection
  const pad=6*step
  return {
    bounds:{west:x+pad,north:z+pad,east:x+width*step-pad,south:z+height*step-pad},
    project:(longitude,latitude)=>({x:(longitude-lon)*east,z:(lat-latitude)*north}),
    toGeo:(x,z)=>[lat-z/north,lon+x/east]
  }
}
