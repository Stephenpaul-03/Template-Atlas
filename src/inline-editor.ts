import type { Content, Tree } from './designs'

export type Field = { path: string; value: string; kind: 'text' | 'image' | 'pdf' }
export function fieldsOf(content: Content) {
  const fields: Field[] = []
  function visit(value: Tree, path: string) {
    if (typeof value === 'object' && value) {
      Object.entries(value).forEach(([key, child]) => visit(child, path ? path + '.' + key : key))
    } else if (typeof value === 'string' && !/\.(icon|id|variant|className|language|timezone)$/.test(path)) {
      const kind = /\.(src|image|portraitImage|thumbnail)$/.test(path) ? 'image' :
        /\.resume(\.href)?$/.test(path) ? 'pdf' : 'text'
      fields.push({ path, value, kind })
    }
  }
  visit(content, '')
  return fields
}

const sections = [
  ['.scrap-hero,.hero', 'hero'], ['#about', 'about'], ['#work', 'work'],
  ['#experience,.journey', 'journey'], ['#hobbies', 'hobbies'], ['#contact', 'contact'],
  ['header', 'navigation'],
] as const

type Hit = { field: Field; element: Element; rect: DOMRect }
export function attachEditor(doc: Document, fields: Field[], choose: (hit: Hit) => void) {
  const byPath = new Map(fields.map(field => [field.path, field]))
  const byText = new Map<string, Field[]>()
  for (const field of fields) {
    if (!field.value) continue
    const key = field.value.trim()
    byText.set(key, [...(byText.get(key) || []), field])
  }
  function hit(event: MouseEvent): Hit | undefined {
    const element = event.target as Element
    if (!element.closest) return
    const bound = element.closest('[data-atlas-field]')
    if (bound) {
      const field = byPath.get(bound.getAttribute('data-atlas-field')!)
      if (field) return {field, element:bound, rect:bound.getBoundingClientRect()}
    }
    const scope = sections.find(([selector]) => element.closest(selector))?.[1]
    const project = element.closest('.grid-project,.scrap-project')
    const projectIndex = project ? Array.from(doc.querySelectorAll('.grid-project,.scrap-project')).indexOf(project) : -1
    function resolve(value: string) {
      const matches = byText.get(value.trim()) || []
      if (matches.length === 1) return matches[0]
      const local = matches.filter(f => f.path.startsWith(projectIndex >= 0 ? 'work.projects.'+projectIndex+'.' : scope+'.'))
      if (local.length === 1) return local[0]
    }
    const handwritten = element.closest('.scrap-written')
    if (handwritten) {
      const field = resolve(handwritten.querySelector('.sr-only')?.textContent || '')
      if (field) return {field,element:handwritten,rect:handwritten.getBoundingClientRect()}
    }
    if (element.tagName === 'IMG') {
      const field = resolve(element.getAttribute('src') || '')
      if (field) return {field,element,rect:element.getBoundingClientRect()}
    }
    // A line may share an element with another line, a link icon, or a date.
    const caretDoc = doc as Document & {caretRangeFromPoint?:(x:number,y:number)=>Range|null}
    const caret = caretDoc.caretRangeFromPoint?.(event.clientX,event.clientY)
    if (caret?.startContainer.nodeType === 3 && element.contains(caret.startContainer)) {
      const field = resolve(caret.startContainer.textContent || '')
      if (field) {
        const range = doc.createRange()
        range.selectNodeContents(caret.startContainer)
        return {field,element:caret.startContainer.parentElement!,rect:range.getBoundingClientRect()}
      }
    }
    for (let node:Element|null = element; node && node !== doc.body; node = node.parentElement) {
      const text = node.textContent || ''
      if (text.length > 2000) break
      const field = resolve(text)
      if (field) return {field,element:node,rect:node.getBoundingClientRect()}
    }
  }
  const style = doc.createElement('style')
  style.textContent = '[data-atlas-hover]{outline:2px dashed #31806b!important;outline-offset:3px;cursor:text!important}'
  doc.head.append(style)
  let hovered:Element|undefined
  let timer:ReturnType<typeof setTimeout>|undefined
  function hover(event:MouseEvent) {
    const next = hit(event)?.element
    if (next === hovered) return
    hovered?.removeAttribute('data-atlas-hover')
    next?.setAttribute('data-atlas-hover','')
    hovered = next
  }
  function edit(event:MouseEvent) {
    const target = hit(event)
    if (!target) return
    clearTimeout(timer)
    event.preventDefault()
    event.stopImmediatePropagation()
    choose(target)
  }
  function click(event:MouseEvent) {
    if (!event.isTrusted) return
    if ((event as PointerEvent).pointerType === 'touch' && hit(event)) { edit(event); return }
    const control = (event.target as Element).closest<HTMLElement>('a,button,[role="button"]')
    if (!control || !event.detail || !hit(event)) return
    event.preventDefault()
    event.stopImmediatePropagation()
    clearTimeout(timer)
    if (event.detail === 1) timer=setTimeout(()=>control.click(),450)
  }
  doc.addEventListener('mousemove',hover)
  doc.addEventListener('dblclick',edit,true)
  doc.addEventListener('click',click,true)
  return () => {
    clearTimeout(timer)
    style.remove()
    hovered?.removeAttribute('data-atlas-hover')
    doc.removeEventListener('mousemove',hover)
    doc.removeEventListener('dblclick',edit,true)
    doc.removeEventListener('click',click,true)
  }
}

