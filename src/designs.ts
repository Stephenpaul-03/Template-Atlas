export type Design = {id:string; title:string; mood:string; description:string}
const listings = import.meta.glob<Design>('../portfolio/*/listing.json', { eager:true, import:'default' })
export const designs: Design[] = Object.values(listings)
export type Tree = string | number | boolean | Tree[] | {[key:string]:Tree}
export type Content = {[key:string]:Tree}
export type Changes = Record<string,string>

const block = /(<script type="application\/json" id="portfolio-data">)([\s\S]*?)(<\/script>)/
export function readContent(html:string): Content {
  const found = html.match(block)
  if (!found) throw new Error('This template could not be opened.')
  return JSON.parse(found[2])
}
export function personalize(defaults:Content, changes:Changes) {
  const content = structuredClone(defaults)
  for (const [key, value] of Object.entries(changes)) {
    const parts = key.split('.')
    let branch = content
    for (const part of parts.slice(0,-1)) {
      if (!Object.hasOwn(branch,part) || !branch[part] || typeof branch[part] !== 'object') break
      branch = branch[part] as Content
    }
    const last = parts.at(-1)!
    if (Object.hasOwn(branch,last) && typeof branch[last] === 'string') branch[last] = value
  }
  return content
}
export function renderSite(html:string, content:Content) {
  const name = String((content.site as Content).name).replace(/[&<>]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]!))
  return html.replace(block, (_,start,_data,end)=>start+JSON.stringify(content).replaceAll('<','\\u003c')+end)
    .replace(/<title>.*?<\/title>/,()=>'<title>'+name+' — Portfolio</title>')
    .replace(/<meta name="description" content="[^"]*"\s*\/?>/,'')
}

