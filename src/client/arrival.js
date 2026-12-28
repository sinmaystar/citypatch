import {t as msg} from '../engine/messages.js'
// Shared by the city atlas and district destinations. Keep the player at
// their current position until the nearby models can be shown. A dismissed
// map or a later destination must never cause a delayed teleport.
export function arrival(game,arrived,feedback){
  let active
  function cancel(){
    active?.reset()
    active=null
  }
  function visit(button,destination,onArrival=arrived){
    cancel()
    feedback('')
    const complete=()=>{
      if(game.arrive(destination,feedback))onArrival(destination)
      else if(button.isConnected)button.focus({preventScroll:true})
    }
    const places=game.places?.prepare(destination)
    const detail=game.landmarks?.prepare(destination)
    const task=places&&detail?Promise.all([places,detail]):places||detail
    if(!task){complete();return}
    const node=button.firstChild,label=node.nodeValue
    const title=button.title
    const reset=()=>{
      button.disabled=false
      button.removeAttribute('aria-busy')
      node.nodeValue=label
      button.title=title
    }
    const trip=active={reset}
    function current(){
      if(active!==trip)return false
      if(button.isConnected&&button.getClientRects().length)return true
      cancel()
      return false
    }
    node.nodeValue=msg('loading.wait')
    button.disabled=true
    button.setAttribute('aria-busy','true')
    task.then(()=>{
      if(!current())return
      cancel()
      complete()
    },()=>{
      if(!current())return
      reset()
      if(!arrived)active=null
      node.nodeValue=msg('loading.retry')
      button.title=msg('loading.modelError')
      feedback(button.title)
      button.focus({preventScroll:true})
    })
  }
  return {cancel,visit}
}

export function identifyPin(button,entry){
  if(entry.id)button.dataset.stop=entry.pin??entry.id
  if(entry.pin)button.dataset.landmarkName=entry.pinName
  if(entry.plugin){
    button.dataset.plugin=entry.plugin
    button.dataset.destination=entry.id
  }
}
