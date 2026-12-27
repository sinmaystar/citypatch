import * as T from 'three'
import {waterUniforms,ceiling} from './fish-water.js'
import {suspended} from './fish-shoal.js'

export function waterScene(dive=false){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(dive?68:38,1,.012,dive?44:27)
 const uniforms=waterUniforms()
 scene.background=new T.Color(0x0d535e)
 ceiling(scene,uniforms)
 suspended(scene,uniforms,dive)
 // Standard materials are restricted to the small lure and to collectables
 // supplied by the caller. Fish, silt, rock and water use the same sun ray.
 const key=new T.DirectionalLight(0xfff2cf,1.84)
 key.position.set(-5.1,10,2.76)
 const edge=new T.DirectionalLight(0xb0e9e8,.867)
 edge.position.set(.5,2.6,-3.2)
 scene.add(key,edge,new T.HemisphereLight(0xdbf2e9,0x6c898a,1.38))
 return {scene,camera,uniforms}
}
