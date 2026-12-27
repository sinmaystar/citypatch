import {Group} from 'three'
import attractions from '../art/sg-resort/jewel-attractions.json' with {type:'json'}
import objectives from '../art/sg-resort/canopy-puzzle.json' with {type:'json'}
import boards from '../art/sg-resort/finger-maze.json' with {type:'json'}
import {parts,palette,signs} from '../art/sg-resort/canopy-puzzle.js'
import {site} from '../art/sg-resort/jewel.js'
import {sections} from '../places/resort/model.js'
import {airportFinish} from '../places/resort/jewel.js'
import {airSigns} from '../places/resort/jewel-signs.js'
import {fitBrass} from '../places/parks/maze-board.js'

export const placement={layout:{...attractions.maze,...objectives},origin:[site.X,site.Z],yaw:site.yaw,level:27.18,boards}

export function layer(scene){
 return {
   ...placement,
   makeArt(copy){
     const root=new Group()
     root.name='Canopy Park / puzzle plaques'
     root.position.set(site.X,0,site.Z)
     root.rotation.y=-site.yaw
     sections(root,scene,parts,palette)
     for(const mesh of root.children)mesh.material=airportFinish(scene).mats.Jewel
     const titles=[],directions=[]
     for(const [label,...placement] of signs){
       const board=/^0([123])/.exec(label)
       if(board)titles.push(['0'+board[1]+'    '+copy.titles[Number(board[1])-1],...placement])
       else directions.push([label==='WAY  OUT'?copy.exit:copy.entry,...placement])
     }
     for(const sign of [airSigns(root,directions),airSigns(root,titles,true)]){
       if(sign)sign.material.userData.disposable=true
     }
     fitBrass(root,titles,boards)
     return root
   }
 }
}
