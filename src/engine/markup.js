// Use for text nodes or quoted attributes inside a static HTML template.
// Attribute names, URLs, CSS and SVG markup are separate contexts.
const entities=Object.freeze({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})
export function escapeText(value){
  return String(value??'').replace(/[&<>"']/g,char=>entities[char])
}
