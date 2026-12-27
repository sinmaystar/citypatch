import {t as msg} from './messages.js'

export function create(ctx){
  const {stock}=ctx.config
  const save=ctx.save.read()
  const levels=Object.fromEntries(stock.map(({id,prices})=>{
    const level=save[id]
    return [id,Number.isInteger(level)&&level>0&&level<=prices.length?level:0]
  }))

  function mount(node,{close}){
    const content=document.createElement('section')
    content.innerHTML='<header><h2></h2><output></output><button type="button">×</button></header><div role="alert"></div><div class="upgrades"></div>'
    node.append(content)
    content.querySelector('h2').textContent=msg('title')
    const balance=content.querySelector('output')
    const error=content.querySelector('[role=alert]')
    const dismiss=content.querySelector('button')
    dismiss.dataset.close=''
    dismiss.setAttribute('aria-label',msg('close'))
    dismiss.onclick=close

    const cards=stock.map(({id,title,detail,prices,healOnPurchase})=>{
      const card=document.createElement('article')
      card.dataset.upgrade=id
      card.innerHTML='<h3></h3><p></p><footer><span></span><button type="button" class="buy"></button></footer>'
      card.querySelector('h3').textContent=title
      card.querySelector('p').textContent=detail
      const progress=card.querySelector('span')
      const buy=card.querySelector('button')
      buy.onclick=()=>{
        const cost=prices[levels[id]]
        if(cost===undefined||cost>ctx.balance)return
        const next=levels[id]+1
        if(!ctx.save.purchase(cost,{...save,...levels,[id]:next})){
          error.textContent=msg('notSaved')
          return
        }
        error.textContent=''
        levels[id]=next
        if(healOnPurchase)ctx.avatar.heal(ctx.player.maxHp)
        ctx.sound('coin')
        refresh()
      }
      content.lastElementChild.append(card)
      return ()=>{
        const level=levels[id],cost=prices[level]
        progress.textContent=msg('progress',{level,max:prices.length})
        buy.disabled=cost===undefined||cost>ctx.balance
        buy.textContent=cost===undefined?msg('maxed'):msg('buy',{cost})
      }
    })
    function refresh(){
      balance.textContent=msg('balance',{coins:ctx.balance})
      for(const update of cards)update()
    }
    refresh()
  }

  return {
    menus:()=>stock.length?[{id:'upgrade',order:60,shortcut:{code:'KeyU'},label:msg('menu'),mount}]:[],
    bonuses(){
      const total=Object.create(null)
      for(const {id,bonuses} of stock){
        for(const [attribute,perLevel] of Object.entries(bonuses)){
          total[attribute]=(total[attribute]??0)+levels[id]*perLevel
        }
      }
      return total
    },
    record:()=>({...levels})
  }
}
