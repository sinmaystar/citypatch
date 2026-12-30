// Keep at least half a tile for crowns on either side of a stream boundary.
export const treeRadius=1990
export const compactRadius=1060
export const flightRadius=1220
export const ceiling=1910

// The stream can retain high-flight tiles through 120 m of descent
// and 46 m of horizontal travel. Allow for rising ground beneath the
// aircraft before replacing the silhouette strips with individual trees.
export const streamLimit=`
  mix(xaTreeLimit,min(${flightRadius}.,xaTreeLimit),smoothstep(140.,268.,xaHeightAGL))
`
