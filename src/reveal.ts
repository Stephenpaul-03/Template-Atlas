import './reveal.css'

let entryObserver: IntersectionObserver | undefined
let exitObserver: IntersectionObserver | undefined

function enter(entries: IntersectionObserverEntry[]) {
  const groupCounts = new Map<Element | null, number>()
  for (const entry of entries) {
    const element = entry.target as HTMLElement
    if (!entry.isIntersecting || entry.intersectionRatio === 0 || element.dataset.reveal !== 'waiting') continue
    entryObserver?.unobserve(element)

    const group = element.closest('header, section, footer, main')
    const index = groupCounts.get(group) ?? 0
    groupCounts.set(group, index + 1)
    element.style.setProperty('--entry-delay', Math.min(index * 65, 390) + 'ms')
    element.dataset.reveal = 'entering'
  }
}

function leave(entries: IntersectionObserverEntry[]) {
  for (const entry of entries) {
    const element = entry.target as HTMLElement
    if (entry.isIntersecting || element.dataset.reveal !== 'shown' || element.matches(':focus-within')) continue
    exitObserver?.unobserve(element)
    element.dataset.reveal = 'waiting'
    entryObserver?.observe(element)
  }
}

// Set the starting pose during the React commit, before the first painted frame.
export function revealOnEntry(element: HTMLElement | null) {
  if (!element || !('IntersectionObserver' in window)) return
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
  entryObserver ??= new IntersectionObserver(enter, { threshold: [0, 0.01] })
  // Re-arm only after a settled element has fully cleared the viewport.
  exitObserver ??= new IntersectionObserver(leave, { rootMargin: '24px' })

  const item = element
  function show() {
    entryObserver?.unobserve(item)
    item.dataset.reveal = 'shown'
    item.style.removeProperty('--entry-delay')
    if (!preference.matches) exitObserver?.observe(item)
  }
  function onAnimation(event: AnimationEvent) {
    if (event.target === item && event.animationName.startsWith('atlas-enter-')) show()
  }
  function onPreference() {
    exitObserver?.unobserve(item)
    if (preference.matches || item.matches(':focus-within')) show()
    else if (item.dataset.reveal === 'shown') exitObserver?.observe(item)
    else {
      item.dataset.reveal = 'waiting'
      entryObserver?.observe(item)
    }
  }

  onPreference()
  item.addEventListener('animationend', onAnimation)
  item.addEventListener('animationcancel', onAnimation)
  item.addEventListener('focusin', show)
  preference.addEventListener('change', onPreference)
  return () => {
    entryObserver?.unobserve(item)
    exitObserver?.unobserve(item)
    item.removeEventListener('animationend', onAnimation)
    item.removeEventListener('animationcancel', onAnimation)
    item.removeEventListener('focusin', show)
    preference.removeEventListener('change', onPreference)
  }
}
