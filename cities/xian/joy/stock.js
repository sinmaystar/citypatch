import words from './lettering.json' with {type:'json'}

const range={
  cafe:[9,13,12],cosmetics:[2,1,8],apparel:[3,3,9],books:[0,13,4],watch:[1,2,10],
  outdoor:[5,4,9],dining:[9,5,12],digital:[6,6,11],market:[2,8,7]
}

const stores=Object.entries(words.retail).flatMap(([type,names])=>
  names.map(name=>({name,type})))

export function tenant(seed,x,z,level){
  let choice=stores[seed*17%stores.length]
  if(level===1){
    if(x>=1378&&x<=1388&&z<4669)choice={name:words.nearby[0],type:'apparel'}
    if(x>1399&&x<1402&&z>4669&&z<4673)choice={name:words.nearby[1],type:'cafe'}
    if(x>1391&&x<1400&&z>4786&&z<4792)choice={name:words.nearby[2],type:'market'}
  }
  const [index,ad,stock]=range[choice.type]
  return {...choice,index,ad,stock}
}
