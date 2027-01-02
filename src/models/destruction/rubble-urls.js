const asset=name=>new URL('../../../art/destruction/'+name,import.meta.url).href

// Rewritten at bundle time by tools/build/compiler.mjs into versioned static
// .glb asset imports (web) or inline data URLs (offline single-file builds),
// while remaining directly runnable under Node ESM contract tests.
export const rubbleAssetUrls=Object.freeze({
  pillar:asset('rubble-pillar.glb'),
  slab:asset('rubble-slab.glb'),
  window:asset('rubble-window-frame.glb'),
  pole:asset('rubble-pole.glb'),
  chunk:asset('rubble-chunk.glb')
})
