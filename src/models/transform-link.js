import {Group} from 'three'
import {stageBranch} from './stage-material.js'

// Follow a frame without making the follower a child of its source.
// The avatar stays in the host scene when a package supplies its seat.
export function followTransform(source){
  const follower=new Group()
  follower.updateMatrix=()=>{
    source.updateWorldMatrix(true,false)
    const parent=follower.parent
    if(parent)follower.matrix.copy(parent.matrixWorld).invert().multiply(source.matrixWorld)
    else follower.matrix.copy(source.matrixWorld)
    follower.matrixWorldNeedsUpdate=true
    if(parent){
      follower.visible=true
      for(let node=source;node;node=node.parent){
        if(!node.visible){follower.visible=false;break}
      }
    }
  }
  return follower
}

// Three traverses children to draw, but walks parents for localToWorld.
// A one-way root keeps both traversals correct without linking the prop's
// public parent chain to the whole scene. Never add this root via add().
export function renderRoot(parent){
  const root=followTransform(parent)
  stageBranch(root)
  parent.children.push(root)
  let attached=true
  function release(){
    if(!attached)return
    attached=false
    parent.remove(root)
    root.clear()
    delete root.updateMatrix
  }
  return {root,release}
}

export function renderBranch(parent,model){
  const {root,release}=renderRoot(parent)
  root.add(model)
  return release
}
