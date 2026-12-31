import test from 'node:test'
import assert from 'node:assert/strict'
import {groupPins,pickPin,pinLabel} from '../../src/client/atlas-pins.js'

const pin=(name,x,y)=>({row:{name},x,y})
const frame={w:654,h:358,player:[327,179],boxes:[[12,12,452,48],[306,270,332,72],[0,291,142,67]]}

test('the overview counts visible destinations and keeps the selection independent',()=>{
  const selected=pin('stop',218,132)
  const pins=[selected,pin('a',214,136),pin('b',216,130),pin('c',221,144),pin('d',508,180),pin('e',-6,4)]
  const before=structuredClone(pins)
  const drawn=groupPins(pins,selected.row,frame)
  assert.equal(drawn.length,3)
  const collection=drawn.find(p=>!p.row)
  assert.equal(collection.count,3)
  assert.deepEqual(collection.anchor,[217,410/3])
  assert.equal(pickPin(drawn,collection.x,collection.y),collection)
  assert.equal(pickPin(drawn,218,132).row,selected.row)
  assert.equal(pickPin(drawn,508,180).row,pins[4].row)
  assert.equal(pickPin(drawn,580,130),undefined)
  assert.deepEqual(pins,before)
})

test('moving a badge around a control does not move its zoom destination',()=>{
  for(const [x,y] of [[145,42],[415,329],[86,343],[327,179]]){
    const [group]=groupPins([pin('a',x-5,y),pin('b',x+5,y)],null,frame)
    assert.deepEqual(group.anchor,[x,y])
    assert.equal(pickPin([group],group.x,group.y),group)
    assert.ok(Math.hypot(group.x-327,group.y-179)>40)
    for(const [a,b,w,h] of frame.boxes)
      assert.ok(group.x+22<=a||group.x-22>=a+w||group.y+22<=b||group.y-22>=b+h)
  }
})

test('at street scale a shared entrance offers a separate target for each activity',()=>{
  const pins=['start','stop','photo','ride'].map(name=>pin(name,327,179))
  const label=pinLabel(327,179,135,frame.w,frame.h,frame.boxes)
  const drawn=groupPins(pins,pins[0].row,{...frame,detail:true,boxes:[...frame.boxes,label]})
  assert.equal(drawn.length,4)
  for(const {row} of pins){
    const target=drawn.find(p=>p.row===row)
    if(row!==pins[0].row)assert.deepEqual(target.anchor,[327,179])
    assert.equal(pickPin(drawn,target.x+6,target.y-6).row,row)
  }
})

test('a label moves below the pin when the attribution covers its upper edge',()=>{
  assert.deepEqual(pinLabel(232,88,160,frame.w,frame.h,frame.boxes),[152,107,160,44])
  assert.equal(pinLabel(-200,148,178,frame.w,frame.h,frame.boxes),undefined)
})
