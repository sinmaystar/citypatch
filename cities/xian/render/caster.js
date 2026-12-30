import {MeshDepthMaterial,RGBADepthPacking} from 'three'

// At a grazing angle the plane under one shadow tap is lower than at
// the centre. Offset by the depth slope over the filter footprint on
// the caster. A fixed receiver bias this large would detach feet and
// thin posts from their shadows.
export const architecturalDepth=new MeshDepthMaterial({
  depthPacking:RGBADepthPacking,polygonOffset:true,polygonOffsetFactor:2.08,polygonOffsetUnits:1
})
