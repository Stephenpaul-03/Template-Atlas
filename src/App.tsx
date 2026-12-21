import { ArrowUpRight, Files, Search, SearchX, X } from "lucide-react"
import { useRef, useState, type MouseEvent } from "react"
import "@fontsource/instrument-serif/latin-400.css"
import "@fontsource/instrument-serif/latin-400-italic.css"
import "@fontsource-variable/dm-sans"
import { ThemeProvider } from "@/components/theme-provider"
import { collections } from "./catalog"
import { ModeToggle } from "./components/mode-toggle"
import "./App.css"

function App({ isLibrary }: { isLibrary: boolean }) {
  const siteRoot = isLibrary ? "../" : "./"
  const [query, setQuery] = useState("")
  const searchInput = useRef<HTMLInputElement>(null)
  const showcase = useRef<HTMLDivElement>(null)
  const leaving = useRef(false)
  const words = query.trim().toLowerCase().split(/\s+/)
  const results = collections.map((collection) => ({
    ...collection,
    templates: collection.templates.filter(({ name, description }) => {
      const terms = [collection.name, name, description].join(" ").toLowerCase()
      return words.every((word) => terms.includes(word))
    }),
  })).filter(({ templates }) => templates.length > 0)
  const count = results.reduce((total, { templates }) => total + templates.length, 0)
  const searching = query.trim().length > 0

  function clearSearch() {
    setQuery("")
    searchInput.current?.focus()
  }

  async function openPreview(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey ||
      matchMedia("(prefers-reduced-motion: reduce)").matches || !showcase.current || !Element.prototype.animate) return

    event.preventDefault()
    if (leaving.current) return
    leaving.current = true
    const destination = event.currentTarget.href
    const exhibits = Array.from(showcase.current.querySelectorAll<HTMLElement>(".template-grid > li"))
      .filter((item) => {
        const bounds = item.getBoundingClientRect()
        return bounds.bottom > 0 && bounds.top < window.innerHeight
      })
    const animations = exhibits.map((item, index) => {
      const style = getComputedStyle(item)
      return item.animate(
        [
          { opacity: style.opacity, transform: style.transform },
          { opacity: 0, transform: "translateY(-20px) scale(.99)" },
        ],
        { duration: 210, delay: Math.min(index, 3) * 65, easing: "ease-in", fill: "both" },
      )
    })
    window.addEventListener("pageshow", () => {
      animations.forEach((animation) => animation.cancel())
      leaving.current = false
    }, { once: true })

    await Promise.allSettled(animations.map((animation) => animation.finished))
    window.location.assign(destination)
  }

  return (
    <ThemeProvider>
      <header className="gallery-header">
        <div className="gallery-width gallery-header-inner">
          <a href={siteRoot} className="gallery-brand">
            <span className="gallery-brand-icon" aria-hidden="true"><i /><i /><i /></span>
            Template Atlas
          </a>
          <ModeToggle />
        </div>
      </header>

      <main className="gallery-width gallery-main">
        <section className="gallery-masthead" aria-labelledby="atlas-heading">
          <div className="hero-copy">
            <h1 id="atlas-heading">Find a starting point<br />for <em>your next site.</em></h1>
            <p>Explore website templates as live sites. Browse the layouts and try the interactions before choosing a design.</p>
          </div>
          <div className="atlas-art" aria-hidden="true">
            <div className="atlas-sheet sheet-back" />
            <div className="atlas-sheet sheet-middle" />
            <div className="atlas-sheet sheet-front"><i /><b /><span /></div>
          </div>
        </section>

        <div className="catalog-toolbar">
          <h2>Template collection</h2>
          <div className="gallery-search" role="search">
            <Search size={18} aria-hidden="true" />
            <input
              ref={searchInput}
              type="search"
              aria-label="Search templates"
              placeholder="Search templates"
              value={query}
              onChange={(event) => setQuery(event.currentTarget.value)}
            />
            {query && (
              <button type="button" onClick={clearSearch} aria-label="Clear search">
                <X size={16} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <p className="sr-only" role="status">{count} {count === 1 ? "template" : "templates"} found.</p>

        <div ref={showcase}>
          {results.map(({ id: collectionId, name: category, templates }) => (
            <section id={collectionId} key={collectionId} className="gallery-section" aria-labelledby={`${collectionId}-heading`}>
              <h2 id={`${collectionId}-heading`}>{category}</h2>
              <ul className="template-grid">
                {templates.map(({ id, name, description }) => (
                  <li key={id}>
                    <a
                      className="template-card"
                      href={`${siteRoot}templates/${id}/`}
                      onClick={openPreview}
                      aria-labelledby={`${id}-title`}
                      aria-describedby={`${id}-description`}
                    >
                      <div className="template-preview">
                        <img src={`${siteRoot}previews/${id}.webp`} alt="" width={1280} height={800} />
                      </div>
                      <div className="template-info">
                        <div>
                          <h3 id={`${id}-title`}>{name}</h3>
                          <p id={`${id}-description`}>{description}</p>
                        </div>
                        <span className="template-action" aria-hidden="true"><ArrowUpRight size={20} /></span>
                      </div>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          {count === 0 && (
            <section className="empty-results" key={searching ? "search" : "catalog"} aria-labelledby="empty-heading">
              {searching ? <SearchX aria-hidden="true" /> : <Files aria-hidden="true" />}
              <h3 id="empty-heading">{searching ? "No matching templates" : "The collection is empty"}</h3>
              <p>{searching
                ? `No designs match “${query.trim()}”. Try another keyword or clear your search.`
                : "Published templates will appear here with a preview you can open and explore."}</p>
              {searching && <button type="button" onClick={clearSearch}>Show all templates</button>}
            </section>
          )}
        </div>
      </main>
    </ThemeProvider>
  )
}

export default App
