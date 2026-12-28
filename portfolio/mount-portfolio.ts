import type { ReactNode } from 'react'
import { createRoot } from 'react-dom/client'

function updateField(data: object, path: string, value: string) {
  const keys = path.split('.')
  const last = keys.pop()!
  let branch = data as Record<string, unknown>
  for (const key of keys) {
    const next = branch[key]
    if (!Object.hasOwn(branch, key) || !next || typeof next !== 'object') return false
    branch = next as Record<string, unknown>
  }
  if (!Object.hasOwn(branch, last) || typeof branch[last] !== 'string' || branch[last] === value) return false
  branch[last] = value
  return true
}

export function mountPortfolio(content: {site: {name: string}}, view: () => ReactNode) {
  const root = createRoot(document.getElementById('root')!)
  root.render(view())
  if (window.parent === window) return

  // Keep object references used by the sections and the currently open project.
  document.addEventListener('atlas:content-change', event => {
    const changes = (event as CustomEvent<Record<string,string>>).detail
    let changed = false
    for (const [path, value] of Object.entries(changes)) {
      if (typeof value === 'string' && updateField(content, path, value)) changed = true
    }
    if (changed) {
      document.title = content.site.name + ' — Portfolio'
      root.render(view())
    }
  })
}
