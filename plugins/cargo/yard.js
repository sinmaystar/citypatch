// Stacks read bottom to top. The last bay is temporary storage.
export const marks=['C','T','D']
const shifts={
  dawn:[
    {stacks:['CT','TC','DD',''],par:3},
    {stacks:['CCD','TCT','DDT',''],par:6},
    {stacks:['CTC','TDT','DCD',''],par:10}
  ],
  dusk:[
    {stacks:['CD','TT','DC',''],par:3},
    {stacks:['CCT','TDD','DTC',''],par:7},
    {stacks:['CDC','TCT','DTD',''],par:10}
  ]
}

export function scores(shift,record){
  return shifts[shift].map(({par},i)=>{
    const n=record?.shift===shift&&Array.isArray(record.best)&&record.best[i]
    return Number.isSafeInteger(n)&&n>=par?n:0
  })
}

export function start(shift,index){
  const {stacks,par}=shifts[shift][index]
  return {index,par,bays:stacks.map(s=>[...s]),selected:0,load:null,history:[],feedbackKey:null,won:false}
}

export function select(yard,bay){
  yard.selected=bay
  yard.feedbackKey=null
}

export function operate(yard){
  const {bays,selected,load,history}=yard
  const stack=bays[selected]
  yard.feedbackKey=null
  if(!load){
    if(!stack.length)return yard.feedbackKey='empty'
    yard.load={from:selected,mark:stack.pop()}
    return 'lift'
  }
  if(stack.length===3)return yard.feedbackKey='full'
  stack.push(load.mark)
  yard.load=null
  if(selected===load.from)return 'cancel'
  history.push([load.from,selected])
  yard.won=bays.every((items,i)=>items.every(mark=>mark===marks[i]))
  return 'drop'
}

export function undo(yard){
  if(yard.load){
    select(yard,yard.load.from)
    operate(yard)
    return
  }
  const last=yard.history.pop()
  if(!last){yard.feedbackKey='nothing';return}
  const [from,to]=last
  yard.bays[from].push(yard.bays[to].pop())
  select(yard,from)
  yard.feedbackKey='undone'
}
