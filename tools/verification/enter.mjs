const cityButton='#city:enabled'
export async function enter(ui,keyboard=false){
  if(keyboard)await ui.press('Enter')
  else await ui.click(cityButton)
  await ui.hide('#title')
  await ui.show('#world')
  await ui.p.waitForFunction(()=>document.activeElement?.id==='world'||!document.querySelector('#touch').hidden)
}
