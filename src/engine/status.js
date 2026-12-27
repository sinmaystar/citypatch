/** Keep meaningful world changes available when the HUD is painted on canvas. */
export function announceLocation(output, location, action, detail) {
  const text = [location,action,detail].filter(Boolean).join(' · ')
  if (output && output.textContent !== text) output.textContent = text
}
